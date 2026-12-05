---
name: email-notification
description: >-
  Use this skill when implementing or configuring HTML confirmation emails, PDF attachments, Gmail alias handling, privacy separation for lazarjeremias@gmail.com, or email retry actions in Google Apps Script.
---

# 10. Email Notification (`email-notification`)

## Nome
`email-notification`

## Descrição
Gere o envio automático e reenvio manual de confirmações de inscrição por email com comprovativo PDF em anexo (`backend/Email.gs`), respeitando as regras de identidade institucional da IADEMO e as limitações reais do Gmail/Google Apps Script.

## Responsabilidade
Enviar emails HTML institucionais quando o candidato fornecer endereço electrónico válido, registar o resultado em `ESTADO_EMAIL` na folha `INSCRICOES`, preservar a inscrição em caso de falha de envio e proteger ao máximo a separação entre conta técnica (`lazarjeremias@gmail.com`) e identidade institucional.

## Objectivos
1. Enviar email HTML elegante com:
   - **Remetente (Display Name):** `IADEMO | Formação Teológica`
   - **Assunto:** `Confirmação de Inscrição — Formação Teológica`
   - **Corpo:** Saudação institucional, `Número de inscrição`, `Curso`, `Horário`, indicação do PDF em anexo, contacto WhatsApp da secretaria (`+258 84 360 8914`) e assinatura `Departamento de Formação Teológica — IADEMO`.
   - **Anexo:** `Comprovativo_TEO-YYYY-NNNN.pdf`.
2. Suportar nativamente **Alias Institucional (`SEND_AS_ALIAS`)**:
   - Se um alias verificado (ex.: `formacao.iademo@gmail.com` ou `inscricoes@iademo.org`) estiver configurado em `Gmail -> Definições -> Contas -> Enviar correio como` e definido em `CONFIGURACOES` / `Config.gs`, `Email.gs` verifica `GmailApp.getAliases()` e envia usando `from: alias`, ocultando totalmente `lazarjeremias@gmail.com` até nos cabeçalhos `From` visíveis ao destinatário!
   - Caso nenhum alias esteja configurado e `EMAIL_CONFIRMACAO_ACTIVO` esteja `SIM`, utiliza `MailApp.sendEmail` / `GmailApp.sendEmail` com `name: "IADEMO | Formação Teológica"`. (Documentar sempre com transparência técnica que, sem alias verificado, o protocolo SMTP do Gmail inclui o endereço autenticado no cabeçalho técnico do cliente de email).
   - Se `EMAIL_CONFIRMACAO_ACTIVO` estiver `PAUSADO` (ex.: enquanto o administrador configura o alias), marca `ESTADO_EMAIL` como `PENDENTE_ALIAS` para envio posterior com 1 clique no Painel Admin!

## Instruções de Execução
1. Verificar primeiro se o candidato preencheu `email`; caso contrário, gravar `ESTADO_EMAIL = "NAO_APLICAVEL"`.
2. Verificar quota restante com `MailApp.getRemainingDailyQuota()`; se `<= 0`, gravar `ESTADO_EMAIL = "QUOTA_EXCEDIDA"` e registar alerta em `LOGS` sem abortar a inscrição.
3. Envolver o envio em `try/catch` isolado: em caso de sucesso, gravar `ENVIADO`; em caso de erro, gravar `ERRO_ENVIO` + registo em `LOGS`, mantendo a inscrição intacta.

## Regras Técnicas
- Nunca colocar um endereço `from` não verificado em `GmailApp.sendEmail` sem confirmar antes que consta em `GmailApp.getAliases()`, pois o Apps Script lançaria excepção.
- Nunca exibir `lazarjeremias@gmail.com` no corpo HTML ou texto do email.
- Permitir reenvio individual a partir do Painel do Administrador (`resendConfirmationEmail`).

## Critérios de Qualidade
- Layout HTML compatível com clientes Gmail, Outlook e Apple Mail em telemóvel.
- Registo exacto em `ESTADO_EMAIL` (`ENVIADO`, `NAO_APLICAVEL`, `PENDENTE_ALIAS`, `QUOTA_EXCEDIDA`, `ERRO_ENVIO`).

## Checklist de Validação
- [ ] O assunto e o corpo seguem fielmente o texto institucional aprovado?
- [ ] O PDF `Comprovativo_TEO-YYYY-NNNN.pdf` vai anexado ao email?
- [ ] Se o envio falhar, a inscrição permanece gravada e o utilizador recebe o seu comprovativo no ecrã?
- [ ] A verificação de `GmailApp.getAliases()` está implementada com fallback seguro?

## Condições para Activar o Skill
Activar ao editar `backend/Email.gs`, templates de email HTML, lógica de reenvio no Admin ou documentação de configuração de contas e aliases Gmail.
