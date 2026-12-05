"""
scripts/dev_server.py — Servidor Local MVP / Simulador Fiel do Backend Google Apps Script

Permite testar 100% da aplicação localmente (Portal Público, Validações, Geração de IDs
TEO-AAAA-NNNN com Lock, Comprovativo PDF, WhatsApp e Painel do Administrador) usando o
ambiente virtual Python (.venv), antes e depois de publicar no Google Apps Script!

Rotas:
  - http://localhost:8000/        -> Portal Público (frontend/index.html)
  - http://localhost:8000/admin/  -> Página do Administrador (admin/index.html)
  - POST http://localhost:8000/api -> API JSON idêntica ao Code.gs / Registration.gs / Admin.gs
"""

from __future__ import annotations
import datetime as dt
import hmac
import json
import os
import re
import secrets
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import quote, urlparse

ROOT = Path(__file__).resolve().parent.parent
DB_PATH = ROOT / "db" / "local_dev_db.json"
SEED_CONFIG_PATH = ROOT / "db" / "seed_config.json"

DB_LOCK = threading.Lock()
SESSIONS: dict[str, str] = {}
PIN_FAILURES: dict[str, int] = {"count": 0}

VALID_MOZ_PREFIXES = {"82", "83", "84", "85", "86", "87"}
VALID_GENDERS = {"Masculino", "Feminino"}
VALID_STATUSES = {
    "INSCRIÇÃO REGISTADA",
    "EM ANÁLISE",
    "ADMITIDO",
    "LISTA DE ESPERA",
    "CANCELADO",
}


def load_env_file() -> dict[str, str]:
    env_map: dict[str, str] = {}
    env_file = ROOT / ".env"
    if env_file.exists():
        for line in env_file.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                k, v = line.split("=", 1)
                env_map[k.strip()] = v.strip()
    return env_map


ENV = load_env_file()
LOCAL_ADMIN_PIN = os.environ.get("LOCAL_ADMIN_PIN") or ENV.get("LOCAL_ADMIN_PIN") or "IADEMO2026"


def now_str() -> str:
    return dt.datetime.now().strftime("%Y-%m-%d %H:%M:%S")


def sanitize_for_sheet(value):
    if value is None:
        return ""
    if isinstance(value, (int, float, bool)):
        return value
    s = str(value).strip()
    if not s:
        return ""
    if re.match(r"^[=+\-@\t\r]", s):
        return "'" + s
    return s


def strip_sheet_quote(val: str) -> str:
    s = str(val or "")
    return s[1:] if s.startswith("'+258") else s


def clean_text(val) -> str:
    if val is None:
        return ""
    s = re.sub(r"[\x00-\x1f\x7f]", " ", str(val))
    s = re.sub(r"[<>]", "", s)
    return re.sub(r"\s+", " ", s.strip())


def normalize_moz_phone(raw_phone: str) -> str | None:
    raw = str(raw_phone or "").strip()
    if not raw:
        return ""
    if not re.match(r"^[0-9+\s()\-]+$", raw):
        return None
    digits = re.sub(r"\D", "", raw)
    if digits.startswith("00258"):
        digits = digits[5:]
    elif digits.startswith("258") and len(digits) == 12:
        digits = digits[3:]
    if len(digits) != 9 or digits[:2] not in VALID_MOZ_PREFIXES:
        return None
    return f"+258{digits}"


def format_moz_phone_display(phone: str) -> str:
    norm = normalize_moz_phone(phone)
    if not norm:
        return str(phone or "")
    loc = norm[4:]
    return f"+258 {loc[:2]} {loc[2:5]} {loc[5:]}"


