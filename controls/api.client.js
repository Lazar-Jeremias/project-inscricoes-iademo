/**
 * Camada CONTROLS — Cliente de API Unificado (Google Apps Script + HTTP REST CORS-Safe)
 * Regra crítica: NUNCA utiliza mode: 'no-cors'. Exige confirmação JSON explícita do servidor.
 */
(function (root) {
  'use strict';

  function isGasWebApp() {
    return Boolean(
      typeof window !== 'undefined' &&
      window.google &&
      window.google.script &&
      window.google.script.run
    );
  }

  function resolveHttpEndpoint() {
    var cfg = (root.IADEMO && root.IADEMO.Config && root.IADEMO.Config.DEFAULT_PUBLIC_CONFIG) || {};
    if (typeof window !== 'undefined' && window.IADEMO_API_URL) {
      return window.IADEMO_API_URL;
    }
    // Em servidor local de desenvolvimento (localhost / 127.0.0.1), usar /api local por omissão
    if (
      typeof window !== 'undefined' &&
      window.location &&
      (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') &&
      !window.IADEMO_FORCE_REMOTE_API
    ) {
      return '/api';
    }
    if (cfg.apiEndpoint && String(cfg.apiEndpoint).trim() !== '') {
      return String(cfg.apiEndpoint).trim();
    }
    return '/api';
  }

  function callGasFunction(fnName, payload) {
    return new Promise(function (resolve, reject) {
      try {
        var runner = window.google.script.run
          .withSuccessHandler(function (res) {
            if (typeof res === 'string') {
              try {
                resolve(JSON.parse(res));
              } catch (err) {
                reject(new Error('Resposta inválida do servidor Apps Script.'));
              }
            } else {
              resolve(res);
            }
          })
          .withFailureHandler(function (err) {
            reject(new Error((err && err.message) || 'Não foi possível concluir o pedido no servidor.'));
          });

        if (payload !== undefined) {
          runner[fnName](payload);
        } else {
          runner[fnName]();
        }
      } catch (ex) {
        reject(ex);
      }
    });
  }

  /**
   * Envia pedido HTTP POST com Content-Type text/plain;charset=utf-8
   * (compatível com Google Apps Script Web App /exec sem falha de CORS preflight OPTIONS
   *  e com o servidor local Python /api, lendo sempre o JSON real de retorno).
   */
  function callHttpAction(action, payload) {
    var endpoint = resolveHttpEndpoint();
    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timeoutId = controller
      ? setTimeout(function () { controller.abort(); }, 30000)
      : null;

    var bodyObj = {
      action: action,
      payload: payload || {}
    };

    return fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: JSON.stringify(bodyObj),
      redirect: 'follow',
      signal: controller ? controller.signal : undefined
    })
      .then(function (response) {
        if (timeoutId) clearTimeout(timeoutId);
        if (!response.ok) {
          throw new Error('Servidor indisponível no momento (HTTP ' + response.status + ').');
        }
        return response.text();
      })
      .then(function (rawText) {
        try {
          return JSON.parse(rawText);
        } catch (err) {
          throw new Error('Resposta inesperada recebida do servidor.');
        }
      })
      .catch(function (err) {
        if (timeoutId) clearTimeout(timeoutId);
        if (err && err.name === 'AbortError') {
          throw new Error('O pedido excedeu o tempo limite. Verifique a sua ligação à internet e tente novamente.');
        }
        throw err;
      });
  }

  var ApiClient = {
    isGasWebApp: isGasWebApp,

    getPublicConfig: function () {
      if (isGasWebApp()) {
        return callGasFunction('apiGetPublicConfig');
      }
      return callHttpAction('getPublicConfig', {});
    },

    submitRegistration: function (registrationPayload) {
      if (isGasWebApp()) {
        return callGasFunction('apiSubmitRegistration', registrationPayload);
      }
      return callHttpAction('submitRegistration', registrationPayload);
    },

    adminRequest: function (subAction, data, sessionToken) {
      var req = {
        subAction: subAction,
        data: data || {},
        sessionToken: sessionToken || ''
      };
      if (isGasWebApp()) {
        return callGasFunction('apiAdminAction', req);
      }
      return callHttpAction('adminAction', req);
    }
  };

  root.IADEMO = root.IADEMO || {};
  root.IADEMO.ApiClient = ApiClient;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = ApiClient;
  }
})(typeof window !== 'undefined' ? window : globalThis);
