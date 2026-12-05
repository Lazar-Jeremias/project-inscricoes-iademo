/**
 * Camada CONTROLS — Controlador da Página do Administrador
 * Gere sessão administrativa, métricas KPI, filtragem, actualização de estados,
 * reenvio de email, exportação CSV compatível com Excel e edição de CONFIGURACOES.
 */
(function (root) {
  'use strict';

  var SESSION_STORAGE_KEY = 'iademo_admin_token_v1';

  function getSavedToken() {
    try {
      return (typeof sessionStorage !== 'undefined' && sessionStorage.getItem(SESSION_STORAGE_KEY)) || '';
    } catch (e) {
      return '';
    }
  }

  function saveToken(token) {
    try {
      if (typeof sessionStorage !== 'undefined') {
        if (token) sessionStorage.setItem(SESSION_STORAGE_KEY, token);
        else sessionStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch (e) {
      // Ignorar
    }
  }

  function escapeCsvCell(val) {
    var str = val === null || val === undefined ? '' : String(val);
    // Proteger contra CSV/Excel Formula Injection ao exportar pauta
    if (/^[=+\-@\t\r]/.test(str.trim())) {
      str = "'" + str;
    }
    if (/[";\r\n]/.test(str)) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  var AdminController = {
    getSavedToken: getSavedToken,

    logout: function () {
      var token = getSavedToken();
      saveToken('');
      if (token) {
        return root.IADEMO.ApiClient.adminRequest('logout', {}, token).catch(function () {});
      }
      return Promise.resolve({ ok: true });
    },

    loginWithPin: function (pin) {
      var cleanPin = String(pin || '').trim();
      if (!cleanPin) {
        return Promise.resolve({ ok: false, message: 'Introduza o código/PIN de administrador.' });
      }
      return root.IADEMO.ApiClient.adminRequest('login', { pin: cleanPin }, '')
        .then(function (res) {
          if (res && res.ok && res.data && res.data.sessionToken) {
            saveToken(res.data.sessionToken);
          }
          return res;
        });
    },

    checkAutoSession: function () {
      var token = getSavedToken();
      return root.IADEMO.ApiClient.adminRequest('getDashboardData', {}, token)
        .then(function (res) {
          if (res && res.ok && res.data && res.data.sessionToken) {
            saveToken(res.data.sessionToken);
          }
          return res;
        });
    },

    fetchDashboardData: function () {
      return root.IADEMO.ApiClient.adminRequest('getDashboardData', {}, getSavedToken());
    },

    updateRegistrationStatus: function (idInscricao, novoEstado, observacoes) {
      return root.IADEMO.ApiClient.adminRequest(
        'updateStatus',
        {
          idInscricao: idInscricao,
          estadoInscricao: novoEstado,
          observacoes: observacoes
        },
        getSavedToken()
      );
    },

    resendConfirmationEmail: function (idInscricao) {
      return root.IADEMO.ApiClient.adminRequest(
        'resendEmail',
        { idInscricao: idInscricao },
        getSavedToken()
      );
    },

    regenerateDrivePdf: function (idInscricao) {
      return root.IADEMO.ApiClient.adminRequest(
        'regeneratePdf',
        { idInscricao: idInscricao },
        getSavedToken()
      );
    },

    saveSettings: function (settingsMap) {
      return root.IADEMO.ApiClient.adminRequest(
        'updateConfig',
        { settings: settingsMap },
        getSavedToken()
      );
    },

    computeKpis: function (registrations) {
      var list = Array.isArray(registrations) ? registrations : [];
      var todayPrefix = new Date().toISOString().slice(0, 10);
      var byCourse = {};
      var bySchedule = {};
      var byStatus = {};
      var todayCount = 0;

      list.forEach(function (r) {
        var dt = String(r.dataInscricao || '');
        if (dt.indexOf(todayPrefix) === 0) todayCount += 1;

        var c = r.curso || 'Sem Curso';
        byCourse[c] = (byCourse[c] || 0) + 1;

        var h = r.horario || 'Sem Horário';
        bySchedule[h] = (bySchedule[h] || 0) + 1;

        var st = r.estadoInscricao || 'INSCRIÇÃO REGISTADA';
        byStatus[st] = (byStatus[st] || 0) + 1;
      });

      return {
        total: list.length,
        hoje: todayCount,
        registadas: byStatus['INSCRIÇÃO REGISTADA'] || 0,
        emAnalise: byStatus['EM ANÁLISE'] || 0,
        admitidos: byStatus['ADMITIDO'] || 0,
        byCourse: byCourse,
        bySchedule: bySchedule,
        byStatus: byStatus
      };
    },

    filterRegistrations: function (registrations, filters) {
      var list = Array.isArray(registrations) ? registrations : [];
      var f = filters || {};
      var q = String(f.query || '').trim().toLowerCase();

      return list.filter(function (r) {
        if (f.curso && r.curso !== f.curso) return false;
        if (f.horario && r.horario !== f.horario) return false;
        if (f.estado && r.estadoInscricao !== f.estado) return false;
        if (f.classe && r.classe !== f.classe) return false;
        if (q) {
          var haystack = [
            r.idInscricao,
            r.nomeCompleto,
            r.telefone,
            r.email,
            r.curso,
            r.observacoes
          ].join(' ').toLowerCase();
          if (haystack.indexOf(q) === -1) return false;
        }
        return true;
      });
    },

    exportToCsv: function (registrations, filenamePrefix) {
      var list = Array.isArray(registrations) ? registrations : [];
      var headers = [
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
        'ESTADO_EMAIL',
        'OBSERVACOES'
      ];

      var rows = [headers.join(';')];
      list.forEach(function (r) {
        rows.push([
          escapeCsvCell(r.idInscricao),
          escapeCsvCell(r.dataInscricao),
          escapeCsvCell(r.nomeCompleto),
          escapeCsvCell(r.sexo),
          escapeCsvCell(r.idade),
          escapeCsvCell(r.classe),
          escapeCsvCell(r.telefone),
          escapeCsvCell(r.email),
          escapeCsvCell(r.curso),
          escapeCsvCell(r.horario),
          escapeCsvCell(r.estadoInscricao),
          escapeCsvCell(r.estadoEmail),
          escapeCsvCell(r.observacoes)
        ].join(';'));
      });

      // UTF-8 BOM para o Microsoft Excel em Português abrir acentos e colunas directamente
      var csvContent = '\uFEFF' + rows.join('\r\n');
      var blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      var dateTag = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = (filenamePrefix || 'Inscricoes_Formacao_Teologica_IADEMO') + '_' + dateTag + '.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
    }
  };

  root.IADEMO = root.IADEMO || {};
  root.IADEMO.AdminController = AdminController;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = AdminController;
  }
})(typeof window !== 'undefined' ? window : globalThis);
