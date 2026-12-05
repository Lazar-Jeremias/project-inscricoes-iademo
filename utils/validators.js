/**
 * Camada UTILS — Validações de Domínio e Normalização (+258 Moçambique)
 * Regras idênticas às executadas no servidor Google Apps Script.
 */
(function (root) {
  'use strict';

  var Sanitizers = (root.IADEMO && root.IADEMO.Sanitizers) ||
    (typeof require === 'function' ? require('./sanitizers.js') : null);

  var VALID_MOZ_PREFIXES = ['82', '83', '84', '85', '86', '87'];
  var VALID_GENDERS = ['Masculino', 'Feminino'];

  function cleanText(val) {
    if (Sanitizers && Sanitizers.stripAngleBrackets) {
      return Sanitizers.stripAngleBrackets(val);
    }
    return String(val || '').replace(/[<>]/g, '').trim().replace(/\s+/g, ' ');
  }

  /**
   * Normaliza um número de telefone moçambicano para "+258XXXXXXXXX".
   * Retorna string vazia se o campo estiver em branco, ou null se for inválido.
   */
  function normalizeMozPhone(rawPhone) {
    var raw = String(rawPhone || '').trim();
    if (!raw) return '';

    // Permitir apenas dígitos, espaços, +, parênteses e hífens na entrada
    if (!/^[0-9+\s()\-]+$/.test(raw)) {
      return null;
    }

    var digits = raw.replace(/\D/g, '');
    if (digits.indexOf('00258') === 0) {
      digits = digits.slice(5);
    } else if (digits.indexOf('258') === 0 && digits.length === 12) {
      digits = digits.slice(3);
    }

    if (digits.length !== 9) {
      return null;
    }

    var prefix = digits.slice(0, 2);
    if (VALID_MOZ_PREFIXES.indexOf(prefix) === -1) {
      return null;
    }

    return '+258' + digits;
  }

  function formatMozPhoneDisplay(normalizedPhone) {
    var norm = normalizeMozPhone(normalizedPhone);
    if (!norm) return String(normalizedPhone || '');
    var local = norm.slice(4); // 9 dígitos
    return '+258 ' + local.slice(0, 2) + ' ' + local.slice(2, 5) + ' ' + local.slice(5);
  }

  function validateFullName(name) {
    var cleaned = cleanText(name);
    if (!cleaned) {
      return { valid: false, value: '', error: 'Por favor, introduza o seu nome completo.' };
    }
    if (cleaned.length > 120) {
      return { valid: false, value: cleaned, error: 'O nome completo não pode exceder 120 caracteres.' };
    }
    var words = cleaned.split(' ').filter(function (w) { return w.length > 0; });
    if (words.length < 2) {
      return { valid: false, value: cleaned, error: 'Por favor, introduza o seu nome completo (mínimo nome e apelido).' };
    }
    // Cada palavra principal deve conter letras válidas (incluindo acentuadas) e não dígitos soltos
    var hasInvalidChars = /[0-9@#$%^&*()_+=\[\]{};:"\\|/?~`]/.test(cleaned);
    if (hasInvalidChars) {
      return { valid: false, value: cleaned, error: 'O nome completo contém caracteres inválidos.' };
    }
    var meaningfulWords = words.filter(function (w) { return w.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ]/g, '').length >= 2; });
    if (meaningfulWords.length < 2) {
      return { valid: false, value: cleaned, error: 'Por favor, introduza o seu nome completo (mínimo nome e apelido).' };
    }
    return { valid: true, value: cleaned, error: '' };
  }

  function validateGender(sexo) {
    var cleaned = cleanText(sexo);
    if (VALID_GENDERS.indexOf(cleaned) === -1) {
      return { valid: false, value: cleaned, error: 'Seleccione o sexo.' };
    }
    return { valid: true, value: cleaned, error: '' };
  }

  function validateAge(idade) {
    if (idade === null || idade === undefined || String(idade).trim() === '') {
      return { valid: false, value: null, error: 'Por favor, introduza a sua idade.' };
    }
    var str = String(idade).trim();
    if (!/^\d+$/.test(str)) {
      return { valid: false, value: null, error: 'Introduza uma idade válida entre 12 e 99 anos.' };
    }
    var num = parseInt(str, 10);
    if (isNaN(num) || num < 12 || num > 99) {
      return { valid: false, value: num, error: 'Introduza uma idade válida entre 12 e 99 anos.' };
    }
    return { valid: true, value: num, error: '' };
  }

  function validatePhone(telefone) {
    var raw = String(telefone || '').trim();
    if (!raw) {
      return { valid: true, value: '', error: '' }; // Opcional isoladamente, validado em conjunto na regra de contacto
    }
    var normalized = normalizeMozPhone(raw);
    if (!normalized) {
      return {
        valid: false,
        value: raw,
        error: 'Introduza um número de telefone moçambicano válido (9 dígitos: 82, 83, 84, 85, 86 ou 87).'
      };
    }
    return { valid: true, value: normalized, error: '' };
  }

  function validateEmail(email) {
    var raw = String(email || '').trim().toLowerCase();
    if (!raw) {
      return { valid: true, value: '', error: '' }; // Opcional isoladamente
    }
    if (raw.length > 150 || !/^[^\s@<>]+@[^\s@<>]+\.[a-z0-9]{2,}$/i.test(raw)) {
      return { valid: false, value: raw, error: 'Introduza um endereço de email válido.' };
    }
    return { valid: true, value: raw, error: '' };
  }

  function validateSelection(value, allowedList, emptyMessage) {
    var cleaned = cleanText(value);
    if (!cleaned) {
      return { valid: false, value: '', error: emptyMessage };
    }
    if (Array.isArray(allowedList) && allowedList.length > 0 && allowedList.indexOf(cleaned) === -1) {
      return { valid: false, value: cleaned, error: emptyMessage };
    }
    return { valid: true, value: cleaned, error: '' };
  }

  /**
   * Valida todo o payload de inscrição e devolve { valid, normalized, errors, firstError }.
   */
  function validateRegistrationPayload(payload, options) {
    var opts = options || {};
    var p = payload || {};
    var errors = {};

    // Honeypot anti-bot
    if (p.website_url && String(p.website_url).trim() !== '') {
      return {
        valid: false,
        isBot: true,
        normalized: null,
        errors: { form: 'Submissão inválida.' },
        firstError: 'Submissão inválida.'
      };
    }

    var nameRes = validateFullName(p.nomeCompleto);
    if (!nameRes.valid) errors.nomeCompleto = nameRes.error;

    var genderRes = validateGender(p.sexo);
    if (!genderRes.valid) errors.sexo = genderRes.error;

    var ageRes = validateAge(p.idade);
    if (!ageRes.valid) errors.idade = ageRes.error;

    var classRes = validateSelection(
      p.classe,
      opts.allowedClasses || null,
      'Seleccione a sua classe ou nível actual.'
    );
    if (!classRes.valid) errors.classe = classRes.error;

    var phoneRes = validatePhone(p.telefone);
    if (!phoneRes.valid) errors.telefone = phoneRes.error;

    var emailRes = validateEmail(p.email);
    if (!emailRes.valid) errors.email = emailRes.error;

    // Regra de contacto: pelo menos Telefone OU Email preenchido
    if (!phoneRes.value && !emailRes.value && !errors.telefone && !errors.email) {
      var contactMsg = 'Indique pelo menos um contacto: telefone ou email.';
      errors.contacto = contactMsg;
      errors.telefone = contactMsg;
    }

    var courseRes = validateSelection(
      p.curso,
      opts.allowedCourses || null,
      'Seleccione o curso pretendido.'
    );
    if (!courseRes.valid) errors.curso = courseRes.error;

    var scheduleRes = validateSelection(
      p.horario,
      opts.allowedSchedules || null,
      'Seleccione um horário.'
    );
    if (!scheduleRes.valid) errors.horario = scheduleRes.error;

    var consentAccepted = p.consentimento === true || p.consentimento === 'true' || p.consentimento === 'SIM';
    if (!consentAccepted) {
      errors.consentimento = 'É necessário autorizar o tratamento dos dados pessoais para concluir a inscrição.';
    }

    var errorKeys = Object.keys(errors);
    var firstError = errorKeys.length > 0 ? errors[errorKeys[0]] : '';

    return {
      valid: errorKeys.length === 0,
      isBot: false,
      normalized: {
        nomeCompleto: nameRes.value,
        sexo: genderRes.value,
        idade: ageRes.value,
        classe: classRes.value,
        telefone: phoneRes.value,
        telefoneFormatado: phoneRes.value ? formatMozPhoneDisplay(phoneRes.value) : '',
        email: emailRes.value,
        curso: courseRes.value,
        horario: scheduleRes.value,
        consentimento: consentAccepted
      },
      errors: errors,
      firstError: firstError
    };
  }

  var Validators = {
    VALID_MOZ_PREFIXES: VALID_MOZ_PREFIXES,
    VALID_GENDERS: VALID_GENDERS,
    normalizeMozPhone: normalizeMozPhone,
    formatMozPhoneDisplay: formatMozPhoneDisplay,
    validateFullName: validateFullName,
    validateGender: validateGender,
    validateAge: validateAge,
    validatePhone: validatePhone,
    validateEmail: validateEmail,
    validateSelection: validateSelection,
    validateRegistrationPayload: validateRegistrationPayload
  };

  root.IADEMO = root.IADEMO || {};
  root.IADEMO.Validators = Validators;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Validators;
  }
})(typeof window !== 'undefined' ? window : globalThis);
