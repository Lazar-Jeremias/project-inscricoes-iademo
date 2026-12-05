/**
 * Admin.gs — Endpoints Protegidos da Página do Administrador
 * Todas as operações (excepto login/logout) exigem verifyAdminSession_ válido.
 */

function handleAdminRequest_(req) {
  var r = req || {};
  var subAction = String(r.subAction || '');
  var data = r.data || {};
  var sessionToken = String(r.sessionToken || '');

  if (subAction === 'login') {
    var authRes = authenticateAdminPin_(data.pin);
    if (!authRes.ok) return authRes;
    var dash = buildAdminDashboardPayload_(authRes.operatorLabel, authRes.sessionToken);
    return {
      ok: true,
      code: 'AUTHENTICATED',
      message: 'Bem-vindo ao Painel Administrativo.',
      data: dash
    };
  }

  if (subAction === 'logout') {
    revokeAdminSession_(sessionToken);
    return { ok: true, code: 'LOGGED_OUT', message: 'Sessão encerrada.' };
  }

  var session = verifyAdminSession_(sessionToken);
  if (!session.authorized) {
    return {
      ok: false,
      code: 'UNAUTHORIZED',
      message: 'Sessão não autenticada ou expirada. Introduza o PIN de administração.'
    };
  }

  switch (subAction) {
    case 'getDashboardData':
      return {
        ok: true,
        code: 'OK',
        data: buildAdminDashboardPayload_(session.operatorLabel, session.sessionToken || sessionToken)
      };

    case 'updateStatus':
      return adminUpdateCandidateStatus_(data, session.operatorLabel);

    case 'resendEmail':
      return adminResendCandidateEmail_(data.idInscricao, session.operatorLabel);

    case 'regeneratePdf':
      return adminRegenerateCandidatePdf_(data.idInscricao, session.operatorLabel);

    case 'updateConfig':
      saveSettingsMap_(data.settings || {}, session.operatorLabel);
      return {
        ok: true,
        code: 'CONFIG_UPDATED',
        message: 'Configurações actualizadas com sucesso.'
      };

    default:
      return {
        ok: false,
        code: 'UNKNOWN_ADMIN_ACTION',
        message: 'Operação administrativa desconhecida.'
      };
  }
}

function buildAdminDashboardPayload_(operatorLabel, sessionToken) {
  var ss = getOrCreateSpreadsheet_();
  var inscSheet = ensureSheetWithHeaders_(ss, APP_CONSTANTS.SHEETS.INSCRICOES, INSCRICOES_HEADERS_);
  var logSheet = ensureSheetWithHeaders_(ss, APP_CONSTANTS.SHEETS.LOGS, LOGS_HEADERS_);

  var registrations = [];
  var lastRow = inscSheet.getLastRow();
  if (lastRow > 1) {
    var rows = inscSheet.getRange(2, 1, lastRow - 1, 15).getValues();
    for (var i = rows.length - 1; i >= 0; i--) {
      var row = rows[i];
      if (!row[0]) continue;
      registrations.push({
        idInscricao: String(row[0] || ''),
        dataInscricao: row[1] instanceof Date ? formatMaputoDateTime_(row[1]) : String(row[1] || ''),
        nomeCompleto: String(row[2] || ''),
        sexo: String(row[3] || ''),
        idade: row[4],
        classe: String(row[5] || ''),
        telefone: stripLeadingSheetQuote_(row[6]),
        email: String(row[7] || ''),
        curso: String(row[8] || ''),
        horario: String(row[9] || ''),
        estadoInscricao: String(row[10] || 'INSCRIÇÃO REGISTADA'),
        pdfId: String(row[11] || ''),
        pdfLinkPrivado: String(row[12] || ''),
        estadoEmail: String(row[13] || ''),
        observacoes: String(row[14] || '')
      });
    }
  }

  var logs = [];
  var lastLogRow = logSheet.getLastRow();
  if (lastLogRow > 1) {
    var startLog = Math.max(2, lastLogRow - 49);
    var logRows = logSheet.getRange(startLog, 1, lastLogRow - startLog + 1, 5).getValues();
    for (var j = logRows.length - 1; j >= 0; j--) {
      var lr = logRows[j];
      logs.push({
        dataHora: lr[0] instanceof Date ? formatMaputoDateTime_(lr[0]) : String(lr[0] || ''),
        operacao: String(lr[1] || ''),
        alvo: String(lr[2] || ''),
        detalhes: String(lr[3] || '') + (lr[4] ? ' — ' + String(lr[4]) : '')
      });
    }
  }

  var driveUrl = '';
  try {
    driveUrl = getOrCreatePrivateDriveFolder_().getUrl();
  } catch (e) {}

  return {
    sessionToken: sessionToken || '',
    registrations: registrations,
    settings: getSettingsMap_(),
    logs: logs,
    metadata: {
      operatorLabel: operatorLabel || 'Admin',
      spreadsheetUrl: ss.getUrl(),
      driveFolderUrl: driveUrl,
      gmailAliases: listAvailableGmailAliases_()
    }
  };
}

function findRegistrationRowById_(inscSheet, targetId) {
  var cleanId = String(targetId || '').trim();
  if (!cleanId || inscSheet.getLastRow() <= 1) return null;
  var allRows = inscSheet.getRange(2, 1, inscSheet.getLastRow() - 1, 15).getValues();
  for (var i = 0; i < allRows.length; i++) {
    if (String(allRows[i][0] || '').trim() === cleanId) {
      return {
        rowNumber: i + 2,
        values: allRows[i]
      };
    }
  }
  return null;
}

