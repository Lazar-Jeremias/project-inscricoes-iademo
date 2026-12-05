---
name: admin-dashboard
description: >-
  Use this skill when building or modifying the Administrator Dashboard (admin/), authentication/authorization, registration management, status tracking, CSV export, or dynamic CONFIGURACOES editing.
---

# 12. Administrator Dashboard (`admin-dashboard`)

## Nome
`admin-dashboard`

## Descrição
Desenvolve e mantém a Página do Administrador (`admin/index.html`, `admin/js/`, `controls/admin.controller.js` e `backend/Admin.gs`) para a secretaria e coordenação da Formação Teológica da IADEMO.

## Responsabilidade
Proporcionar gestão completa, segura e intuitiva das inscrições, métricas, estados de admissão, comprovativos, reenvios de email, mensagens WhatsApp e configurações do ciclo formativo sem necessidade de editar código nem mexer directamente nas células da Google Sheet.

## Objectivos
1. **Autenticação e Controlo de Acesso:**
   - Em modo Google Apps Script, validar se `Session.getActiveUser().getEmail()` corresponde ao proprietário/admin autorizado **OU** exigir chave/PIN administrativo seguro (`ADMIN_ACCESS_PIN` guardado em `PropertiesService.getScriptProperties()`, nunca no código frontend) com geração de token de sessão temporário em `CacheService`.
2. **Painel de Indicadores (KPIs):**
   - Total de inscrições, inscrições hoje, distribuição por Curso, por Horário (Meio da semana vs Final de semana), por Estado (`INSCRIÇÃO REGISTADA`, `EM ANÁLISE`, `ADMITIDO`, `LISTA DE ESPERA`, `CANCELADO`) e estado dos emails.
3. **Gestão de Inscrições:**
   - Pesquisa instantânea por ID (`TEO-2026-0001`), nome, telefone ou email;
   - Filtros combinados por Curso, Horário, Classe e Estado;
   - Alteração de `ESTADO_INSCRICAO` e `OBSERVACOES` com registo em `AUDITORIA_ADMIN`;
   - Acções rápidas por linha: **Descarregar PDF**, **Abrir PDF no Drive** (apenas para admin autenticado), **Reenviar Email de Confirmação**, **Contactar no WhatsApp** (com escolha de template).
   - **Exportação CSV (UTF-8 com BOM para Excel)** das inscrições filtradas (pauta por curso/horário!).
4. **Gestão de Configurações (`CONFIGURACOES`):**
   - Abrir/encerrar inscrições com 1 clique, editar cursos disponíveis, classes, horários, WhatsApp da secretaria, texto de confirmação, ano de referência e activar/pausar envio automático de email / alias institucional.

## Instruções de Execução
1. Proteger todas as rotas em `backend/Admin.gs` com `requireAdminAuth(authPayload)` antes de ler qualquer linha de `INSCRICOES`.
2. Registar toda mutação administrativa na folha `AUDITORIA_ADMIN`.
3. Garantir interface responsiva em desktop e tablet/telemóvel para consulta rápida pela coordenação.

## Regras Técnicas
- Nenhum dado de inscritos é embebido no HTML inicial de `admin/index.html`; os dados só são carregados após autenticação bem-sucedida no backend.
- Bloqueio automático temporário (`CacheService`) após 5 tentativas falhadas de PIN administrativo (protecção brute-force).

## Critérios de Qualidade
- Exportação CSV abre directamente no Microsoft Excel em português com acentos perfeitos (`\uFEFF` BOM + separador `;` ou `,` configurável).
- Actualização de configurações limpa automaticamente a cache pública (`CacheService`).

## Checklist de Validação
- [ ] Acesso sem credenciais válidas retorna `401 / UNAUTHORIZED` e zero dados pessoais?
- [ ] Alterar estado de `INSCRIÇÃO REGISTADA` para `ADMITIDO` persiste na folha `INSCRICOES` e grava auditoria?
- [ ] Editar cursos ou encerrar inscrições no Admin reflecte imediatamente na página pública?
- [ ] A exportação CSV respeita os filtros seleccionados (ex.: pauta de um curso específico)?

## Condições para Activar o Skill
Activar sempre que se trabalhar em `admin/`, `controls/admin.controller.js`, `backend/Admin.gs` ou documentação administrativa (`docs/USER_GUIDE.md`).