def ensure_local_db() -> dict:
    if DB_PATH.exists():
        try:
            return json.loads(DB_PATH.read_text(encoding="utf-8"))
        except Exception:
            pass

    seed_items = json.loads(SEED_CONFIG_PATH.read_text(encoding="utf-8"))
    settings = {item["CHAVE"]: item["VALOR"] for item in seed_items}
    db_data = {
        "INSCRICOES": [],
        "CONFIGURACOES": settings,
        "LOGS": [
            {
                "dataHora": now_str(),
                "operacao": "INIT_LOCAL_DB",
                "alvo": "SISTEMA",
                "detalhes": "Base de dados local de desenvolvimento inicializada",
            }
        ],
        "AUDITORIA_ADMIN": [],
    }
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    DB_PATH.write_text(json.dumps(db_data, ensure_ascii=False, indent=2), encoding="utf-8")
    return db_data


def save_local_db(db_data: dict) -> None:
    DB_PATH.write_text(json.dumps(db_data, ensure_ascii=False, indent=2), encoding="utf-8")


def split_pipe(text: str) -> list[str]:
    return [x.strip() for x in str(text or "").split("|") if x.strip()]


def build_public_config(settings: dict) -> dict:
    wa = settings.get("WHATSAPP_SECRETARIA", "+258843608914")
    return {
        "instituicao": {
            "sigla": settings.get("SIGLA_IGREJA", "IADEMO"),
            "nomeIgreja": settings.get("NOME_IGREJA", "IADEMO — Igreja Assembleia de Deus em Moçambique"),
            "departamento": settings.get("NOME_DEPARTAMENTO", "Departamento de Formação Teológica"),
            "anoReferencia": int(settings.get("ANO_REFERENCIA") or dt.date.today().year),
            "whatsappSecretaria": wa,
            "whatsappFormatado": format_moz_phone_display(wa),
            "emailInstitucionalPublico": settings.get("EMAIL_INSTITUCIONAL_PUBLICO", ""),
        },
        "inscricoes": {
            "abertas": str(settings.get("INSCRICOES_ABERTAS", "SIM")).upper() == "SIM",
            "dataInicio": settings.get("DATA_INICIO_INSCRICOES", ""),
            "dataFim": settings.get("DATA_FIM_INSCRICOES", ""),
            "mensagemEncerramento": settings.get("MENSAGEM_ENCERRAMENTO", ""),
        },
        "cursos": split_pipe(settings.get("CURSOS_DISPONIVEIS", "")),
        "classes": split_pipe(settings.get("CLASSES_DISPONIVEIS", "")),
        "horarios": split_pipe(settings.get("HORARIOS_DISPONIVEIS", "")),
    }