function adminUpdateCandidateStatus_(data, operatorLabel) {
  var id = cleanText_(data.idInscricao);
  var novoEstado = cleanText_(data.estadoInscricao);
  var obs = cleanText_(data.observacoes || '');

  if (VALID_STATUSES_.indexOf(novoEstado) === -1) {
    return { ok: false, code: 'INVALID_STATUS', message: 'Estado de inscrição inválido.' };
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var ss = getOrCreateSpreadsheet_();
    var inscSheet = ensureSheetWithHeaders_(ss, APP_CONSTANTS.SHEETS.INSCRICOES, INSCRICOES_HEADERS_);
    var found = findRegistrationRowById_(inscSheet, id);
    if (!found) {
      return { ok: false, code: 'NOT_FOUND', message: 'Inscrição não encontrada.' };
    }

    inscSheet.getRange(found.rowNumber, 11).setValue(sanitizeForSheet_(novoEstado));
    inscSheet.getRange(found.rowNumber, 15).setValue(sanitizeForSheet_(obs));
    logAdminAudit_(operatorLabel, 'ALTERAR_ESTADO', id, 'Novo estado: ' + novoEstado);

    return { ok: true, code: 'UPDATED', message: 'Estado actualizado com sucesso.' };
  } finally {
    lock.releaseLock();
  }
}

function adminResendCandidateEmail_(idInscricao, operatorLabel) {
  var ss = getOrCreateSpreadsheet_();
  var inscSheet = ensureSheetWithHeaders_(ss, APP_CONSTANTS.SHEETS.INSCRICOES, INSCRICOES_HEADERS_);
  var found = findRegistrationRowById_(inscSheet, idInscricao);
  if (!found) {
    return { ok: false, code: 'NOT_FOUND', message: 'Inscrição não encontrada.' };
  }

  var v = found.values;
  var record = {
    idInscricao: String(v[0] || ''),
    dataInscricao: v[1] instanceof Date ? formatMaputoDateTime_(v[1]) : String(v[1] || ''),
    nomeCompleto: String(v[2] || ''),
    sexo: String(v[3] || ''),
    idade: v[4],
    classe: String(v[5] || ''),
    telefone: stripLeadingSheetQuote_(v[6]),
    email: String(v[7] || ''),
    curso: String(v[8] || ''),
    horario: String(v[9] || ''),
    estadoInscricao: String(v[10] || 'INSCRIÇÃO REGISTADA')
  };

  if (!record.email) {
    return { ok: false, code: 'NO_EMAIL', message: 'Este candidato não indicou endereço de email.' };
  }

  var settings = getSettingsMap_();
  var pdfRes = generateAndArchiveReceiptPdf_(record, settings);
  var emailRes = sendRegistrationConfirmationEmail_(record, pdfRes.pdfBlob, settings, true);

  inscSheet.getRange(found.rowNumber, 12, 1, 3).setValues([[
    sanitizeForSheet_(pdfRes.pdfId),
    sanitizeForSheet_(pdfRes.pdfLinkPrivado),
    sanitizeForSheet_(emailRes.status)
  ]]);

  logAdminAudit_(operatorLabel, 'REENVIAR_EMAIL', idInscricao, 'Resultado: ' + emailRes.status);

  return {
    ok: emailRes.sent,
    code: emailRes.status,
    message: emailRes.sent ? 'Confirmação reenviada com sucesso para ' + record.email : ('Falha ao enviar: ' + emailRes.detail),
    data: { estadoEmail: emailRes.status }
  };
}

function adminRegenerateCandidatePdf_(idInscricao, operatorLabel) {
  var ss = getOrCreateSpreadsheet_();
  var inscSheet = ensureSheetWithHeaders_(ss, APP_CONSTANTS.SHEETS.INSCRICOES, INSCRICOES_HEADERS_);
  var found = findRegistrationRowById_(inscSheet, idInscricao);
  if (!found) {
    return { ok: false, code: 'NOT_FOUND', message: 'Inscrição não encontrada.' };
  }

  var v = found.values;
  var record = {
    idInscricao: String(v[0] || ''),
    dataInscricao: v[1] instanceof Date ? formatMaputoDateTime_(v[1]) : String(v[1] || ''),
    nomeCompleto: String(v[2] || ''),
    sexo: String(v[3] || ''),
    idade: v[4],
    classe: String(v[5] || ''),
    telefone: stripLeadingSheetQuote_(v[6]),
    email: String(v[7] || ''),
    curso: String(v[8] || ''),
    horario: String(v[9] || ''),
    estadoInscricao: String(v[10] || 'INSCRIÇÃO REGISTADA')
  };

  var pdfRes = generateAndArchiveReceiptPdf_(record, getSettingsMap_());
  inscSheet.getRange(found.rowNumber, 12, 1, 2).setValues([[
    sanitizeForSheet_(pdfRes.pdfId),
    sanitizeForSheet_(pdfRes.pdfLinkPrivado)
  ]]);

  logAdminAudit_(operatorLabel, 'REGENERAR_PDF', idInscricao, 'Novo PDF arquivado no Drive');
  return {
    ok: true,
    code: 'PDF_REGENERATED',
    message: 'Comprovativo regenerado e arquivado no Google Drive.',
    data: { pdfLinkPrivado: pdfRes.pdfLinkPrivado }
  };
}
