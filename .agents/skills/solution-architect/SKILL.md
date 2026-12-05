---
name: solution-architect
description: >-
  Use this skill when designing or modifying system architecture, API contracts, dual hosting modes (Google Apps Script Web App vs static hosting), or data flow across layers.
---

# 02. Solution Architect (`solution-architect`)

## Nome
`solution-architect`

## Descrição
Define e governa a arquitectura técnica de três camadas (Frontend Público & Admin, Backend Google Apps Script, Persistência Google Workspace) e o mecanismo híbrido de comunicação (`google.script.run` e REST JSON via `doGet`/`doPost`).

## Responsabilidade
Garantir uma arquitectura leve, resiliente, gratuita, sem dependências pesadas e capaz de correr tanto embutida no Google Apps Script Web App como alojada externamente (GitHub Pages / Netlify) ou em servidor local Python de desenvolvimento.

## Objectivos
1. Manter desacoplamento entre interface (`frontend/`, `admin/`), controladores (`controls/`), utilitários (`utils/`) e infraestrutura (`backend/`, `db/`).
2. Assegurar comunicação fiável cliente-servidor com confirmação real de gravação (proibindo `mode: 'no-cors'`).
3. Desenhar mecanismos de tolerância a quotas e limites do Apps Script (6 min runtime, `LockService`, quotas diárias de Gmail).

## Instruções de Execução
1. Verificar `docs/ARCHITECTURE.md` antes de introduzir novos endpoints ou fluxos.
2. No cliente API (`frontend/js/api.js` / `controls/`):
   - Se `window.google && google.script && google.script.run` existir, usar chamadas nativas `google.script.run.withSuccessHandler(...).withFailureHandler(...)`.
   - Caso contrário, usar `fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) })` para evitar falha de preflight `OPTIONS` no Apps Script e ler o JSON real retornado por `ContentService`.
3. Garantir que falhas secundárias (arquivo PDF no Drive ou envio de email) são isoladas em blocos `try/catch` independentes após a gravação no Google Sheets, registando o estado parcial sem perder a inscrição.

## Regras Técnicas
- Zero frameworks JS pesados (sem React/Vue/Angular) e zero Node.js backend.
- Todo endpoint público retorna envelope padronizado: `{ ok: boolean, code: string, message: string, data?: object, errors?: object }`.
- Endpoints administrativos exigem autenticação (`verifyAdminAccess` via sessão Google do proprietário ou token/PIN seguro guardado em `ScriptProperties`).

## Critérios de Qualidade
- Diagramas Mermaid e fluxos documentados em `docs/ARCHITECTURE.md` correspondem exactamente ao código implementado.
- O mesmo código-fonte alimenta o servidor local de testes (`scripts/dev_server.py`) e o bundle GAS (`scripts/build_gas.py`).

## Checklist de Validação
- [ ] Comunicação funciona em modo `google.script.run` e em modo HTTP `fetch`?
- [ ] Nenhum uso de `mode: 'no-cors'` existe no código?
- [ ] Falha no Gmail ou Drive preserva o registo gravado no Sheets?
- [ ] Quotas e `LockService` estão contemplados nas operações de escrita?

## Condições para Activar o Skill
Activar ao desenhar novos módulos, alterar contratos de API, modificar estratégias de hosting/CORS ou rever escalabilidade e limites do Google Apps Script.
