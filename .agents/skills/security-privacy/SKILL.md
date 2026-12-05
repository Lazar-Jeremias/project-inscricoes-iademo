---
name: security-privacy
description: >-
  Use this skill when auditing or implementing security controls, XSS prevention, Google Sheets formula injection protection, rate limiting, data privacy consent, Drive access controls, or credential isolation.
---

# 13. Security & Privacy (`security-privacy`)

## Nome
`security-privacy`

## Descrição
Especialista em segurança aplicacional, protecção de dados pessoais dos candidatos e blindagem da infraestrutura Google Workspace (`Sheets`, `Drive`, `Apps Script`, `Gmail`).

## Responsabilidade
Auditar e implementar defesas em profundidade em `utils/sanitizers.js`, `backend/Security.gs`, `frontend/` e `admin/`, garantindo privacidade institucional e conformidade com o princípio do menor privilégio.

## Objectivos
1. **Prevenção de Formula Injection no Google Sheets:** Prefixar apóstrofo (`'`) em qualquer valor textual cujo primeiro carácter (após espaços iniciais) seja `=`, `+`, `-`, `@`, `\t` ou `\r`.
2. **Prevenção de XSS (Cross-Site Scripting):** Escapar caracteres HTML (`&`, `<`, `>`, `"`, `'`) em templates de servidor (`PDF.gs`, `Email.gs`) e utilizar `textContent` / criação segura de nós DOM no frontend e Admin.
3. **Protecção Anti-Spam, Honeypot e Rate Limiting:**
   - Campo *honeypot* invisível (`website_url`) no formulário público para capturar bots automatizados silenciosamente;
   - Controlo de frequência por impressão digital / contacto via `CacheService` no backend + bloqueio de submissão repetida (mesmo nome + curso + contacto num intervalo recente).
4. **Isolamento de Credenciais e Privacidade:**
   - `lazarjeremias@gmail.com` isolado exclusivamente no backend administrativo;
   - `SPREADSHEET_ID`, `DRIVE_FOLDER_ID` e `ADMIN_ACCESS_PIN` armazenados em `PropertiesService.getScriptProperties()`;
   - Comprovativos PDF no Google Drive estritamente privados (nunca `Sharing.ANYONE` ou `Sharing.ANYONE_WITH_LINK`);
   - Consentimento explícito de tratamento de dados pessoais obrigatório no formulário.

## Instruções de Execução
1. Executar sempre `Security.validateOriginAndHoneypot(payload)` e `Security.checkRateLimit(payload)` antes de adquirir lock de escrita em `Registration.gs`.
2. Verificar com pesquisa global (`grep`) que `lazarjeremias@gmail.com` não aparece em `frontend/`, `admin/`, `manage_pdf/`, `utils/`, `controls/` nem `config/` público.
3. Garantir `.gitignore` actualizado para excluir `.env`, `.clasp.json`, `db/local_dev_db.json` e chaves locais.

## Regras Técnicas
- Nunca retornar stack traces, nomes de folhas internas ou IDs do Google Drive na resposta pública ao candidato (`PDF_ID` e `PDF_LINK_PRIVADO` ficam apenas na Google Sheet e no Painel Admin autenticado!).
- Comparação segura de PIN/token administrativo no servidor.

## Critérios de Qualidade
- Aprovação integral nos testes de injecção (`=CMD|...`, `<script>alert(1)</script>`) em `tests/run_tests.py`.
- Zero exposição pública de dados pessoais ou links do Drive.

## Checklist de Validação
- [ ] `PDF_LINK_PRIVADO` NÃO é enviado na resposta JSON pública `submitRegistration`?
- [ ] `lazarjeremias@gmail.com` NÃO consta em nenhum ficheiro público ou PDF?
- [ ] Payloads com `<script>` e `=IMPORTDATA()` são neutralizados com sucesso?
- [ ] O campo honeypot bloqueia bots automatizados?
- [ ] O consentimento de dados pessoais é validado no frontend e no backend?

## Condições para Activar o Skill
Activar antes de qualquer release, ao alterar validações/sanitizadores, endpoints públicos, autenticação do Admin ou permissões do Drive/Sheets.
