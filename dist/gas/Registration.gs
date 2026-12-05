/**
 * Registration.gs — Processamento Seguro e Atómico de Inscrições
 *
 * Fluxo garantido:
 * 1. Honeypot & verificação de inscrições abertas;
 * 2. Validação completa no servidor;
 * 3. Rate limit anti-flood;
 * 4. LockService.getScriptLock() para exclusão mútua;
 * 5. Verificação de duplicado na folha INSCRICOES;
 * 6. Geração de ID oficial TEO-AAAA-NNNN;
 * 7. Gravação imediata das 15 colunas em INSCRICOES;
 * 8. Geração e arquivo privado do PDF no Google Drive (isolado em try/catch);
 * 9. Envio do email HTML com PDF anexo quando aplicável (isolado em try/catch);
 * 10. Actualização de PDF_ID, PDF_LINK_PRIVADO e ESTADO_EMAIL na linha gravada;
 * 11. Retorno público limpo (sem expor PDF_LINK_PRIVADO nem emails internos).
 */

function processRegistrationSubmission_(payload) {
  if (checkHoneypot_(payload)) {
    logOperation_('HONEYPOT_BLOCK', 'BOT', 'BLOQUEADO', 'Campo oculto preenchido');
    return {
      ok: false,
      code: 'REJECTED',
      message: 'Não foi possível processar a submissão.'
    };
  }

  var publicCfg = buildPublicConfigObject_();
  var settings = getSettingsMap_();

  if (!isServerRegistrationOpen_(publicCfg)) {
    return {
      ok: false,
      code: 'REGISTRATIONS_CLOSED',
      message: publicCfg.inscricoes.mensagemEncerramento
    };
  }

  var validation = validateRegistrationServer_(payload, publicCfg);
  if (!validation.valid) {
    return {
      ok: false,
      code: 'VALIDATION_ERROR',
      message: validation.firstError,
      errors: validation.errors
    };
  }

  var norm = validation.normalized;
  var rateCheck = checkSubmissionRateLimit_(norm);
  if (!rateCheck.allowed) {
    return {
      ok: false,
      code: 'RATE_LIMITED',
      message: rateCheck.message
    };
  }

  var lock = LockService.getScriptLock();
  var lockAcquired = false;
  var insertedRowIndex = -1;
  var inscSheet = null;
  var regRecord = null;

  try {
    lock.waitLock(20000);
    lockAcquired = true;

    var ss = getOrCreateSpreadsheet_();
    inscSheet = ensureSheetWithHeaders_(ss, APP_CONSTANTS.SHEETS.INSCRICOES, INSCRICOES_HEADERS_);

    var existingId = hasExistingDuplicate_(inscSheet, norm);
    if (existingId) {
      return {
        ok: false,
        code: 'DUPLICATE_REGISTRATION',
        message: 'Já existe uma inscrição registada com estes dados para o curso seleccionado (' + existingId + ').'
      };
    }

    var yearRef = settings.ANO_REFERENCIA || String(new Date().getFullYear());
    var newId = generateNextRegistrationIdLocked_(inscSheet, yearRef);
    var timestampStr = formatMaputoDateTime_(new Date());

    regRecord = {
      idInscricao: newId,
      dataInscricao: timestampStr,
      nomeCompleto: norm.nomeCompleto,
      sexo: norm.sexo,
      idade: norm.idade,
      classe: norm.classe,
      telefone: norm.telefone,
      email: norm.email,
      curso: norm.curso,
      horario: norm.horario,
      estadoInscricao: 'INSCRIÇÃO REGISTADA',
      pdfId: '',
      pdfLinkPrivado: '',
      estadoEmail: norm.email ? 'EM_PROCESSAMENTO' : 'NAO_APLICAVEL',
      observacoes: ''
    };

    var rowValues = [
      sanitizeForSheet_(regRecord.idInscricao),
      sanitizeForSheet_(regRecord.dataInscricao),
      sanitizeForSheet_(regRecord.nomeCompleto),
      sanitizeForSheet_(regRecord.sexo),
      regRecord.idade,
      sanitizeForSheet_(regRecord.classe),
      sanitizeForSheet_(regRecord.telefone),
      sanitizeForSheet_(regRecord.email),
      sanitizeForSheet_(regRecord.curso),
      sanitizeForSheet_(regRecord.horario),
      sanitizeForSheet_(regRecord.estadoInscricao),
      '',
      '',
      sanitizeForSheet_(regRecord.estadoEmail),
      ''
    ];

    inscSheet.appendRow(rowValues);
    insertedRowIndex = inscSheet.getLastRow();
    SpreadsheetApp.flush();
  } catch (err) {
    logOperation_('SUBMISSAO_INSCRICAO', 'ERRO_GRAVACAO', 'ERRO', String(err));
    return {
      ok: false,
      code: 'SERVER_BUSY',
      message: 'O servidor está temporariamente ocupado. Por favor, tente novamente dentro de instantes.'
    };
  } finally {
    if (lockAcquired) {
      lock.releaseLock();
    }
  }

  // Operações pós-gravação (isoladas para nunca eliminar nem invalidar a inscrição já gravada)
  var pdfBlob = null;
  try {
    var pdfResult = generateAndArchiveReceiptPdf_(regRecord, settings);
    pdfBlob = pdfResult.pdfBlob;
    regRecord.pdfId = pdfResult.pdfId;
    regRecord.pdfLinkPrivado = pdfResult.pdfLinkPrivado;
  } catch (pdfErr) {
    logOperation_('GERACAO_PDF_DRIVE', regRecord.idInscricao, 'ERRO', String(pdfErr));
  }

  try {
    var emailResult = sendRegistrationConfirmationEmail_(regRecord, pdfBlob, settings, false);
    regRecord.estadoEmail = emailResult.status;
  } catch (mailErr) {
    regRecord.estadoEmail = 'ERRO_ENVIO';
    logOperation_('ENVIO_EMAIL_POS_REGISTO', regRecord.idInscricao, 'ERRO', String(mailErr));
  }

  // Notificação WhatsApp Cloud opcional (apenas se activada nas ScriptProperties)
  tryOptionalWhatsappCloudNotification_(regRecord);

  // Actualizar colunas 12, 13 e 14 (PDF_ID, PDF_LINK_PRIVADO, ESTADO_EMAIL)
  try {
    if (inscSheet && insertedRowIndex > 1) {
      inscSheet.getRange(insertedRowIndex, 12, 1, 3).setValues([[
        sanitizeForSheet_(regRecord.pdfId),
        sanitizeForSheet_(regRecord.pdfLinkPrivado),
        sanitizeForSheet_(regRecord.estadoEmail)
      ]]);
    }
  } catch (updErr) {
    logOperation_('ACTUALIZAR_META_POS_REGISTO', regRecord.idInscricao, 'AVISO', String(updErr));
  }

  logOperation_('NOVA_INSCRICAO', regRecord.idInscricao, 'SUCESSO', regRecord.curso + ' | ' + regRecord.horario);

  // Retorno seguro para o candidato (NUNCA inclui pdfLinkPrivado nem pdfId internos)
  return {
    ok: true,
    code: 'REGISTERED',
    message: 'Inscrição registada com sucesso.',
    data: {
      idInscricao: regRecord.idInscricao,
      dataInscricao: regRecord.dataInscricao,
      nomeCompleto: regRecord.nomeCompleto,
      sexo: regRecord.sexo,
      idade: regRecord.idade,
      classe: regRecord.classe,
      telefone: regRecord.telefone,
      email: regRecord.email,
      curso: regRecord.curso,
      horario: regRecord.horario,
      estadoInscricao: regRecord.estadoInscricao,
      estadoEmail: regRecord.estadoEmail,
      whatsappConfirmUrl: buildSecretariatWhatsappUrlServer_(regRecord, settings)
    }
  };
}

function isServerRegistrationOpen_(publicCfg) {
  var ins = (publicCfg && publicCfg.inscricoes) || {};
  if (!ins.abertas) return false;
  var today = Utilities.formatDate(new Date(), APP_CONSTANTS.TIMEZONE, 'yyyy-MM-dd');
  if (ins.dataInicio && /^\d{4}-\d{2}-\d{2}$/.test(ins.dataInicio) && today < ins.dataInicio) {
    return false;
  }
  if (ins.dataFim && /^\d{4}-\d{2}-\d{2}$/.test(ins.dataFim) && today > ins.dataFim) {
    return false;
  }
  return true;
}
