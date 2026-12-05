/**
 * Email.gs — Envio Automático e Reenvio de Confirmações por Email com PDF Anexo
 *
 * GESTÃO DE IDENTIDADE E PRIVACIDADE:
 * 1. O corpo do email NUNCA contém o email pessoal do administrador.
 * 2. Se um alias institucional (SEND_AS_ALIAS) estiver configurado e verificado em
 *    GmailApp.getAliases(), o envio é feito com `from: alias`, ocultando totalmente
 *    a conta técnica até nos cabeçalhos visíveis do cliente de email.
 * 3. Se EMAIL_CONFIRMACAO_ACTIVO for 'PAUSADO' ou 'SOMENTE_COM_ALIAS' (sem alias activo),
 *    a inscrição é guardada com estado 'PENDENTE_ALIAS' sem expor a conta pessoal.
 */

function sendRegistrationConfirmationEmail_(regRecord, pdfBlob, settings, forceSend) {
  if (!regRecord || !regRecord.email) {
    return { sent: false, status: 'NAO_APLICAVEL', detail: 'Candidato sem email' };
  }

  var cfg = settings || getSettingsMap_();
  var mode = String(cfg.EMAIL_CONFIRMACAO_ACTIVO || 'SIM').toUpperCase();

  if (!forceSend && mode === 'PAUSADO') {
    return { sent: false, status: 'PAUSADO', detail: 'Envio automático pausado nas configurações' };
  }

  var senderName = cfg.NOME_REMETENTE_EMAIL || APP_CONSTANTS.DEFAULTS.NOME_REMETENTE_EMAIL;
  var desiredAlias = String(cfg.SEND_AS_ALIAS || '').trim().toLowerCase();
  var verifiedAlias = findVerifiedGmailAlias_(desiredAlias);

  if (!forceSend && mode === 'SOMENTE_COM_ALIAS' && !verifiedAlias) {
    return {
      sent: false,
      status: 'PENDENTE_ALIAS',
      detail: 'Aguardando configuração de alias institucional Send-As no Gmail'
    };
  }

  try {
    var quota = MailApp.getRemainingDailyQuota();
    if (quota <= 0) {
      logOperation_('EMAIL_QUOTA', regRecord.idInscricao, 'AVISO', 'Quota diária de Gmail atingida');
      return { sent: false, status: 'QUOTA_EXCEDIDA', detail: 'Quota diária esgotada' };
    }

    var subject = 'Confirmação de Inscrição — Formação Teológica';
    var htmlBody = buildConfirmationEmailHtml_(regRecord, cfg);
    var plainBody = buildConfirmationEmailPlain_(regRecord, cfg);
    var attachments = pdfBlob ? [pdfBlob] : [];

    if (verifiedAlias) {
      var aliasOpts = {
        name: senderName,
        from: verifiedAlias,
        htmlBody: htmlBody,
        attachments: attachments
      };
      if (cfg.EMAIL_INSTITUCIONAL_PUBLICO) {
        aliasOpts.replyTo = cfg.EMAIL_INSTITUCIONAL_PUBLICO;
      }
      GmailApp.sendEmail(regRecord.email, subject, plainBody, aliasOpts);
    } else {
      var mailOpts = {
        to: regRecord.email,
        name: senderName,
        subject: subject,
        body: plainBody,
        htmlBody: htmlBody,
        noReply: true,
        attachments: attachments
      };
      if (cfg.EMAIL_INSTITUCIONAL_PUBLICO) {
        mailOpts.replyTo = cfg.EMAIL_INSTITUCIONAL_PUBLICO;
      }
      MailApp.sendEmail(mailOpts);
    }

    logOperation_('ENVIO_EMAIL', regRecord.idInscricao, 'SUCESSO', verifiedAlias ? 'Enviado via alias ' + verifiedAlias : 'Enviado com sucesso');
    return { sent: true, status: 'ENVIADO', detail: 'Enviado com sucesso' };
  } catch (err) {
    logOperation_('ENVIO_EMAIL', regRecord.idInscricao, 'ERRO', String(err));
    return { sent: false, status: 'ERRO_ENVIO', detail: String(err) };
  }
}

function findVerifiedGmailAlias_(desiredAlias) {
  if (!desiredAlias) return '';
  try {
    var aliases = GmailApp.getAliases() || [];
    for (var i = 0; i < aliases.length; i++) {
      if (String(aliases[i] || '').trim().toLowerCase() === desiredAlias) {
        return aliases[i];
      }
    }
  } catch (e) {
    Logger.log('GmailApp.getAliases indisponível: ' + e);
  }
  return '';
}

