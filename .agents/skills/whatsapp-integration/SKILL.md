---
name: whatsapp-integration
description: >-
  Use this skill when implementing or updating WhatsApp features (+258843608914), click-to-chat links on the public portal and success screen, 1-click candidate messaging in the Admin Dashboard, or optional Cloud API adapters.
---

# 11. WhatsApp Integration (`whatsapp-integration`)

## Nome
`whatsapp-integration`

## Descrição
Gere o módulo de comunicação via WhatsApp (`utils/whatsapp.js`, `controls/notification.controller.js` e `backend/WhatsApp.gs`) centrado no número oficial da secretaria `+258 84 360 8914` (`258843608914`) e nos números moçambicanos normalizados dos candidatos (`+2588XXXXXXXX`).

## Responsabilidade
Oferecer integração WhatsApp imediata, gratuita, sem dependências pagas nem bloqueios, cobrindo atendimento ao candidato, confirmação pós-inscrição para a secretaria e contacto directo 1-clique da secretaria para os candidatos a partir do Painel do Administrador.

## Objectivos
1. **Portal Público (`frontend/`):**
   - Botão institucional de contacto com a Secretaria via WhatsApp (`+258 84 360 8914`) com mensagem pré-preenchida de pedido de esclarecimento sobre os cursos de Formação Teológica.
2. **Ecrã de Sucesso Pós-Inscrição:**
   - Botão **"Enviar Confirmação para o WhatsApp da Secretaria"** que gera link `https://wa.me/258843608914?text=...` contendo os dados oficiais registados (`ID_INSCRICAO`, Nome, Curso, Horário, Estado `INSCRIÇÃO REGISTADA`), facilitando o atendimento imediato mesmo para candidatos sem email!
3. **Painel do Administrador (`admin/`):**
   - Botão **WhatsApp 1-Clique** em cada linha de candidato com telefone válido, oferecendo templates rápidos:
     - *Confirmação de Recepção da Inscrição*;
     - *Notificação de Admissão / Turma Confirmada*;
     - *Aviso sobre Início das Aulas*;
     - *Pedido de Regularização de Dados*.
4. **Adaptador Backend Opcional (`backend/WhatsApp.gs`):**
   - Módulo preparado (`WHATSAPP_CLOUD_API_ENABLED = false` por defeito) para futura ligação opcional à API Oficial Meta WhatsApp Cloud sem introduzir custos nem quebrar o funcionamento actual.

## Instruções de Execução
1. Normalizar sempre números para formato internacional apenas dígitos no URL `wa.me/` (ex.: `+258 84 360 8914` -> `258843608914`) usando `encodeURIComponent(mensagem)`.
2. Obter o número oficial da secretaria dinamicamente da configuração (`WHATSAPP_SECRETARIA`, default `+258843608914`).
3. Nunca incluir dados sensíveis internos nem emails pessoais nas mensagens geradas.

## Regras Técnicas
- Zero uso de APIs não-oficiais ou pagas sem autorização expressa.
- Links `https://wa.me/...` devem abrir em nova aba (`target="_blank" rel="noopener noreferrer"`).

## Critérios de Qualidade
- Formatação limpa com negritos nativos do WhatsApp (`*texto*`) e quebras de linha correctamente codificadas (`%0A`).
- Funciona tanto em smartphones (abre app WhatsApp directamente) quanto em computadores (abre WhatsApp Web / Desktop).

## Checklist de Validação
- [ ] O número `+258843608914` abre `https://wa.me/258843608914` sem caracteres `+` ou espaços no path?
- [ ] A mensagem pós-inscrição contém o `ID_INSCRICAO` oficial retornado pelo backend?
- [ ] No Painel Admin, o botão WhatsApp fica desactivado quando o candidato se inscreveu apenas com email (sem telefone)?

## Condições para Activar o Skill
Activar sempre que se alterar `utils/whatsapp.js`, `backend/WhatsApp.gs`, botões de contacto WhatsApp ou templates de mensagens no Admin.