def validate_registration(payload: dict, pub_cfg: dict) -> tuple[bool, dict, dict, str]:
    errors: dict[str, str] = {}

    if payload.get("website_url") and str(payload.get("website_url")).strip():
        return False, {}, {"form": "Submissão bloqueada."}, "Submissão bloqueada."

    nome = clean_text(payload.get("nomeCompleto"))
    if not nome:
        errors["nomeCompleto"] = "Por favor, introduza o seu nome completo."
    elif len(nome) > 120:
        errors["nomeCompleto"] = "O nome completo não pode exceder 120 caracteres."
    elif re.search(r'[0-9@#$%^&*()_+=\[\]{};:"\\|/?~`]', nome):
        errors["nomeCompleto"] = "O nome completo contém caracteres inválidos."
    else:
        words = [w for w in nome.split(" ") if len(re.sub(r"[^A-Za-zÀ-ÖØ-öø-ÿ]", "", w)) >= 2]
        if len(words) < 2:
            errors["nomeCompleto"] = "Por favor, introduza o seu nome completo (mínimo nome e apelido)."

    sexo = clean_text(payload.get("sexo"))
    if sexo not in VALID_GENDERS:
        errors["sexo"] = "Seleccione o sexo."

    idade_raw = str(payload.get("idade", "")).strip()
    idade_num = None
    if not re.match(r"^\d+$", idade_raw):
        errors["idade"] = "Introduza uma idade válida entre 12 e 99 anos."
    else:
        idade_num = int(idade_raw)
        if idade_num < 12 or idade_num > 99:
            errors["idade"] = "Introduza uma idade válida entre 12 e 99 anos."

    classe = clean_text(payload.get("classe"))
    if not classe or (pub_cfg["classes"] and classe not in pub_cfg["classes"]):
        errors["classe"] = "Seleccione a sua classe ou nível actual."

    raw_phone = str(payload.get("telefone") or "").strip()
    norm_phone = ""
    if raw_phone:
        res_phone = normalize_moz_phone(raw_phone)
        if not res_phone:
            errors["telefone"] = "Introduza um número de telefone moçambicano válido."
        else:
            norm_phone = res_phone

    raw_email = str(payload.get("email") or "").strip().lower()
    if raw_email:
        if len(raw_email) > 150 or not re.match(r"^[^\s@<>]+@[^\s@<>]+\.[a-z0-9]{2,}$", raw_email, re.I):
            errors["email"] = "Introduza um endereço de email válido."

    if not norm_phone and not raw_email and "telefone" not in errors and "email" not in errors:
        msg = "Indique pelo menos um contacto: telefone ou email."
        errors["contacto"] = msg
        errors["telefone"] = msg

    curso = clean_text(payload.get("curso"))
    if not curso or (pub_cfg["cursos"] and curso not in pub_cfg["cursos"]):
        errors["curso"] = "Seleccione o curso pretendido."

    horario = clean_text(payload.get("horario"))
    if not horario or (pub_cfg["horarios"] and horario not in pub_cfg["horarios"]):
        errors["horario"] = "Seleccione um horário."

    consent = payload.get("consentimento") in (True, "true", "SIM")
    if not consent:
        errors["consentimento"] = "É necessário autorizar o tratamento dos dados pessoais para concluir a inscrição."

    first_err = next(iter(errors.values()), "")
    normalized = {
        "nomeCompleto": nome,
        "sexo": sexo,
        "idade": idade_num,
        "classe": classe,
        "telefone": norm_phone,
        "email": raw_email,
        "curso": curso,
        "horario": horario,
        "consentimento": consent,
    }
    return len(errors) == 0, normalized, errors, first_err


