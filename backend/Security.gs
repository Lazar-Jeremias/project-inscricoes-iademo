/**
 * Security.gs — Honeypot, Rate Limiting, Sessão Admin e Protecção Brute-Force
 */

function checkHoneypot_(payload) {
  return Boolean(payload && payload.website_url && String(payload.website_url).trim() !== '');
}

/**
 * Evita rajadas automatizadas (flood) por chave de contacto usando CacheService.
 */
function checkSubmissionRateLimit_(normalized) {
  try {
    var cache = CacheService.getScriptCache();
    var contactKey = normalized.telefone || normalized.email || normalized.nomeCompleto;
    var hash = Utilities.base64EncodeWebSafe(
      Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(contactKey).toLowerCase())
    ).slice(0, 24);
    var cacheKey = 'rl_sub_' + hash;
    if (cache.get(cacheKey)) {
      return {
        allowed: false,
        message: 'Aguarde alguns segundos antes de submeter outro pedido com o mesmo contacto.'
      };
    }
    cache.put(cacheKey, '1', 25); // Cooldown de 25 segundos por contacto
    return { allowed: true };
  } catch (err) {
    return { allowed: true };
  }
}

function constantTimeEquals_(a, b) {
  var strA = String(a || '');
  var strB = String(b || '');
  if (!strA || strA.length !== strB.length) return false;
  var diff = 0;
  for (var i = 0; i < strA.length; i++) {
    diff |= strA.charCodeAt(i) ^ strB.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Verifica se o utilizador actual já está autenticado como proprietário Google
 * ou se possui um sessionToken válido emitido após login por PIN.
 */
function verifyAdminSession_(sessionToken) {
  try {
    var activeEmail = Session.getActiveUser().getEmail();
    if (activeEmail && activeEmail.toLowerCase() === APP_CONSTANTS.ADMIN_OWNER_EMAIL.toLowerCase()) {
      return {
        authorized: true,
        operatorLabel: 'Proprietário Google Workspace'
      };
    }
  } catch (e) {
    // Em modo ANYONE_ANONYMOUS getActiveUser pode vir vazio; prossegue para validação de token
  }

  if (sessionToken) {
    var cache = CacheService.getScriptCache();
    var cachedOperator = cache.get('adm_tok_' + sessionToken);
    if (cachedOperator) {
      // Renovar sessão por mais 2 horas
      cache.put('adm_tok_' + sessionToken, cachedOperator, 7200);
      return {
        authorized: true,
        operatorLabel: cachedOperator,
        sessionToken: sessionToken
      };
    }
  }

  return { authorized: false };
}

function authenticateAdminPin_(inputPin) {
  var cache = CacheService.getScriptCache();
  var failCount = parseInt(cache.get('adm_pin_fails') || '0', 10);
  if (failCount >= 5) {
    return {
      ok: false,
      code: 'LOCKED_OUT',
      message: 'Demasiadas tentativas falhadas. Aguarde 15 minutos antes de tentar novamente.'
    };
  }

  var configuredPin = getScriptProp_('ADMIN_ACCESS_PIN');
  if (!configuredPin) {
    return {
      ok: false,
      code: 'PIN_NOT_CONFIGURED',
      message: 'Execute primeiro a função setupProject() no editor Google Apps Script para inicializar o PIN de administração.'
    };
  }

  if (!constantTimeEquals_(String(inputPin || '').trim(), configuredPin)) {
    cache.put('adm_pin_fails', String(failCount + 1), 900);
    return {
      ok: false,
      code: 'INVALID_PIN',
      message: 'PIN de administração incorrecto.'
    };
  }

  cache.remove('adm_pin_fails');
  var token = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
  cache.put('adm_tok_' + token, 'Secretaria IADEMO (PIN)', 7200);

  logAdminAudit_('Secretaria IADEMO (PIN)', 'LOGIN_SUCESSO', 'PAINEL_ADMIN', 'Sessão administrativa iniciada');

  return {
    ok: true,
    sessionToken: token,
    operatorLabel: 'Secretaria IADEMO'
  };
}

function revokeAdminSession_(sessionToken) {
  if (sessionToken) {
    CacheService.getScriptCache().remove('adm_tok_' + sessionToken);
  }
}
