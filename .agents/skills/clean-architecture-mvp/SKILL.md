---
name: clean-architecture-mvp
description: >-
  Use this skill when organizing directories, enforcing Clean Architecture boundaries across config, db, utils, controls, manage_pdf, frontend, admin, and backend, or defining MVP scope and modular evolution.
---

# 03. Clean Architecture & MVP Modularization (`clean-architecture-mvp`)

## Nome
`clean-architecture-mvp`

## Descrição
Governa a organização em Arquitectura Limpa das pastas-chave do projecto (`config`, `db`, `utils`, `controls`, `manage_pdf`, `frontend`, `admin`, `backend`, `mvp`) e a evolução disciplinada do Produto Mínimo Viável (MVP) até à versão institucional consolidada.

## Responsabilidade
Impedir código esparguete, duplicação de regras entre frontend e backend, dependências circulares e expansão descontrolada de funcionalidades fora do escopo lógico da IADEMO.

## Objectivos
1. Manter cada pasta com responsabilidade única e fronteiras claras:
   - `config/`: parâmetros estáticos, defaults institucionais e templates de ambiente.
   - `db/`: definição de esquemas, seeds e persistência local de simulação.
   - `utils/`: regras puras determinísticas sem acesso ao DOM nem ao `SpreadsheetApp`.
   - `controls/`: orquestração de casos de uso (submissão, consulta de config, acções de admin).
   - `manage_pdf/`: geração cliente (`jsPDF`) e template servidor de comprovativos.
   - `frontend/` e `admin/`: vistas HTML/CSS e ligação de eventos DOM.
   - `backend/`: serviços Google Apps Script e adaptadores Google Workspace.
2. Documentar e manter em `mvp/MVP_STRATEGY.md` o escopo do MVP v1.0 (operacional imediato) e extensões planeadas.

## Instruções de Execução
1. Antes de criar um ficheiro novo, validar em qual camada da Arquitectura Limpa pertence.
2. Regras de domínio (ex.: prefixos móveis de Moçambique `82-87`, idade `12-99`, formato `TEO-YYYY-NNNN`) devem ser idênticas em `utils/` e `backend/Utils.gs`.
3. Executar `python scripts/build_gas.py` sempre que ficheiros modulares forem editados para manter `dist/gas/` sincronizado sem duplicação manual.

## Regras Técnicas
- Camadas internas (`utils/`, `config/`) nunca importam camadas externas (`frontend/`, `admin/`).
- Nenhum ficheiro deve exceder responsabilidades de um único domínio funcional.
- Ficheiros gerados automaticamente residem apenas em `dist/gas/`.

## Critérios de Qualidade
- Estrutura de pastas auto-explicativa e navegável.
- Possibilidade de alterar cursos, classes, horários ou contacto WhatsApp apenas via configuração (`CONFIGURACOES` / Painel Admin) sem tocar na lógica de negócio.

## Checklist de Validação
- [ ] Cada módulo está na pasta correcta (`config`, `db`, `utils`, `controls`, `manage_pdf`, `frontend`, `admin`, `backend`, `mvp`)?
- [ ] Não há lógica de acesso ao DOM dentro de `utils/`?
- [ ] O MVP entrega valor completo ponta-a-ponta sem depender de serviços pagos?

## Condições para Activar o Skill
Activar ao criar novos módulos/pastas, refactorar código existente, avaliar novas funcionalidades para o MVP ou rever modularização.
