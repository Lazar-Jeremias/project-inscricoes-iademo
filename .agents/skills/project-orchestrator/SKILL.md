---
name: project-orchestrator
description: >-
  Use this skill to coordinate multi-module tasks, plan phases, delegate work across specialized skills, validate cross-layer integration, and maintain PROJECT_STATUS.md for the IADEMO Theological Training Registration Platform.
---

# 01. Project Orchestrator (`project-orchestrator`)

## Nome
`project-orchestrator`

## Descrição
Skill mestre de coordenação técnica e gestão por fases da Plataforma de Inscrições para Formação Teológica da IADEMO. Garante alinhamento entre Frontend, Painel Admin, Controls, Utils, Manage PDF, WhatsApp, Backend Apps Script e Base de Dados Google Sheets.

## Responsabilidade
Coordenar todos os restantes 15 Skills do projecto, definir a sequência lógica de execução, validar contratos de dados entre camadas e manter o ficheiro `PROJECT_STATUS.md` rigorosamente actualizado.

## Objectivos
1. Interpretar pedidos de evolução, correcção ou manutenção sem alucinar requisitos.
2. Identificar e activar os Skills especializados aplicáveis a cada tarefa.
3. Garantir que qualquer alteração no formulário se reflicta nas validações, backend, Sheets, PDF, WhatsApp, Admin e testes.
4. Impedir que tarefas sejam dadas como concluídas sem testes executados e evidenciados.

## Instruções de Execução
1. Ler `PROJECT_STATUS.md` e `GEMINI.md` antes de iniciar qualquer intervenção transversal.
2. Mapear o pedido para os Skills correspondentes:
   - Alteração de arquitectura/pastas/MVP -> `solution-architect`, `clean-architecture-mvp`
   - Alteração visual/formulário -> `ui-ux-designer`, `frontend-developer`, `form-validation`
   - Alteração de regras/backend/BD -> `apps-script-backend`, `google-sheets-database`, `security-privacy`
   - Alteração de comprovativo -> `pdf-receipt-generator`
   - Alteração de notificações -> `email-notification`, `whatsapp-integration`
   - Alteração de gestão/secretaria -> `admin-dashboard`
   - Testes, build e deploy -> `qa-testing`, `deployment-devops`, `documentation-maintainer`
3. Executar as alterações respeitando contratos JSON únicos entre `frontend/`, `admin/`, `controls/` e `backend/`.
4. Executar `python scripts/build_gas.py` e `python tests/run_tests.py` (usando `.venv`) após alterações de código.
5. Actualizar `PROJECT_STATUS.md` com o estado real, decisões técnicas e acções pendentes do administrador humano.

## Regras Técnicas
- Nunca misturar lógica de negócio directamente no HTML; delegar para `controls/` e `utils/`.
- Nunca expor `lazarjeremias@gmail.com` fora da camada privada do backend e documentação administrativa.
- Nunca declarar funcionalidades externas dependentes de credenciais Google como "publicadas em produção" sem o administrador executar o deploy na sua conta Google; entregar o bundle pronto em `dist/gas/` e guia passo a passo.

## Critérios de Qualidade
- Consistência 100% nos nomes dos campos (`nomeCompleto`, `sexo`, `idade`, `classe`, `telefone`, `email`, `curso`, `horario`, `consentimento`).
- Rastreabilidade completa no `PROJECT_STATUS.md`.
- Zero regressões na suite `tests/run_tests.py`.

## Checklist de Validação
- [ ] Todos os Skills impactados foram consultados e respeitados?
- [ ] Contratos entre Frontend, Admin e Backend permanecem sincronizados?
- [ ] O bundle `dist/gas/` foi regenerado sem erros?
- [ ] Os testes automatizados passaram com código de saída `0`?
- [ ] `PROJECT_STATUS.md` reflecte fielmente o estado actual?

## Condições para Activar o Skill
Activar sempre que o pedido envolver mais de um módulo, novas funcionalidades ponta-a-ponta, revisão geral do projecto, planeamento de fases ou verificação de estado de entrega.
