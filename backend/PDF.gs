/**
 * PDF.gs — Geração Oficial e Arquivo Privado do Comprovativo PDF no Google Drive
 *
 * Regra Crítica de Privacidade:
 * - O ficheiro no Google Drive permanece estritamente PRIVADO (sem links públicos).
 * - Nunca inclui o email pessoal técnico do administrador no documento.
 */

function generateAndArchiveReceiptPdf_(regRecord, settings) {
  var cfg = settings || getSettingsMap_();
  var html = buildReceiptHtmlServer_(regRecord, cfg);
  var filename = 'Comprovativo_' + String(regRecord.idInscricao).replace(/[^A-Za-z0-9_\-]/g, '_') + '.pdf';

  var htmlOutput = HtmlService.createHtmlOutput(html).setTitle(filename);
  var pdfBlob = htmlOutput.getAs(MimeType.PDF).setName(filename);

  var folder = getOrCreatePrivateDriveFolder_();
  var driveFile = folder.createFile(pdfBlob);
  driveFile.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);

  return {
    pdfBlob: pdfBlob,
    pdfId: driveFile.getId(),
    pdfLinkPrivado: driveFile.getUrl()
  };
}

function buildReceiptHtmlServer_(r, cfg) {
  var sigla = escapeHtml_(cfg.SIGLA_IGREJA || APP_CONSTANTS.DEFAULTS.SIGLA_IGREJA);
  var nomeIgreja = escapeHtml_(cfg.NOME_IGREJA || APP_CONSTANTS.DEFAULTS.NOME_IGREJA);
  var nomeDept = escapeHtml_(cfg.NOME_DEPARTAMENTO || APP_CONSTANTS.DEFAULTS.NOME_DEPARTAMENTO);
  var waDisplay = escapeHtml_(formatMozPhoneDisplay_(cfg.WHATSAPP_SECRETARIA || APP_CONSTANTS.DEFAULTS.WHATSAPP_SECRETARIA));
  var logoUri = typeof IADEMO_LOGO_DATA_URI !== 'undefined' ? IADEMO_LOGO_DATA_URI : '';

  var telDisplay = r.telefone ? escapeHtml_(formatMozPhoneDisplay_(r.telefone)) : 'Não informado';
  var emailDisplay = r.email ? escapeHtml_(r.email) : 'Não informado';

  return '<!DOCTYPE html><html lang="pt"><head><meta charset="UTF-8"><style>' +
    '@page { size: A4 portrait; margin: 14mm; }' +
    'body { font-family: Arial, Helvetica, sans-serif; color: #1e293b; font-size: 12px; line-height: 1.5; margin: 0; }' +
    '.frame { border: 1px solid #cbd5e1; }' +
    '.header { background-color: #0f2942; color: #ffffff; padding: 18px 22px; border-bottom: 4px solid #c59b27; }' +
    '.logo-box { width: 68px; background: #ffffff; border-radius: 6px; padding: 6px; text-align: center; }' +
    '.logo-box img { max-width: 56px; max-height: 64px; }' +
    '.content { padding: 20px 24px; }' +
    '.meta-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 12px 16px; margin-bottom: 16px; }' +
    '.badge { display: inline-block; background: #dcfce7; color: #15803d; border: 1px solid #86efac; padding: 4px 10px; border-radius: 4px; font-weight: bold; font-size: 10px; }' +
    '.sec { font-size: 12px; font-weight: bold; color: #0f2942; border-bottom: 2px solid #c59b27; padding-bottom: 4px; margin: 16px 0 10px 0; }' +
    'table.data { width: 100%; border-collapse: collapse; }' +
    'table.data td { padding: 7px 10px; border-bottom: 1px solid #f1f5f9; }' +
    '.lbl { width: 35%; font-weight: bold; color: #475569; }' +
    '.course-box { background: #fefce8; border: 1px solid #fde047; border-radius: 6px; padding: 12px 16px; }' +
    '.notice { margin-top: 18px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 6px; padding: 12px 16px; }' +
    '.footer { margin-top: 28px; border-top: 1px solid #e2e8f0; padding-top: 10px; text-align: center; font-size: 10px; color: #64748b; }' +
    '</style></head><body><div class="frame">' +
    '<div class="header"><table style="width:100%;border-collapse:collapse;"><tr>' +
    '<td style="width:82px;vertical-align:middle;"><div class="logo-box">' +
    (logoUri ? '<img src="' + logoUri + '" alt="IADEMO">' : '<strong>' + sigla + '</strong>') +
    '</div></td>' +
    '<td style="padding-left:14px;vertical-align:middle;">' +
    '<div style="font-size:15px;font-weight:bold;">' + nomeIgreja + '</div>' +
    '<div style="font-size:12px;color:#e2e8f0;margin-top:3px;">' + nomeDept + '</div>' +
    '<div style="font-size:14px;font-weight:bold;color:#fde047;margin-top:5px;">COMPROVATIVO DE INSCRIÇÃO</div>' +
    '</td></tr></table></div>' +
    '<div class="content">' +
    '<div class="meta-box"><table style="width:100%;border-collapse:collapse;"><tr>' +
    '<td><div style="font-size:10px;color:#64748b;">NÚMERO DE INSCRIÇÃO</div><div style="font-size:18px;font-weight:bold;color:#0f2942;">' + escapeHtml_(r.idInscricao) + '</div></td>' +
    '<td><div style="font-size:10px;color:#64748b;">DATA E HORA</div><div><strong>' + escapeHtml_(r.dataInscricao) + '</strong></div></td>' +
    '<td style="text-align:right;"><span class="badge">' + escapeHtml_(r.estadoInscricao || 'INSCRIÇÃO REGISTADA') + '</span></td>' +
    '</tr></table></div>' +
    '<div class="sec">1. DADOS PESSOAIS DO CANDIDATO</div>' +
    '<table class="data">' +
    '<tr><td class="lbl">Nome Completo:</td><td>' + escapeHtml_(r.nomeCompleto) + '</td></tr>' +
    '<tr><td class="lbl">Sexo:</td><td>' + escapeHtml_(r.sexo) + '</td></tr>' +
    '<tr><td class="lbl">Idade:</td><td>' + escapeHtml_(r.idade) + ' anos</td></tr>' +
    '<tr><td class="lbl">Classe / Nível:</td><td>' + escapeHtml_(r.classe) + '</td></tr>' +
    '<tr><td class="lbl">Telefone:</td><td>' + telDisplay + '</td></tr>' +
    '<tr><td class="lbl">Email:</td><td>' + emailDisplay + '</td></tr>' +
    '</table>' +
    '<div class="sec">2. DADOS DA FORMAÇÃO TEOLÓGICA</div>' +
    '<div class="course-box">' +
    '<div><strong>Curso Pretendido:</strong> ' + escapeHtml_(r.curso) + '</div>' +
    '<div style="margin-top:6px;"><strong>Horário Escolhido:</strong> ' + escapeHtml_(r.horario) + '</div>' +
    '</div>' +
    '<div class="notice"><strong>INFORMAÇÃO IMPORTANTE</strong><p style="margin:6px 0 0 0;">' +
    '• A sua inscrição foi registada com sucesso.<br>' +
    '• Aguarde informações adicionais da secretaria sobre o início das aulas.<br>' +
    '• Apresente este comprovativo na secretaria da Igreja sempre que solicitado.' +
    '</p></div>' +
    '<table style="width:100%;margin-top:42px;border-collapse:collapse;text-align:center;font-size:10px;color:#64748b;"><tr>' +
    '<td style="width:50%;"><div style="border-top:1px solid #94a3b8;width:78%;margin:0 auto 6px auto;"></div>Assinatura do(a) Candidato(a)</td>' +
    '<td style="width:50%;"><div style="border-top:1px solid #94a3b8;width:78%;margin:0 auto 6px auto;"></div>Carimbo / Visto da Secretaria IADEMO</td>' +
    '</tr></table>' +
    '<div class="footer">' + sigla + ' • ' + nomeDept + ' • Secretaria WhatsApp: ' + waDisplay + '<br>Código Oficial: ' + escapeHtml_(r.idInscricao) + '</div>' +
    '</div></div></body></html>';
}
