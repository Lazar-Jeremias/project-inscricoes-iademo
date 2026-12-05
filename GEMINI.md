---
description: Regras globais de arquitectura limpa, segurança, privacidade e identidade institucional do projecto IADEMO — Plataforma de Inscrições para Formação Teológica.
---

# Regras Globais do Projecto — Plataforma de Inscrições IADEMO

## 1. Arquitectura Limpa e Modularização
Toda alteração no projecto deve respeitar a separação estrita de responsabilidades:
- `.agents/skills/`: Skills modulares e `project-orchestrator` (activar sempre o Skill correspondente ao domínio antes de alterar código).
- `config/`: Configurações institucionais, listas iniciais (cursos, classes, horários), constantes públicas e templates de ambiente. **Proibido colocar segredos ou o email pessoal do administrador em ficheiros públicos.**
- `db/`: Esquema da Google Spreadsheet (`BD_FORMACAO_TEOLOGICA`), seeds de configuração e repositório local de desenvolvimento (`local_dev_db.json` ignorado no Git).
- `utils/`: Funções puras de validação, normalização (`+258`), sanitização contra XSS e Formula Injection, formatação de datas/IDs (`TEO-YYYY-NNNN`) e geração de links WhatsApp.
- `controls/`: Controladores de casos de uso que orquestram fluxo entre UI, validações, PDF, WhatsApp e cliente de API (`google.script.run` ou `fetch` CORS-safe).
- `manage_pdf/`: Geração de comprovativos PDF no cliente (`jsPDF` com logotipo IADEMO em Base64) e template HTML oficial para arquivo privado no Google Drive.
- `frontend/`: Portal público de inscrições (`index.html`, estilos e scripts de interface pública).
- `admin/`: Painel de Administração (`index.html`, gestão de inscrições, estados, exportação CSV, WhatsApp 1-click e edição de `CONFIGURACOES`).
- `backend/`: Módulos Google Apps Script (`Code.gs`, `Config.gs`, `Registration.gs`, `Database.gs`, `PDF.gs`, `Email.gs`, `WhatsApp.gs`, `Admin.gs`, `Security.gs`, `Utils.gs`, `LogoData.gs`).
- `mvp/`: Estratégia de MVP, fases evolutivas e matriz de funcionalidades.
- `scripts/`: Ferramentas Python (`.venv`) para servidor local de testes (`dev_server.py`) e empacotamento automático para Google Apps Script (`build_gas.py` -> `dist/gas/`).

## 2. Identidade Institucional e Privacidade do Administrador
- **Conta técnica proprietária (Backend/Google):** `lazarjeremias@gmail.com` (apenas no backend `Config.gs` / `ScriptProperties`).
- **PROIBIÇÃO ABSOLUTA:** Nunca exibir `lazarjeremias@gmail.com` no HTML público, no JavaScript público, nos comprovativos PDF, nas mensagens WhatsApp nem em respostas públicas da API.
- **Identidade apresentada ao candidato:** `IADEMO — Formação Teológica` (configurável na folha `CONFIGURACOES`).
- **WhatsApp Institucional:** `+258 84 360 8914` (`258843608914`), configurável em `CONFIGURACOES`.

## 3. Restrições Técnicas e Zero Alucinação
- **Stack obrigatória:** HTML5 semântico + Tailwind CSS (CDN) + Vanilla JavaScript modular + jsPDF (CDN) + Google Apps Script + Google Sheets + Google Drive + Gmail + WhatsApp (`wa.me` nativo gratuito e adaptador opcional Cloud API).
- **Proibido:** Frameworks pesados (React, Angular, Vue), backend Node.js em produção, bases de dados pagas, APIs pagas sem autorização, ou `fetch` com `mode: 'no-cors'` assumindo sucesso falso.
- **IDs de Inscrição:** Gerados exclusivamente no backend com `LockService` no formato `TEO-YYYY-NNNN` (ex.: `TEO-2026-0001`).
- **Estado Inicial:** Toda inscrição entra como `INSCRIÇÃO REGISTADA` (nunca `ALUNO ADMITIDO` automaticamente).
- **Segurança no Sheets:** Sanitizar todos os textos que comecem por `=`, `+`, `-`, `@`, `\t` ou `\r` prefixando apóstrofo (`'`) antes de gravar no Google Sheets.
- **Não inventar dados institucionais:** Usar apenas o logotipo oficial em `logotipo/logo_iademo.png`, o contacto `+258 84 360 8914` fornecido e placeholders configuráveis até indicação oficial da direcção da IADEMO.
