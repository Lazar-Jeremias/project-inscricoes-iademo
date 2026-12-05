/**
 * Code.gs — Ponto de Entrada do Google Apps Script Web App
 *
 * Suporta:
 * 1. Alojamento directo no Google Apps Script:
 *    - URL base (/exec) -> Portal Público (Index.html)
 *    - URL ?page=admin  -> Painel do Administrador (Admin.html)
 *    - Chamadas nativas google.script.run (apiGetPublicConfig, apiSubmitRegistration, apiAdminAction)
 * 2. Alojamento externo (GitHub Pages / Netlify):
 *    - GET  ?action=config -> JSON de configuração pública
 *    - POST JSON (Content-Type: text/plain;charset=utf-8) -> Resposta JSON real confirmada
 */

function doGet(e) {
  var params = (e && e.parameter) || {};

  if (params.action === 'config') {
    return jsonResponse_({
      ok: true,
      code: 'OK',
      data: buildPublicConfigObject_()
    });
  }

  if (params.page === 'admin') {
    return HtmlService.createHtmlOutputFromFile('AdminView')
      .setTitle('Painel do Administrador — Formação Teológica IADEMO')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT)
      .addMetaTag('viewport', 'width=device-width, initial-scale=1.0');
  }

  return HtmlService.createHtmlOutputFromFile('IndexView')
    .setTitle('Formação Teológica — IADEMO | Inscrições Online')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1.0');
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse_({
        ok: false,
        code: 'EMPTY_BODY',
        message: 'Pedido inválido (corpo vazio).'
      });
    }

    var body = JSON.parse(e.postData.contents);
    var action = String(body.action || '');
    var payload = body.payload || {};

    switch (action) {
      case 'getPublicConfig':
        return jsonResponse_(apiGetPublicConfig());

      case 'submitRegistration':
        return jsonResponse_(apiSubmitRegistration(payload));

      case 'adminAction':
        return jsonResponse_(apiAdminAction(payload));

      default:
        return jsonResponse_({
          ok: false,
          code: 'UNKNOWN_ACTION',
          message: 'Operação não reconhecida.'
        });
    }
  } catch (err) {
    logOperation_('DOPOST_EXCEPTION', 'HTTP', 'ERRO', String(err));
    return jsonResponse_({
      ok: false,
      code: 'SERVER_ERROR',
      message: 'Não foi possível processar o pedido no momento.'
    });
  }
}

/**
 * Funções expostas a google.script.run (NUNCA expor funções que leiam dados pessoais sem auth!)
 */
function apiGetPublicConfig() {
  return {
    ok: true,
    code: 'OK',
    data: buildPublicConfigObject_()
  };
}

function apiSubmitRegistration(payload) {
  return processRegistrationSubmission_(payload);
}

function apiAdminAction(req) {
  return handleAdminRequest_(req);
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
