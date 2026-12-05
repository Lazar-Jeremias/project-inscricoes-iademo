# Plataforma de Inscrições — Formação Teológica IADEMO

Aplicação web institucional completa (Portal Público de Inscrições, Geração de Comprovativos PDF, Integração WhatsApp `+258 84 360 8914`, Confirmações por Email, Painel do Administrador e Backend Google Apps Script + Google Sheets), construída com **Arquitectura Limpa** e **Sistema de 16 Agent Skills**.

- **Portal Oficial de Inscrições (Público):** https://app-iademo-formacao-teologica-inscricoes.netlify.app
- **Painel da Secretaria / Administrador:** https://app-iademo-formacao-teologica-inscricoes.netlify.app/admin

---

## 1. Estrutura de Pastas (Arquitectura Limpa)

```text
project-inscricoes-iademo/
├── .agents/skills/          # 16 Agent Skills especializados + project-orchestrator
├── GEMINI.md                # Regras globais de arquitectura, segurança e privacidade
├── config/                  # Configurações públicas padrão e templates (.env.example, clasp)
├── db/                      # Esquema BD_FORMACAO_TEOLOGICA (schema.json) e seeds iniciais
├── utils/                   # Validadores (+258 MZ), sanitizadores anti-XSS/Formula e WhatsApp
├── controls/                # Controladores de casos de uso (Inscrição, Admin, Cliente API)
├── manage_pdf/              # Gerador PDF cliente (jsPDF + Logo Base64) e template servidor
├── frontend/                # Portal Público de Inscrições (HTML5 + Tailwind + Vanilla JS)
├── admin/                   # Página do Administrador (KPIs, Estados, Exportação CSV, Configs)
├── backend/                 # Módulos Google Apps Script (.gs + appsscript.json)
├── mvp/                     # Estratégia de MVP e roadmap modular (MVP_STRATEGY.md)
├── scripts/                 # Servidor local (dev_server.py) e compilador GAS (build_gas.py)
├── dist/gas/                # Pacote compilado pronto para publicar no Google Apps Script
├── tests/                   # Suite automatizada (run_tests.py — 25 testes) e cadernos QA
├── docs/                    # Arquitectura, Base de Dados, Credenciais, Deploy e Guia de Uso
├── logotipo/                # Ficheiros originais do logotipo oficial IADEMO
└── PROJECT_STATUS.md        # Rastreamento oficial de estado pelo Orchestrator
```

---

## 2. Arranque Rápido Local (Usando `.venv`)

```powershell
# 1. Activar o ambiente virtual (se ainda não estiver activo)
.\.venv\Scripts\Activate.ps1

# 2. Compilar o pacote Google Apps Script em dist/gas/
python scripts\build_gas.py

# 3. Executar os 25 testes automatizados de validação, concorrência e segurança
python tests\run_tests.py

# 4. Iniciar o servidor local de pré-visualização e testes
python scripts\dev_server.py
```

- **Portal Público:** `http://localhost:8000/`
- **Página do Administrador:** `http://localhost:8000/admin/` (PIN local: `IADEMO2026`)

---

## 3. Documentação Principal
- [Arquitectura Técnica e Fluxos (`docs/ARCHITECTURE.md`)](./docs/ARCHITECTURE.md)
- [Estrutura da Google Spreadsheet (`docs/DATABASE.md`)](./docs/DATABASE.md)
- [Acessos Externos e Privacidade de Email (`docs/CREDENTIALS_SETUP.md`)](./docs/CREDENTIALS_SETUP.md)
- [Guia Passo a Passo de Deployment (`docs/DEPLOYMENT.md`)](./docs/DEPLOYMENT.md)
- [Manual do Candidato e do Administrador (`docs/USER_GUIDE.md`)](./docs/USER_GUIDE.md)
- [Estratégia de MVP (`mvp/MVP_STRATEGY.md`)](./mvp/MVP_STRATEGY.md)
- [Estado do Projecto (`PROJECT_STATUS.md`)](./PROJECT_STATUS.md)
