---
name: frontend-developer
description: >-
  Use this skill when implementing or updating HTML5 markup, Tailwind CSS integration, DOM state management, dynamic configuration rendering, or API calls in the public registration frontend.
---

# 05. Frontend Developer (`frontend-developer`)

## Nome
`frontend-developer`

## Descrição
Desenvolve o Portal Público de Inscrições em HTML5 semântico, Tailwind CSS via CDN e Vanilla JavaScript modular, consumindo configurações dinâmicas do backend e coordenando submissão, estado de carregamento e ecrã de confirmação.

## Responsabilidade
Construir e manter `frontend/index.html`, `frontend/css/styles.css`, `frontend/js/` e integração com `controls/registration.controller.js`, garantindo funcionamento impecável sem frameworks pesados.

## Objectivos
1. Renderizar dinamicamente cursos, classes, horários, textos institucionais e estado das inscrições (abertas/encerradas) a partir da API pública (`getPublicConfig`), mantendo defaults seguros de arranque rápido.
2. Implementar todas as 8 secções do portal:
   - Apresentação da formação;
   - Cursos disponíveis (com botão "Inscrever neste curso" que pré-selecciona o curso no formulário);
   - Benefícios da formação;
   - Horários disponíveis;
   - Formulário de inscrição (Secção 1: Dados Pessoais; Secção 2: Dados da Formação + Consentimento);
   - Perguntas frequentes (acordeão acessível);
   - Contactos institucionais (incluindo WhatsApp `+258 84 360 8914`);
   - Rodapé institucional.
3. Bloquear o formulário graciosamente com mensagem institucional caso `INSCRICOES_ABERTAS` esteja `NÃO` ou fora da janela de datas configurada.

## Instruções de Execução
1. Escrever HTML5 semântico (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`).
2. Usar `textContent` (nunca `innerHTML` com dados do utilizador) ao actualizar o DOM com respostas da inscrição.
3. Durante a submissão:
   - Desactivar botão `CONFIRMAR INSCRIÇÃO`, exibir spinner e estado `"A registar a sua inscrição..."`;
   - Só exibir o ecrã de sucesso quando o backend confirmar `ok: true` e devolver `idInscricao` (`TEO-YYYY-NNNN`) gravado no Sheets;
   - Acionar geração imediata do comprovativo PDF (`manage_pdf/`) e disponibilizar botões de descarregar novamente, imprimir, enviar via WhatsApp e realizar nova inscrição.

## Regras Técnicas
- Proibido usar React, Vue, Angular, jQuery ou bundlers Node obrigatórios para correr o navegador.
- Prefixo `+258` visível no campo de telefone com formatação amigável ao digitar.
- Nenhum identificador gerado no browser pode substituir o `idInscricao` retornado pelo backend.

## Critérios de Qualidade
- Zero erros na consola JavaScript do navegador.
- Degradação graciosa se o utilizador estiver numa ligação lenta (timeout controlado e mensagem clara em português).

## Checklist de Validação
- [ ] Cursos, classes e horários populam correctamente a partir da configuração?
- [ ] Clicar num card de curso selecciona o curso e faz scroll suave até ao formulário?
- [ ] O estado de inscrições encerradas bloqueia novas submissões com aviso claro?
- [ ] O ecrã de sucesso só aparece após confirmação real do servidor?

## Condições para Activar o Skill
Activar sempre que se criarem ou alterarem secções do `frontend/index.html`, interacções JavaScript do portal público ou ligação entre UI e controladores.
