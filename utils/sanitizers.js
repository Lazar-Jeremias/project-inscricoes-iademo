/**
 * Camada UTILS — Sanitização e Protecção contra XSS e Formula Injection
 * Funções puras partilháveis entre Frontend, Admin, Testes e Backend.
 */
(function (root) {
  'use strict';

  var HTML_ESCAPE_MAP = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  };

  function normalizeWhitespace(value) {
    if (value === null || value === undefined) return '';
    return String(value).replace(/[\u0000-\u001F\u007F]/g, ' ').trim().replace(/\s+/g, ' ');
  }

  function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value).replace(/[&<>"']/g, function (ch) {
      return HTML_ESCAPE_MAP[ch];
    });
  }

  function stripAngleBrackets(value) {
    return normalizeWhitespace(value).replace(/[<>]/g, '');
  }

  /**
   * Neutraliza Formula Injection no Google Sheets / Excel (CSV Injection).
   * Qualquer valor textual iniciado por =, +, -, @, tab ou CR recebe apóstrofo inicial.
   * Nota: Números de telefone "+258..." também recebem protecção ou formato de texto '@'.
   */
  function sanitizeForSheet(value) {
    if (value === null || value === undefined) return '';
    if (typeof value === 'number' || typeof value === 'boolean') return value;
    var str = String(value).trim();
    if (!str) return '';
    if (/^[=+\-@\t\r]/.test(str)) {
      return "'" + str;
    }
    return str;
  }

  function sanitizeFilename(value) {
    return String(value || '')
      .trim()
      .replace(/[^A-Za-z0-9_\-.]/g, '_');
  }

  var Sanitizers = {
    normalizeWhitespace: normalizeWhitespace,
    escapeHtml: escapeHtml,
    stripAngleBrackets: stripAngleBrackets,
    sanitizeForSheet: sanitizeForSheet,
    sanitizeFilename: sanitizeFilename
  };

  root.IADEMO = root.IADEMO || {};
  root.IADEMO.Sanitizers = Sanitizers;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Sanitizers;
  }
})(typeof window !== 'undefined' ? window : globalThis);
