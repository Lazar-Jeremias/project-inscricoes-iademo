# Estado do Projecto (`PROJECT_STATUS.md`)

**Projecto:** Plataforma de Inscrições — Formação Teológica IADEMO  
**Orquestrador:** `.agents/skills/project-orchestrator/SKILL.md`  
**Última Actualização:** 2026-12-05  
**Fase Actual:** FASE 12 CONCLUÍDA (Código-Fonte Completo, Bundle GAS Compilado, 25/25 Testes QA Aprovados — Pronto para Execução de `setupProject()` e Deploy na Conta Google do Administrador)

---

## 1. Resumo das Fases Executadas

| Fase | Descrição | Estado | Evidência |
|---|---|---|---|
| Fase 1 | Criação dos Agent Skills (16 Skills especializados + `GEMINI.md`) | CONCLUÍDA | `.agents/skills/*/SKILL.md` validado em `TC-00` |
| Fase 2 | Arquitectura Limpa e Plano MVP | CONCLUÍDA | `docs/ARCHITECTURE.md`, `mvp/MVP_STRATEGY.md` |
| Fase 3 | Portal Público de Inscrições (`frontend/` + Logotipo IADEMO) | CONCLUÍDA | `frontend/index.html`, `frontend/css/styles.css`, `frontend/js/public-app.js` |
| Fase 4 | Motor de Validação Moçambique (`+258`) e Sanitização | CONCLUÍDA | `utils/validators.js`, `utils/sanitizers.js`, `backend/Utils.gs` |
| Fase 5 | Backend Google Apps Script + Painel Admin Backend | CONCLUÍDA | `backend/Code.gs`, `Registration.gs`, `Admin.gs`, `Config.gs`, `Security.gs` |
| Fase 6 | Integração Google Sheets (`BD_FORMACAO_TEOLOGICA`) + `setupProject()` | CONCLUÍDA | `backend/Database.gs`, `db/schema.json`, `db/seed_config.json` |
| Fase 7 | Módulo Manage PDF (`jsPDF` Cliente + Arquivo Privado Drive) | CONCLUÍDA | `manage_pdf/`, `backend/PDF.gs`, `backend/LogoData.gs` |
| Fase 8 | Notificações Email (com Alias Support) + Módulo WhatsApp (`+258843608914`) | CONCLUÍDA | `backend/Email.gs`, `utils/whatsapp.js`, `backend/WhatsApp.gs` |
| Fase 9 | Segurança, Honeypot, Rate Limit e Privacidade (`lazarjeremias@gmail.com`) | CONCLUÍDA | `backend/Security.gs` + Auditoria `TC-14..TC-20` |
| Fase 10 | Página do Administrador (`admin/`) | CONCLUÍDA | `admin/index.html`, `admin/js/admin-app.js`, `controls/admin.controller.js` |
| Fase 11 | Testes Automatizados QA e Empacotamento `dist/gas/` | CONCLUÍDA | `25 APROVADOS / 0 FALHADOS` em `tests/run_tests.py` |
| Fase 12 | Configuração Git e Documentação Completa | CONCLUÍDA | `README.md`, `docs/*.md`, repositório Git `main` |

---

## 2. Decisões Técnicas Registadas
1. **Privacidade Rigorosa de `lazarjeremias@gmail.com`:** Removido inclusive de comentários em ficheiros compilados para o browser; validado automaticamente pelo teste `TC-16`. Em `Email.gs`, implementado suporte nativo a `GmailApp.getAliases()` (`SEND_AS_ALIAS`) e modo `SOMENTE_COM_ALIAS` / `PAUSADO`.
2. **WhatsApp Sem Custos Ocultos:** Implementado fluxo completo `wa.me` (`+258 84 360 8914`) no Portal Público, no Ecrã de Sucesso pós-registo e em 4 templates 1-clique no Painel do Administrador, além de adaptador opcional em `backend/WhatsApp.gs` para futura Meta Cloud API.
3. **Logotipo Oficial Embutido em Base64:** Convertido de `logotipo/logo_iademo.png` (`468x657px`) para `manage_pdf/logo-data.js` e `backend/LogoData.gs`, garantindo zero falhas de carregamento ou CORS tanto no `jsPDF` quanto no Google Apps Script.

---

## 3. Próximos Passos do Administrador Humano (Acessos Externos)
1. Fazer `git push -u origin main` para enviar o código ao repositório GitHub `Lazar-Jeremias/project-inscricoes-iademo`.
2. Carregar `dist/gas/` em `script.google.com` na conta `lazarjeremias@gmail.com`, executar `setupProject()` uma vez e publicar como Web App (`Execute as: Me`, `Who has access: Anyone`) conforme `docs/DEPLOYMENT.md`.
3. (Recomendado) Configurar um alias gratuito `Send mail as` no Gmail (ex.: `formacao.iademo@gmail.com`) conforme `docs/CREDENTIALS_SETUP.md` caso deseje ocultar `lazarjeremias@gmail.com` também nos cabeçalhos SMTP de email.
