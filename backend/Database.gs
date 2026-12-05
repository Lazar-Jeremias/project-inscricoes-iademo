/**
 * Database.gs — Gestão da Google Spreadsheet BD_FORMACAO_TEOLOGICA
 *
 * Inclui setupProject(): função idempotente de 1 clique que cria a Spreadsheet,
 * formata as 4 folhas (INSCRICOES, CONFIGURACOES, LOGS, AUDITORIA_ADMIN),
 * cria a pasta privada no Google Drive e gera o PIN administrativo inicial.
 */

const INSCRICOES_HEADERS_ = [
  'ID_INSCRICAO',
  'DATA_INSCRICAO',
  'NOME_COMPLETO',
  'SEXO',
  'IDADE',
  'CLASSE',
  'TELEFONE',
  'EMAIL',
  'CURSO',
  'HORARIO',
  'ESTADO_INSCRICAO',
  'PDF_ID',
  'PDF_LINK_PRIVADO',
  'ESTADO_EMAIL',
  'OBSERVACOES'
];

const CONFIG_HEADERS_ = ['CHAVE', 'VALOR', 'DESCRICAO', 'ACTUALIZADO_EM'];
const LOGS_HEADERS_ = ['DATA_HORA', 'TIPO_OPERACAO', 'ID_INSCRICAO', 'RESULTADO', 'DETALHES_ERRO'];
const AUDIT_HEADERS_ = ['DATA_HORA', 'OPERADOR', 'ACCAO', 'ALVO_ID', 'DETALHES'];

/**
 * EXECUTAR UMA VEZ NO EDITOR DO GOOGLE APPS SCRIPT (Run -> setupProject)
 */
function setupProject() {
  var ss = getOrCreateSpreadsheet_();
  ensureSheetWithHeaders_(ss, APP_CONSTANTS.SHEETS.INSCRICOES, INSCRICOES_HEADERS_);
  var cfgSheet = ensureSheetWithHeaders_(ss, APP_CONSTANTS.SHEETS.CONFIGURACOES, CONFIG_HEADERS_);
  ensureSheetWithHeaders_(ss, APP_CONSTANTS.SHEETS.LOGS, LOGS_HEADERS_);
  ensureSheetWithHeaders_(ss, APP_CONSTANTS.SHEETS.AUDITORIA, AUDIT_HEADERS_);

  // Remover folha vazia padrão ("Sheet1" / "Página1") se existir e houver outras folhas
  var sheets = ss.getSheets();
  if (sheets.length > 1) {
    sheets.forEach(function (sh) {
      var n = sh.getName();
      if ((n === 'Sheet1' || n === 'Página1' || n === 'Folha1') && sh.getLastRow() === 0) {
        ss.deleteSheet(sh);
      }
    });
  }

  // Formatar colunas de ID e Telefone como texto simples '@'
  var inscSheet = ss.getSheetByName(APP_CONSTANTS.SHEETS.INSCRICOES);
  inscSheet.getRange('A:A').setNumberFormat('@');
  inscSheet.getRange('G:G').setNumberFormat('@');

  // Popular CONFIGURACOES iniciais sem sobrescrever valores já editados
  seedDefaultSettingsIfEmpty_(cfgSheet);

  // Criar ou recuperar pasta privada no Google Drive para PDFs
  var folder = getOrCreatePrivateDriveFolder_();

  // Gerar PIN administrativo inicial se ainda não existir
  var adminPin = getScriptProp_('ADMIN_ACCESS_PIN');
  if (!adminPin) {
    adminPin = 'IADEMO-' + Math.floor(100000 + Math.random() * 900000);
    setScriptProp_('ADMIN_ACCESS_PIN', adminPin);
  }

  CacheService.getScriptCache().remove('public_settings_map_v1');
  logOperation_('SETUP_PROJECT', 'SISTEMA', 'SUCESSO', 'Infraestrutura inicializada com sucesso');

  var summary = [
    '=== SETUP CONCLUÍDO COM SUCESSO ===',
    'Spreadsheet Nome: ' + ss.getName(),
    'Spreadsheet URL (Privado): ' + ss.getUrl(),
    'Pasta Drive PDFs (Privada): ' + folder.getUrl(),
    'PIN Inicial do Painel Admin: ' + adminPin,
    '(Pode alterar ADMIN_ACCESS_PIN em Project Settings -> Script Properties quando desejar)'
  ].join('\n');

  Logger.log(summary);
  return {
    spreadsheetId: ss.getId(),
    spreadsheetUrl: ss.getUrl(),
    driveFolderId: folder.getId(),
    driveFolderUrl: folder.getUrl(),
    adminPin: adminPin
  };
}

