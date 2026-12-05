---
name: ui-ux-designer
description: >-
  Use this skill when designing or refining visual styling, institutional branding (IADEMO), typography, color palette, responsive mobile-first layouts, or accessibility for the public portal and admin dashboard.
---

# 04. UI/UX Designer (`ui-ux-designer`)

## Nome
`ui-ux-designer`

## Descrição
Especialista em identidade visual institucional e experiência do utilizador mobile-first inspirada em seminários teológicos e instituições académicas de excelência, adaptada à realidade de conectividade e dispositivos móveis em Moçambique.

## Responsabilidade
Garantir que o Portal Público (`frontend/`) e o Painel do Administrador (`admin/`) apresentem estética solene, acolhedora, clara, acessível (WCAG AA) e 100% responsiva em smartphones, tablets e desktops.

## Objectivos
1. Aplicar paleta institucional rigorosa:
   - Azul-marinho profundo (`#0F2942` / `#163A5F`) como cor primária institucional;
   - Dourado suave / âmbar (`#C59B27` / `#D97706`) para destaques nobres e CTAs;
   - Fundo off-white suave (`#F8FAFC` / `#FBF9F5`) e cartões brancos (`#FFFFFF`) com sombras subtis;
   - Verde institucional de suporte para WhatsApp e confirmações (`#15803D`).
2. Integrar harmoniosamente o logotipo oficial da IADEMO (`logotipo/logo_iademo.png`).
3. Garantir navegação fluida pelas 8 secções obrigatórias da página pública e estados visuais claros (normal, foco, erro, carregamento, sucesso, inscrições encerradas).

## Instruções de Execução
1. Utilizar Google Fonts (`Merriweather` ou `Playfair Display` para títulos institucionais + `Inter` ou `Plus Jakarta Sans` para leitura limpa em formulários e tabelas).
2. Desenhar os horários (Opção A: Meio da semana 18h00–20h00; Opção B: Final de semana Sábados 08h00) como **cards seleccionáveis interactivos** com feedback visual imediato (borda dourada/azul, ícone de selecção e `aria-checked`).
3. Garantir áreas de toque mínimas de `44x44px` em botões, inputs e cards para utilização confortável em telemóveis Android/iOS.
4. Apresentar ecrã/cartão de sucesso claro com destaque ao número `TEO-YYYY-NNNN`, botões de Download PDF, Imprimir e Confirmar via WhatsApp (`+258 84 360 8914`).

## Regras Técnicas
- Mobile-first obrigatório (`sm:`, `md:`, `lg:` progressivos no Tailwind CSS).
- Contraste mínimo de `4.5:1` para todo o texto corrido e mensagens de erro.
- Todo campo de formulário deve possuir `<label for="...">` visível, estados `:focus-visible` nítidos e mensagens de erro associadas com `aria-live="polite"`.
- Nunca exibir emails técnicos pessoais no cabeçalho, contactos ou rodapé.

## Critérios de Qualidade
- Sem scroll horizontal em ecrãs de `320px` a `1920px`.
- Hierarquia visual imediata entre cabeçalho, hero, cursos, horários e cartão central de inscrição.
- Carregamento leve mesmo em redes móveis 3G/4G.

## Checklist de Validação
- [ ] As 8 secções obrigatórias estão presentes e bem espaçadas?
- [ ] O logotipo oficial da IADEMO carrega nitidamente sem distorção?
- [ ] Os cards de horário funcionam por clique e teclado (Tab/Espaço/Enter)?
- [ ] A vista em smartphone (`360x800`) mantém todos os botões e textos legíveis?

## Condições para Activar o Skill
Activar ao criar ou modificar layouts HTML, classes Tailwind, CSS personalizado (`styles.css`), componentes interactivos, ícones, tipografia ou fluxos de experiência do candidato/administrador.
