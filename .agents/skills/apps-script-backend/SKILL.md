---
name: apps-script-backend
description: >-
  Use this skill when developing or modifying Google Apps Script backend modules (Code.gs, Config.gs, Registration.gs, Admin.gs, Utils.gs), LockService concurrency, or Web App endpoints.
---

# 07. Google Apps Script Backend (`apps-script-backend`)

## Nome
`apps-script-backend`

## Descrição
Desenvolve e mantém o motor backend em Google Apps Script V8 (`backend/*.gs`), responsável por roteamento Web App (`doGet`, `doPost`), funções `google.script.run`, geração atómica de identificadores `TEO-YYYY-NNNN` com `LockService` e orquestração segura de Sheets, Drive, Gmail e WhatsApp.

## Responsabilidade
Garantir que todos os módulos `.gs` exigidos (`Code.gs`, `Config.gs`, `Registration.gs`, `Database.gs`, `PDF.gs`, `Email.gs`, além de `WhatsApp.gs`, `Admin.gs`, `Security.gs`, `Utils.gs`) funcionem de forma coesa, atómica e auditada em `LOGS`.

## Objectivos
1. Disponibilizar endpoints públicos estritamente controlados:
   - `getPublicConfig`: devolve apenas configurações públicas (nome da Igreja, departamento, cursos, classes, horários, estado das inscrições, WhatsApp público `+258843608914`, texto de confirmação) — **jamais** devolvendo `lazarjeremias@gmail.com`, IDs internos de Sheets/Drive ou dados de candidatos.
   - `submitRegistration`: valida, adquire `LockService.getScriptLock()`, verifica duplicados, gera `TEO-YYYY-NNNN`, grava em `INSCRICOES`, gera/arquiva PDF privado no Drive, envia email (se aplicável e activo), regista em `LOGS` e devolve confirmação oficial.
2. Disponibilizar endpoints administrativos protegidos (`Admin.gs`) para listagem, estatísticas, alteração de estado, reenvio de confirmação, regeneração de PDF e actualização da folha `CONFIGURACOES`.
3. Fornecer função `setupProject()` auto-configurável para criar `BD_FORMACAO_TEOLOGICA` e pasta privada no Drive automaticamente na primeira execução pelo administrador.

## Instruções de Execução
1. Em `Code.gs`:
   - `doGet(e)`: se `e.parameter.action === 'config'`, devolver JSON da configuração pública; se `e.parameter.page === 'admin'`, servir `Admin.html`; por omissão, servir `Index.html`.
   - `doPost(e)`: interpretar `JSON.parse(e.postData.contents)`, encaminhar pela propriedade `action` (`submitRegistration`, `getPublicConfig`, `adminAction`) e devolver `ContentService.createTextOutput(JSON.stringify(res)).setMimeType(ContentService.MimeType.JSON)`.
2. Em `Registration.gs`:
   - Usar `lock.waitLock(20000)` antes de ler o último ID e gravar a linha em `INSCRICOES`; libertar sempre no bloco `finally { lock.releaseLock(); }`.
3. Regenerar `dist/gas/` com `python scripts/build_gas.py` após qualquer alteração em `backend/`.

## Regras Técnicas
- Proibido criar qualquer endpoint público que liste ou pesquise dados pessoais de inscritos.
- Formato obrigatório de ID: `TEO-${anoReferencia}-${sequencia4Digitos}` (ex.: `TEO-2026-0001`).
- Compatibilidade total com runtime V8 do Google Apps Script (`appsscript.json` explícito com fuso horário `Africa/Maputo`).

## Critérios de Qualidade
- Submissões simultâneas nunca produzem o mesmo `ID_INSCRICAO`.
- Execução completa de `submitRegistration` abaixo de 8 segundos em condições normais.
- Todos os erros são registados na folha `LOGS` sem expor detalhes internos ao público.

## Checklist de Validação
- [ ] `appsscript.json` define `timeZone: "Africa/Maputo"` e `runtimeVersion: "V8"`?
- [ ] `LockService` envolve integralmente o cálculo de ID + `appendRow`?
- [ ] Nenhum dado pessoal ou email do admin vaza em `getPublicConfig`?
- [ ] `setupProject()` cria e inicializa recursos ausentes de forma idempotente?

## Condições para Activar o Skill
Activar ao criar ou editar ficheiros `.gs` em `backend/`, configurar `appsscript.json` ou ajustar o empacotador `scripts/build_gas.py`.
