/**
 * WhatsApp.gs — Integração WhatsApp Secretaria (+258 84 360 8914) e Adaptador Cloud API Opcional
 *
 * Funcionamento padrão (100% gratuito e imediato):
 * - Gera links oficiais wa.me para confirmação candidato -> secretaria e secretaria -> candidato.
 *
 * Extensão opcional futura (desactivada por padrão para não exigir custos nem tokens):
 * - Se a IADEMO configurar Meta WhatsApp Cloud API (WHATSAPP_CLOUD_TOKEN e WHATSAPP_PHONE_ID
 *   nas ScriptProperties), envia também notificação automática de template.
 */

function buildSecretariatWhatsappUrlServer_(regRecord, settings) {
  var cfg = settings || getSettingsMap_();
  var rawPhone = cfg.WHATSAPP_SECRETARIA || APP_CONSTANTS.DEFAULTS.WHATSAPP_SECRETARIA;
  var cleanDigits = String(rawPhone).replace(/\D/g, '');
  var sigla = cfg.SIGLA_IGREJA || 'IADEMO';

  var text = [
    '*CONFIRMAÇÃO DE INSCRIÇÃO — ' + sigla + '*',
    'N.º: ' + regRecord.idInscricao,
    'Nome: ' + regRecord.nomeCompleto,
    'Curso: ' + regRecord.curso,
    'Horário: ' + regRecord.horario,
    'Estado: ' + (regRecord.estadoInscricao || 'INSCRIÇÃO REGISTADA')
  ].join('\n');

  return 'https://wa.me/' + cleanDigits + '?text=' + encodeURIComponent(text);
}

function tryOptionalWhatsappCloudNotification_(regRecord) {
  var enabled = getScriptProp_('WHATSAPP_CLOUD_API_ENABLED') === 'true';
  var token = getScriptProp_('WHATSAPP_CLOUD_TOKEN');
  var phoneNumberId = getScriptProp_('WHATSAPP_PHONE_ID');

  if (!enabled || !token || !phoneNumberId || !regRecord.telefone) {
    return { attempted: false, status: 'MODO_LINK_NATIVO' };
  }

  try {
    var recipientDigits = String(regRecord.telefone).replace(/\D/g, '');
    var url = 'https://graph.facebook.com/v20.0/' + encodeURIComponent(phoneNumberId) + '/messages';
    var body = {
      messaging_product: 'whatsapp',
      to: recipientDigits,
      type: 'template',
      template: {
        name: getScriptProp_('WHATSAPP_TEMPLATE_NAME') || 'confirmacao_inscricao_iademo',
        language: { code: 'pt_BR' },
        components: [
          {
            type: 'body',
            parameters: [
              { type: 'text', text: regRecord.nomeCompleto },
              { type: 'text', text: regRecord.idInscricao },
              { type: 'text', text: regRecord.curso },
              { type: 'text', text: regRecord.horario }
            ]
          }
        ]
      }
    };

    var resp = UrlFetchApp.fetch(url, {
      method: 'post',
      contentType: 'application/json',
      headers: { Authorization: 'Bearer ' + token },
      payload: JSON.stringify(body),
      muteHttpExceptions: true
    });

    var code = resp.getResponseCode();
    return {
      attempted: true,
      status: (code >= 200 && code < 300) ? 'ENVIADO_API' : 'ERRO_API_' + code
    };
  } catch (err) {
    logOperation_('WHATSAPP_API', regRecord.idInscricao, 'AVISO', String(err));
    return { attempted: true, status: 'FALHA_API' };
  }
}
