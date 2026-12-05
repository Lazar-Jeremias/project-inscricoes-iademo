/**
 * Camada UTILS — Integração WhatsApp Oficial (+258 84 360 8914)
 * Gera links seguros wa.me sem dependências pagas, tanto para o Portal Público
 * como para o Painel do Administrador (1-clique para candidatos).
 */
(function (root) {
  'use strict';

  var DEFAULT_SECRETARIAT_WA = '+258843608914';

  function toWaDigits(phone) {
    var digits = String(phone || '').replace(/\D/g, '');
    if (digits.length === 9 && /^8[2-7]/.test(digits)) {
      return '258' + digits;
    }
    if (digits.indexOf('00258') === 0) {
      return digits.slice(2);
    }
    return digits;
  }

  function buildWaLink(phone, message) {
    var cleanDigits = toWaDigits(phone);
    if (!cleanDigits || cleanDigits.length < 11) return '';
    var encoded = encodeURIComponent(String(message || '').trim());
    return 'https://wa.me/' + cleanDigits + (encoded ? '?text=' + encoded : '');
  }

  function buildPublicInquiryLink(secretariatPhone, churchSigla) {
    var phone = secretariatPhone || DEFAULT_SECRETARIAT_WA;
    var sigla = churchSigla || 'IADEMO';
    var msg = [
      'A Paz do Senhor! Saudações à Secretaria de Formação Teológica (' + sigla + ').',
      'Gostaria de obter informações sobre os Cursos de Formação em Teologia.'
    ].join('\n');
    return buildWaLink(phone, msg);
  }

  function buildPostRegistrationToSecretariatLink(registration, secretariatPhone, churchSigla) {
    var r = registration || {};
    var phone = secretariatPhone || DEFAULT_SECRETARIAT_WA;
    var sigla = churchSigla || 'IADEMO';
    var lines = [
      '*CONFIRMAÇÃO DE INSCRIÇÃO — ' + sigla + '*',
      'Departamento de Formação Teológica',
      '----------------------------------',
      '*N.º de Inscrição:* ' + (r.idInscricao || ''),
      '*Nome:* ' + (r.nomeCompleto || ''),
      '*Curso:* ' + (r.curso || ''),
      '*Horário:* ' + (r.horario || ''),
      '*Estado:* ' + (r.estadoInscricao || 'INSCRIÇÃO REGISTADA'),
      '----------------------------------',
      'Envio os dados da minha inscrição acabada de registar na plataforma online.'
    ];
    return buildWaLink(phone, lines.join('\n'));
  }

  /**
   * Templates rápidos da Secretaria (Admin) -> Candidato
   */
  function buildAdminToCandidateLink(candidate, templateKey, churchSigla) {
    var c = candidate || {};
    if (!c.telefone) return '';
    var sigla = churchSigla || 'IADEMO';
    var nome = c.nomeCompleto || 'Candidato(a)';
    var id = c.idInscricao || '';
    var curso = c.curso || '';
    var horario = c.horario || '';

    var templates = {
      CONFIRMACAO: [
        'A Paz do Senhor, *' + nome + '*!',
        'A Secretaria do Departamento de Formação Teológica da *' + sigla + '* confirma a recepção da sua inscrição:',
        '',
        '• *N.º:* ' + id,
        '• *Curso:* ' + curso,
        '• *Horário:* ' + horario,
        '• *Estado actual:* ' + (c.estadoInscricao || 'INSCRIÇÃO REGISTADA'),
        '',
        'Brevemente informaremos sobre a data de início das aulas. Deus o(a) abençoe!'
      ].join('\n'),

      ADMISSAO: [
        'A Paz do Senhor, *' + nome + '*!',
        'Temos o prazer de informar que a sua inscrição (*' + id + '*) no curso *' + curso + '* (' + horario + ') foi validada com o estado *ADMITIDO* pelo Departamento de Formação Teológica da *' + sigla + '*.',
        '',
        'Por favor, apresente o seu comprovativo na Secretaria no primeiro dia de aulas.'
      ].join('\n'),

      INICIO_AULAS: [
        'A Paz do Senhor, *' + nome + '*!',
        'Lembramos que as aulas do curso *' + curso + '* (' + horario + ') da Formação Teológica (*' + sigla + '*) terão início brevemente.',
        'Número da sua inscrição: *' + id + '*. Contamos com a sua presença!'
      ].join('\n'),

      REGULARIZACAO: [
        'A Paz do Senhor, *' + nome + '*!',
        'Contactamos da Secretaria de Formação Teológica da *' + sigla + '* referente à sua inscrição *' + id + '* (' + curso + ').',
        'Pedimos que entre em contacto connosco por esta via para confirmação de um detalhe do seu registo.'
      ].join('\n')
    };

    var text = templates[templateKey] || templates.CONFIRMACAO;
    return buildWaLink(c.telefone, text);
  }

  var WhatsApp = {
    DEFAULT_SECRETARIAT_WA: DEFAULT_SECRETARIAT_WA,
    toWaDigits: toWaDigits,
    buildWaLink: buildWaLink,
    buildPublicInquiryLink: buildPublicInquiryLink,
    buildPostRegistrationToSecretariatLink: buildPostRegistrationToSecretariatLink,
    buildAdminToCandidateLink: buildAdminToCandidateLink
  };

  root.IADEMO = root.IADEMO || {};
  root.IADEMO.WhatsApp = WhatsApp;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = WhatsApp;
  }
})(typeof window !== 'undefined' ? window : globalThis);