def handle_submit_registration(payload: dict) -> dict:
    with DB_LOCK:
        db_data = ensure_local_db()
        settings = db_data["CONFIGURACOES"]
        pub_cfg = build_public_config(settings)

        today = dt.date.today().isoformat()
        if (
            not pub_cfg["inscricoes"]["abertas"]
            or (pub_cfg["inscricoes"]["dataInicio"] and today < pub_cfg["inscricoes"]["dataInicio"])
            or (pub_cfg["inscricoes"]["dataFim"] and today > pub_cfg["inscricoes"]["dataFim"])
        ):
            return {
                "ok": False,
                "code": "REGISTRATIONS_CLOSED",
                "message": pub_cfg["inscricoes"]["mensagemEncerramento"],
            }

        valid, norm, errors, first_err = validate_registration(payload, pub_cfg)
        if not valid:
            return {
                "ok": False,
                "code": "VALIDATION_ERROR",
                "message": first_err,
                "errors": errors,
            }

        # Verificar duplicado
        for row in db_data["INSCRICOES"]:
            if row.get("ESTADO_INSCRICAO") == "CANCELADO":
                continue
            same_name = str(row.get("NOME_COMPLETO", "")).lower() == norm["nomeCompleto"].lower()
            same_course = str(row.get("CURSO", "")).lower() == norm["curso"].lower()
            r_phone = strip_sheet_quote(row.get("TELEFONE", ""))
            r_email = str(row.get("EMAIL", "")).lower()
            same_contact = (norm["telefone"] and r_phone == norm["telefone"]) or (
                norm["email"] and r_email == norm["email"]
            )
            if same_name and same_course and same_contact:
                return {
                    "ok": False,
                    "code": "DUPLICATE_REGISTRATION",
                    "message": f"Já existe uma inscrição registada com estes dados ({row['ID_INSCRICAO']}).",
                }

        year_ref = str(settings.get("ANO_REFERENCIA") or dt.date.today().year)
        prefix = f"TEO-{year_ref}-"
        max_seq = 0
        for row in db_data["INSCRICOES"]:
            rid = str(row.get("ID_INSCRICAO", ""))
            if rid.startswith(prefix):
                try:
                    seq = int(rid[len(prefix):])
                    max_seq = max(max_seq, seq)
                except ValueError:
                    pass
        new_id = f"{prefix}{max_seq + 1:04d}"
        ts = now_str()

        email_mode = str(settings.get("EMAIL_CONFIRMACAO_ACTIVO", "SIM")).upper()
        if not norm["email"]:
            email_status = "NAO_APLICAVEL"
        elif email_mode == "PAUSADO":
            email_status = "PAUSADO"
        elif email_mode == "SOMENTE_COM_ALIAS" and not settings.get("SEND_AS_ALIAS"):
            email_status = "PENDENTE_ALIAS"
        else:
            email_status = "SIMULADO_LOCAL"

        sheet_row = {
            "ID_INSCRICAO": sanitize_for_sheet(new_id),
            "DATA_INSCRICAO": ts,
            "NOME_COMPLETO": sanitize_for_sheet(norm["nomeCompleto"]),
            "SEXO": norm["sexo"],
            "IDADE": norm["idade"],
            "CLASSE": sanitize_for_sheet(norm["classe"]),
            "TELEFONE": sanitize_for_sheet(norm["telefone"]),
            "EMAIL": sanitize_for_sheet(norm["email"]),
            "CURSO": sanitize_for_sheet(norm["curso"]),
            "HORARIO": sanitize_for_sheet(norm["horario"]),
            "ESTADO_INSCRICAO": "INSCRIÇÃO REGISTADA",
            "PDF_ID": f"local_pdf_{new_id}",
            "PDF_LINK_PRIVADO": "",
            "ESTADO_EMAIL": email_status,
            "OBSERVACOES": "",
        }
        db_data["INSCRICOES"].append(sheet_row)
        db_data["LOGS"].append(
            {
                "dataHora": ts,
                "operacao": "NOVA_INSCRICAO",
                "alvo": new_id,
                "detalhes": f"SUCESSO — {norm['curso']} | {norm['horario']}",
            }
        )
        save_local_db(db_data)

        wa_digits = re.sub(r"\D", "", settings.get("WHATSAPP_SECRETARIA", "+258843608914"))
        wa_msg = (
            f"*CONFIRMAÇÃO DE INSCRIÇÃO — {settings.get('SIGLA_IGREJA', 'IADEMO')}*\n"
            f"N.º: {new_id}\nNome: {norm['nomeCompleto']}\nCurso: {norm['curso']}\nHorário: {norm['horario']}"
        )

        return {
            "ok": True,
            "code": "REGISTERED",
            "message": "Inscrição registada com sucesso.",
            "data": {
                "idInscricao": new_id,
                "dataInscricao": ts,
                "nomeCompleto": norm["nomeCompleto"],
                "sexo": norm["sexo"],
                "idade": norm["idade"],
                "classe": norm["classe"],
                "telefone": norm["telefone"],
                "email": norm["email"],
                "curso": norm["curso"],
                "horario": norm["horario"],
                "estadoInscricao": "INSCRIÇÃO REGISTADA",
                "estadoEmail": email_status,
                "whatsappConfirmUrl": f"https://wa.me/{wa_digits}?text={quote(wa_msg)}",
            },
        }


