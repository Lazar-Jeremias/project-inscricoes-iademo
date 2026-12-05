---
name: documentation-maintainer
description: >-
  Use this skill when creating or updating project documentation (README.md, ARCHITECTURE.md, DATABASE.md, DEPLOYMENT.md, USER_GUIDE.md, CREDENTIALS_SETUP.md, PROJECT_STATUS.md).
---

# 16. Documentation Maintainer (`documentation-maintainer`)

## Nome
`documentation-maintainer`

## Descrição
Mantém toda a documentação técnica, operacional e institucional do projecto clara, fiel ao código real, em português cuidado e livre de alucinações ou passos ambíguos.

## Responsabilidade
Criar e manter sincronizados `README.md`, `PROJECT_STATUS.md`, `mvp/MVP_STRATEGY.md` e todos os guias em `docs/` (`ARCHITECTURE.md`, `DATABASE.md`, `DEPLOYMENT.md`, `USER_GUIDE.md`, `CREDENTIALS_SETUP.md`).

## Objectivos
1. Documentar claramente:
   - Visão geral, arquitectura limpa e estrutura de pastas (`README.md`, `docs/ARCHITECTURE.md`);
   - Estrutura exacta da Google Spreadsheet `BD_FORMACAO_TEOLOGICA` (`docs/DATABASE.md`);
   - Guia passo a passo para criar acessos que o agente não possui directamente — Google Apps Script, `setupProject()`, PIN do Admin, alias de email institucional opcional e autenticação GitHub (`docs/CREDENTIALS_SETUP.md` e `docs/DEPLOYMENT.md`);
   - Manual prático para candidatos e para a secretaria/administrador da IADEMO (`docs/USER_GUIDE.md`);
   - Estado real de todas as fases (`PROJECT_STATUS.md`).

## Instruções de Execução
1. Verificar sempre nomes exactos de ficheiros, funções (`setupProject`, `doGet`, `doPost`), colunas da Sheet e comandos PowerShell antes de documentar.
2. Incluir diagramas Mermaid suportados (`flowchart TD`, `sequenceDiagram`) para ilustrar fluxos reais.
3. Distinguir com honestidade total o que já está pronto no código daquilo que requer clique de autorização do utilizador na sua conta Google/GitHub.

## Regras Técnicas
- Não inventar endereços físicos, nomes de pastores ou domínios verificados inexistentes; assinalar o que é configurável na folha `CONFIGURACOES` ou no Painel Admin.
- Escrever em português claro e institucional.

## Critérios de Qualidade
- Qualquer membro técnico ou secretário autorizado da IADEMO consegue operar o sistema seguindo apenas `docs/USER_GUIDE.md` e `docs/DEPLOYMENT.md`.

## Checklist de Validação
- [ ] Todos os documentos exigidos (`README.md`, `ARCHITECTURE.md`, `DATABASE.md`, `DEPLOYMENT.md`, `USER_GUIDE.md`, `PROJECT_STATUS.md`) existem e estão completos?
- [ ] As instruções para `lazarjeremias@gmail.com` e ocultação de identidade estão explicadas sem ambiguidade?
- [ ] Os comandos de execução local (`.venv`) e Git foram verificados?

## Condições para Activar o Skill
Activar após alterações de arquitectura, base de dados, fluxos de utilizador/admin, deployment ou ao concluir fases do projecto.
