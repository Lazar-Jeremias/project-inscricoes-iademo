/**
 * Utils.gs — Funções Puras de Validação, Normalização (+258) e Sanitização no Servidor
 */

const VALID_MOZ_PREFIXES_ = ['82', '83', '84', '85', '86', '87'];
const VALID_GENDERS_ = ['Masculino', 'Feminino'];
const VALID_STATUSES_ = [
  'INSCRIÇÃO REGISTADA',
  'EM ANÁLISE',
  'ADMITIDO',
  'LISTA DE ESPERA',
  'CANCELADO'
];

function cleanText_(val) {
  if (val === null || val === undefined) return '';
  return String(val)
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/[<>]/g, '')
    .trim()
    .replace(/\s+/g, ' ');
}

function escapeHtml_(val) {
  if (val === null || val === undefined) return '';
  return String(val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Neutraliza Formula Injection no Google Sheets (=, +, -, @, \t, \r).
 */
function sanitizeForSheet_(val) {
  if (val === null || val === undefined) return '';
  if (typeof val === 'number' || typeof val === 'boolean') return val;
  var str = String(val).trim();
  if (!str) return '';
  if (/^[=+\-@\t\r]/.test(str)) {
    return "'" + str;
  }
  return str;
}

function stripLeadingSheetQuote_(val) {
  var s = String(val === null || val === undefined ? '' : val);
  if (s.indexOf("'+258") === 0) return s.slice(1);
  return s;
}

function normalizeMozPhone_(rawPhone) {
  var raw = String(rawPhone || '').trim();
  if (!raw) return '';
  if (!/^[0-9+\s()\-]+$/.test(raw)) return null;

  var digits = raw.replace(/\D/g, '');
  if (digits.indexOf('00258') === 0) {
    digits = digits.slice(5);
  } else if (digits.indexOf('258') === 0 && digits.length === 12) {
    digits = digits.slice(3);
  }

  if (digits.length !== 9) return null;
  var prefix = digits.slice(0, 2);
  if (VALID_MOZ_PREFIXES_.indexOf(prefix) === -1) return null;

  return '+258' + digits;
}

function formatMozPhoneDisplay_(phone) {
  var norm = normalizeMozPhone_(phone);
  if (!norm) return String(phone || '');
  var local = norm.slice(4);
  return '+258 ' + local.slice(0, 2) + ' ' + local.slice(2, 5) + ' ' + local.slice(5);
}

function formatMaputoDateTime_(dateObj) {
  var d = dateObj || new Date();
  return Utilities.formatDate(d, APP_CONSTANTS.TIMEZONE, 'yyyy-MM-dd HH:mm:ss');
}

function validateRegistrationServer_(payload, publicCfg) {
  var p = payload || {};
  var errors = {};

  var nome = cleanText_(p.nomeCompleto);
  if (!nome) {
    errors.nomeCompleto = 'Por favor, introduza o seu nome completo.';
  } else if (nome.length > 120) {
    errors.nomeCompleto = 'O nome completo não pode exceder 120 caracteres.';
  } else if (/[0-9@#$%^&*()_+=\[\]{};:"\\|/?~`]/.test(nome)) {
    errors.nomeCompleto = 'O nome completo contém caracteres inválidos.';
  } else {
    var words = nome.split(' ').filter(function (w) {
      return w.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ]/g, '').length >= 2;
    });
    if (words.length < 2) {
      errors.nomeCompleto = 'Por favor, introduza o seu nome completo (mínimo nome e apelido).';
    }
  }

  var sexo = cleanText_(p.sexo);
  if (VALID_GENDERS_.indexOf(sexo) === -1) {
    errors.sexo = 'Seleccione o sexo.';
  }

  var idadeStr = String(p.idade === null || p.idade === undefined ? '' : p.idade).trim();
  var idadeNum = parseInt(idadeStr, 10);
  if (!/^\d+$/.test(idadeStr) || isNaN(idadeNum) || idadeNum < 12 || idadeNum > 99) {
    errors.idade = 'Introduza uma idade válida entre 12 e 99 anos.';
  }

  var classe = cleanText_(p.classe);
  var allowedClasses = (publicCfg && publicCfg.classes) || [];
  if (!classe || (allowedClasses.length > 0 && allowedClasses.indexOf(classe) === -1)) {
    errors.classe = 'Seleccione a sua classe ou nível actual.';
  }

  var rawPhone = String(p.telefone || '').trim();
  var normPhone = '';
  if (rawPhone) {
    normPhone = normalizeMozPhone_(rawPhone);
    if (!normPhone) {
      errors.telefone = 'Introduza um número de telefone moçambicano válido.';
    }
  }

  var rawEmail = String(p.email || '').trim().toLowerCase();
  if (rawEmail) {
    if (rawEmail.length > 150 || !/^[^\s@<>]+@[^\s@<>]+\.[a-z0-9]{2,}$/i.test(rawEmail)) {
      errors.email = 'Introduza um endereço de email válido.';
    }
  }

  if (!normPhone && !rawEmail && !errors.telefone && !errors.email) {
    errors.contacto = 'Indique pelo menos um contacto: telefone ou email.';
    errors.telefone = errors.contacto;
  }

  var curso = cleanText_(p.curso);
  var allowedCourses = (publicCfg && publicCfg.cursos) || [];
  if (!curso || (allowedCourses.length > 0 && allowedCourses.indexOf(curso) === -1)) {
    errors.curso = 'Seleccione o curso pretendido.';
  }

  var horario = cleanText_(p.horario);
  var allowedSchedules = (publicCfg && publicCfg.horarios) || [];
  if (!horario || (allowedSchedules.length > 0 && allowedSchedules.indexOf(horario) === -1)) {
    errors.horario = 'Seleccione um horário.';
  }

  var consentOk = p.consentimento === true || p.consentimento === 'true' || p.consentimento === 'SIM';
  if (!consentOk) {
    errors.consentimento = 'É necessário autorizar o tratamento dos dados pessoais para concluir a inscrição.';
  }

  var keys = Object.keys(errors);
  return {
    valid: keys.length === 0,
    firstError: keys.length > 0 ? errors[keys[0]] : '',
    errors: errors,
    normalized: {
      nomeCompleto: nome,
      sexo: sexo,
      idade: idadeNum,
      classe: classe,
      telefone: normPhone || '',
      email: rawEmail || '',
      curso: curso,
      horario: horario,
      consentimento: consentOk
    }
  };
}