def build_admin_payload(db_data: dict, token: str) -> dict:
    regs = []
    for r in reversed(db_data["INSCRICOES"]):
        regs.append(
            {
                "idInscricao": r["ID_INSCRICAO"],
                "dataInscricao": r["DATA_INSCRICAO"],
                "nomeCompleto": str(r["NOME_COMPLETO"]).lstrip("'"),
                "sexo": r["SEXO"],
                "idade": r["IDADE"],
                "classe": r["CLASSE"],
                "telefone": strip_sheet_quote(r["TELEFONE"]),
                "email": r["EMAIL"],
                "curso": r["CURSO"],
                "horario": r["HORARIO"],
                "estadoInscricao": r["ESTADO_INSCRICAO"],
                "pdfId": r["PDF_ID"],
                "pdfLinkPrivado": r["PDF_LINK_PRIVADO"],
                "estadoEmail": r["ESTADO_EMAIL"],
                "observacoes": str(r["OBSERVACOES"]).lstrip("'"),
            }
        )

    return {
        "sessionToken": token,
        "registrations": regs,
        "settings": db_data["CONFIGURACOES"],
        "logs": list(reversed(db_data["LOGS"][-50:])),
        "metadata": {
            "operatorLabel": "Secretaria IADEMO (Ambiente Local)",
            "spreadsheetUrl": "",
            "driveFolderUrl": "",
            "gmailAliases": [],
        },
    }


def handle_admin_action(req: dict) -> dict:
    sub = str(req.get("subAction") or "")
    data = req.get("data") or {}
    token = str(req.get("sessionToken") or "")

    with DB_LOCK:
        db_data = ensure_local_db()

        if sub == "login":
            if PIN_FAILURES["count"] >= 5:
                return {"ok": False, "code": "LOCKED_OUT", "message": "Demasiadas tentativas falhadas."}
            pin_in = str(data.get("pin") or "").strip()
            if not hmac.compare_digest(pin_in, LOCAL_ADMIN_PIN):
                PIN_FAILURES["count"] += 1
                return {"ok": False, "code": "INVALID_PIN", "message": "PIN de administração incorrecto."}
            PIN_FAILURES["count"] = 0
            new_tok = secrets.token_hex(24)
            SESSIONS[new_tok] = "Secretaria IADEMO"
            return {
                "ok": True,
                "code": "AUTHENTICATED",
                "data": build_admin_payload(db_data, new_tok),
            }

        if sub == "logout":
            SESSIONS.pop(token, None)
            return {"ok": True, "code": "LOGGED_OUT"}

        if not token or token not in SESSIONS:
            return {"ok": False, "code": "UNAUTHORIZED", "message": "Sessão não autenticada."}

        if sub == "getDashboardData":
            return {"ok": True, "code": "OK", "data": build_admin_payload(db_data, token)}

        if sub == "updateStatus":
            target_id = clean_text(data.get("idInscricao"))
            novo_estado = clean_text(data.get("estadoInscricao"))
            obs = clean_text(data.get("observacoes", ""))
            if novo_estado not in VALID_STATUSES:
                return {"ok": False, "code": "INVALID_STATUS", "message": "Estado inválido."}
            for r in db_data["INSCRICOES"]:
                if r["ID_INSCRICAO"] == target_id:
                    r["ESTADO_INSCRICAO"] = novo_estado
                    r["OBSERVACOES"] = sanitize_for_sheet(obs)
                    db_data["LOGS"].append(
                        {
                            "dataHora": now_str(),
                            "operacao": "ADMIN_ALTERAR_ESTADO",
                            "alvo": target_id,
                            "detalhes": f"Novo estado: {novo_estado}",
                        }
                    )
                    save_local_db(db_data)
                    return {"ok": True, "code": "UPDATED", "message": "Estado actualizado."}
            return {"ok": False, "code": "NOT_FOUND", "message": "Inscrição não encontrada."}

        if sub == "resendEmail":
            target_id = clean_text(data.get("idInscricao"))
            for r in db_data["INSCRICOES"]:
                if r["ID_INSCRICAO"] == target_id:
                    if not r["EMAIL"]:
                        return {"ok": False, "code": "NO_EMAIL", "message": "Candidato sem email."}
                    r["ESTADO_EMAIL"] = "SIMULADO_REENVIADO"
                    save_local_db(db_data)
                    return {
                        "ok": True,
                        "code": "SIMULADO_REENVIADO",
                        "message": f"Envio simulado localmente para {r['EMAIL']} (em produção no Apps Script envia via Gmail).",
                        "data": {"estadoEmail": "SIMULADO_REENVIADO"},
                    }
            return {"ok": False, "code": "NOT_FOUND", "message": "Inscrição não encontrada."}

        if sub == "updateConfig":
            updates = data.get("settings") or {}
            for k, v in updates.items():
                db_data["CONFIGURACOES"][str(k)] = str(v)
            db_data["LOGS"].append(
                {
                    "dataHora": now_str(),
                    "operacao": "ADMIN_UPDATE_CONFIG",
                    "alvo": "CONFIGURACOES",
                    "detalhes": "Configurações actualizadas",
                }
            )
            save_local_db(db_data)
            return {"ok": True, "code": "CONFIG_UPDATED", "message": "Configurações actualizadas."}

        return {"ok": False, "code": "UNKNOWN_ADMIN_ACTION", "message": "Acção desconhecida."}


class IademoRequestHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def log_message(self, fmt, *args):
        # Log conciso
        print(f"[DEV] {self.address_string()} - {fmt % args}")

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path in ("/", "/index.html"):
            self.path = "/frontend/index.html"
        elif parsed.path in ("/css/styles.css",):
            self.path = "/frontend/css/styles.css"
        elif parsed.path.startswith("/js/"):
            self.path = "/frontend" + parsed.path
        elif parsed.path.startswith("/assets/"):
            self.path = "/frontend" + parsed.path
        elif parsed.path in ("/admin", "/admin/"):
            self.path = "/admin/index.html"
        elif parsed.path == "/api":
            db_data = ensure_local_db()
            self._send_json({"ok": True, "code": "OK", "data": build_public_config(db_data["CONFIGURACOES"])})
            return
        return super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        if parsed.path != "/api":
            self._send_json({"ok": False, "message": "Endpoint não encontrado."}, status=404)
            return

        length = int(self.headers.get("Content-Length", "0"))
        raw_body = self.rfile.read(length).decode("utf-8")
        try:
            body = json.loads(raw_body)
        except json.JSONDecodeError:
            self._send_json({"ok": False, "code": "INVALID_JSON", "message": "JSON inválido."}, status=400)
            return

        action = body.get("action")
        payload = body.get("payload") or {}

        if action == "getPublicConfig":
            db_data = ensure_local_db()
            self._send_json({"ok": True, "code": "OK", "data": build_public_config(db_data["CONFIGURACOES"])})
        elif action == "submitRegistration":
            self._send_json(handle_submit_registration(payload))
        elif action == "adminAction":
            self._send_json(handle_admin_action(payload))
        else:
            self._send_json({"ok": False, "code": "UNKNOWN_ACTION", "message": "Operação inválida."}, status=400)

    def _send_json(self, obj: dict, status: int = 200):
        encoded = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(encoded)))
        self.end_headers()
        self.wfile.write(encoded)


def run_server(port: int | None = None):
    ensure_local_db()
    p = port or int(os.environ.get("PORT") or ENV.get("PORT") or 8000)
    server = ThreadingHTTPServer(("127.0.0.1", p), IademoRequestHandler)
    print("=================================================================")
    print(" IADEMO — Servidor Local de Desenvolvimento Activo")
    print(f" • Portal Público:         http://localhost:{p}/")
    print(f" • Painel Administrador:   http://localhost:{p}/admin/")
    print(f" • PIN Admin Local Padrão: {LOCAL_ADMIN_PIN}")
    print(" (Prima Ctrl+C para encerrar)")
    print("=================================================================")
    server.serve_forever()


if __name__ == "__main__":
    run_server()