function getOrCreateSpreadsheet_() {
  var ssId = getScriptProp_('SPREADSHEET_ID');
  if (ssId) {
    try {
      return SpreadsheetApp.openById(ssId);
    } catch (err) {
      Logger.log('SPREADSHEET_ID guardado não encontrado; será criada nova folha: ' + err);
    }
  }

  var ss = SpreadsheetApp.create(APP_CONSTANTS.SPREADSHEET_NAME);
  setScriptProp_('SPREADSHEET_ID', ss.getId());
  return ss;
}

function getOrCreatePrivateDriveFolder_() {
  var folderId = getScriptProp_('DRIVE_FOLDER_ID');
  if (folderId) {
    try {
      var existing = DriveApp.getFolderById(folderId);
      existing.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
      return existing;
    } catch (err) {
      Logger.log('DRIVE_FOLDER_ID não encontrado; será criada nova pasta privada: ' + err);
    }
  }

  var folder = DriveApp.createFolder(APP_CONSTANTS.DRIVE_FOLDER_NAME);
  folder.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
  setScriptProp_('DRIVE_FOLDER_ID', folder.getId());
  return folder;
}

function ensureSheetWithHeaders_(ss, sheetName, headers) {
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    var headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange
      .setBackground('#0f2942')
      .setFontColor('#ffffff')
      .setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function seedDefaultSettingsIfEmpty_(cfgSheet) {
  var existingKeys = {};
  var lastRow = cfgSheet.getLastRow();
  if (lastRow > 1) {
    var vals = cfgSheet.getRange(2, 1, lastRow - 1, 1).getValues();
    vals.forEach(function (r) {
      if (r[0]) existingKeys[String(r[0]).trim()] = true;
    });
  }

  var nowStr = formatMaputoDateTime_(new Date());
  var rowsToAdd = [];
  Object.keys(APP_CONSTANTS.DEFAULTS).forEach(function (key) {
    if (!existingKeys[key]) {
      rowsToAdd.push([key, APP_CONSTANTS.DEFAULTS[key], 'Configuração institucional ' + key, nowStr]);
    }
  });

  if (rowsToAdd.length > 0) {
    cfgSheet.getRange(cfgSheet.getLastRow() + 1, 1, rowsToAdd.length, 4).setValues(rowsToAdd);
  }
}

function getSettingsMap_() {
  var cache = CacheService.getScriptCache();
  var cached = cache.get('public_settings_map_v1');
  if (cached) {
    try {
      return JSON.parse(cached);
    } catch (e) {}
  }

  var map = Object.assign({}, APP_CONSTANTS.DEFAULTS);
  try {
    var ssId = getScriptProp_('SPREADSHEET_ID');
    if (!ssId) return map;
    var ss = SpreadsheetApp.openById(ssId);
    var sheet = ss.getSheetByName(APP_CONSTANTS.SHEETS.CONFIGURACOES);
    if (!sheet || sheet.getLastRow() <= 1) return map;

    var data = sheet.getRange(2, 1, sheet.getLastRow() - 1, 2).getValues();
    data.forEach(function (row) {
      var k = String(row[0] || '').trim();
      if (k) map[k] = String(row[1] === null || row[1] === undefined ? '' : row[1]).trim();
    });
    cache.put('public_settings_map_v1', JSON.stringify(map), 120);
  } catch (err) {
    Logger.log('Aviso ao ler CONFIGURACOES: ' + err);
  }
  return map;
}

function saveSettingsMap_(updates, operatorLabel) {
  var ss = getOrCreateSpreadsheet_();
  var sheet = ensureSheetWithHeaders_(ss, APP_CONSTANTS.SHEETS.CONFIGURACOES, CONFIG_HEADERS_);
  var lastRow = sheet.getLastRow();
  var keyToRow = {};

  if (lastRow > 1) {
    var existing = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
    existing.forEach(function (r, idx) {
      var k = String(r[0] || '').trim();
      if (k) keyToRow[k] = idx + 2;
    });
  }

  var nowStr = formatMaputoDateTime_(new Date());
  Object.keys(updates || {}).forEach(function (key) {
    var val = sanitizeForSheet_(String(updates[key] === null || updates[key] === undefined ? '' : updates[key]));
    if (keyToRow[key]) {
      sheet.getRange(keyToRow[key], 2).setValue(val);
      sheet.getRange(keyToRow[key], 4).setValue(nowStr);
    } else {
      sheet.appendRow([key, val, 'Actualizado via Painel Admin', nowStr]);
    }
  });

  CacheService.getScriptCache().remove('public_settings_map_v1');
  logAdminAudit_(operatorLabel, 'UPDATE_CONFIG', 'CONFIGURACOES', 'Parâmetros institucionais actualizados');
}

/**
 * Gera o próximo ID único TEO-AAAA-NNNN.
 * DEVE ser invocado apenas dentro de um bloco protegido por LockService!
 */
function generateNextRegistrationIdLocked_(inscSheet, yearRef) {
  var year = String(yearRef || new Date().getFullYear()).trim();
  var prefix = APP_CONSTANTS.ID_PREFIX + '-' + year + '-';
  var maxSeq = 0;

  var lastRow = inscSheet.getLastRow();
  if (lastRow > 1) {
    var ids = inscSheet.getRange(2, 1, lastRow - 1, 1).getValues();
    for (var i = 0; i < ids.length; i++) {
      var idVal = String(ids[i][0] || '').trim();
      if (idVal.indexOf(prefix) === 0) {
        var numPart = parseInt(idVal.slice(prefix.length), 10);
        if (!isNaN(numPart) && numPart > maxSeq) {
          maxSeq = numPart;
        }
      }
    }
  }

  var nextNum = maxSeq + 1;
  var padded = ('0000' + nextNum).slice(-Math.max(4, String(nextNum).length));
  return prefix + padded;
}

/**
 * Verifica se já existe inscrição activa recente com o mesmo Nome + Curso + Contacto.
 */
function hasExistingDuplicate_(inscSheet, norm) {
  var lastRow = inscSheet.getLastRow();
  if (lastRow <= 1) return false;

  var startRow = Math.max(2, lastRow - 300); // Verificar últimas 300 inscrições para alta performance
  var numRows = lastRow - startRow + 1;
  var rows = inscSheet.getRange(startRow, 1, numRows, 11).getValues();

  var targetName = norm.nomeCompleto.toLowerCase();
  var targetCourse = norm.curso.toLowerCase();

  for (var i = rows.length - 1; i >= 0; i--) {
    var row = rows[i];
    var estado = String(row[10] || '').toUpperCase();
    if (estado === 'CANCELADO') continue;

    var rName = String(row[2] || '').trim().toLowerCase();
    var rCourse = String(row[8] || '').trim().toLowerCase();
    var rPhone = stripLeadingSheetQuote_(row[6]).trim();
    var rEmail = String(row[7] || '').trim().toLowerCase();

    var sameContact = (norm.telefone && rPhone === norm.telefone) ||
                      (norm.email && rEmail === norm.email);
    if (rName === targetName && rCourse === targetCourse && sameContact) {
      return String(row[0] || '');
    }
  }
  return '';
}

function logOperation_(tipoOperacao, idInscricao, resultado, detalhesErro) {
  try {
    var ssId = getScriptProp_('SPREADSHEET_ID');
    if (!ssId) return;
    var ss = SpreadsheetApp.openById(ssId);
    var logSheet = ensureSheetWithHeaders_(ss, APP_CONSTANTS.SHEETS.LOGS, LOGS_HEADERS_);
    logSheet.appendRow([
      formatMaputoDateTime_(new Date()),
      sanitizeForSheet_(tipoOperacao),
      sanitizeForSheet_(idInscricao || '—'),
      sanitizeForSheet_(resultado),
      sanitizeForSheet_(detalhesErro || '')
    ]);
  } catch (err) {
    Logger.log('Falha ao gravar LOGS: ' + err);
  }
}

function logAdminAudit_(operador, accao, alvoId, detalhes) {
  try {
    var ssId = getScriptProp_('SPREADSHEET_ID');
    if (!ssId) return;
    var ss = SpreadsheetApp.openById(ssId);
    var auditSheet = ensureSheetWithHeaders_(ss, APP_CONSTANTS.SHEETS.AUDITORIA, AUDIT_HEADERS_);
    auditSheet.appendRow([
      formatMaputoDateTime_(new Date()),
      sanitizeForSheet_(operador || 'Admin'),
      sanitizeForSheet_(accao),
      sanitizeForSheet_(alvoId || '—'),
      sanitizeForSheet_(detalhes || '')
    ]);
  } catch (err) {
    Logger.log('Falha ao gravar AUDITORIA_ADMIN: ' + err);
  }
}