function listAvailableGmailAliases_() {
  try {
    return GmailApp.getAliases() || [];
  } catch (e) {
    return [];
  }
}

function buildConfirmationEmailPlain_(r, cfg) {
  var nomeIgreja = cfg.NOME_IGREJA || APP_CONSTANTS.DEFAULTS.NOME_IGREJA;
  var waDisplay = formatMozPhoneDisplay_(cfg.WHATSAPP_SECRETARIA || APP_CONSTANTS.DEFAULTS.WHATSAPP_SECRETARIA);

  return [
    'Prezado(a) ' + r.nomeCompleto + ',',
    '',
    'A sua inscrição nos Cursos de Formação em Teologia da ' + nomeIgreja + ' foi registada com sucesso.',
    '',
    'Número de inscrição: ' + r.idInscricao,
    'Curso: ' + r.curso,
    'Horário: ' + r.horario,
    'Estado: ' + (r.estadoInscricao || 'INSCRIÇÃO REGISTADA'),
    '',
    'Em anexo, encontra-se o comprovativo oficial da sua inscrição em formato PDF.',
    '',
    'Agradecemos o seu interesse na formação e desejamos-lhe uma excelente jornada de aprendizagem.',
    '',
    'Para qualquer esclarecimento, contacte a Secretaria pelo WhatsApp: ' + waDisplay,
    '',
    'Com os melhores cumprimentos,',
    'Departamento de Formação Teológica — ' + (cfg.SIGLA_IGREJA || 'IADEMO')
  ].join('\n');
}

function buildConfirmationEmailHtml_(r, cfg) {
  var nomeIgreja = escapeHtml_(cfg.NOME_IGREJA || APP_CONSTANTS.DEFAULTS.NOME_IGREJA);
  var sigla = escapeHtml_(cfg.SIGLA_IGREJA || APP_CONSTANTS.DEFAULTS.SIGLA_IGREJA);
  var waDisplay = escapeHtml_(formatMozPhoneDisplay_(cfg.WHATSAPP_SECRETARIA || APP_CONSTANTS.DEFAULTS.WHATSAPP_SECRETARIA));

  return '<div style="font-family:Arial,Helvetica,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;color:#1e293b;">' +
    '<div style="background:#0f2942;color:#ffffff;padding:22px 24px;border-bottom:4px solid #c59b27;">' +
    '<div style="font-size:12px;color:#fde047;font-weight:bold;text-transform:uppercase;">' + sigla + ' • Formação Teológica</div>' +
    '<h2 style="margin:6px 0 0 0;font-size:20px;">Confirmação de Inscrição</h2>' +
    '</div>' +
    '<div style="padding:24px;line-height:1.6;font-size:14px;">' +
    '<p>Prezado(a) <strong>' + escapeHtml_(r.nomeCompleto) + '</strong>,</p>' +
    '<p>A sua inscrição nos Cursos de Formação em Teologia da <strong>' + nomeIgreja + '</strong> foi registada com sucesso.</p>' +
    '<div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:16px;margin:18px 0;">' +
    '<p style="margin:4px 0;"><strong>Número de inscrição:</strong> <span style="color:#0f2942;font-size:16px;font-weight:bold;">' + escapeHtml_(r.idInscricao) + '</span></p>' +
    '<p style="margin:4px 0;"><strong>Curso:</strong> ' + escapeHtml_(r.curso) + '</p>' +
    '<p style="margin:4px 0;"><strong>Horário:</strong> ' + escapeHtml_(r.horario) + '</p>' +
    '<p style="margin:4px 0;"><strong>Estado:</strong> <span style="color:#15803d;font-weight:bold;">' + escapeHtml_(r.estadoInscricao || 'INSCRIÇÃO REGISTADA') + '</span></p>' +
    '</div>' +
    '<p>Em anexo, encontra-se o <strong>comprovativo da sua inscrição</strong> em formato PDF.</p>' +
    '<p>Agradecemos o seu interesse na formação e desejamos-lhe uma excelente jornada de aprendizagem.</p>' +
    '<p style="margin-top:22px;">Com os melhores cumprimentos,<br><strong>Departamento de Formação Teológica</strong><br>' + nomeIgreja + '</p>' +
    '</div>' +
    '<div style="background:#f1f5f9;padding:14px 24px;font-size:12px;color:#64748b;text-align:center;">' +
    'Secretaria de Formação Teológica • WhatsApp: ' + waDisplay +
    '</div></div>';
}
