/**
 * Página do Administrador — Interface de Gestão para Secretaria & Coordenação IADEMO
 */
(function () {
  'use strict';

  var state = {
    registrations: [],
    filtered: [],
    rawSettings: {},
    logs: [],
    metadata: {},
    selectedCandidate: null
  };

  function el(id) {
    return document.getElementById(id);
  }

  function showToast(msg, isError) {
    var box = el('adminToast');
    if (!box) return;
    box.textContent = msg;
    box.className = isError
      ? 'rounded-xl px-4 py-3 text-sm font-semibold shadow-sm bg-red-50 border border-red-200 text-red-800'
      : 'rounded-xl px-4 py-3 text-sm font-semibold shadow-sm bg-emerald-50 border border-emerald-200 text-emerald-900';
    box.classList.remove('hidden');
    setTimeout(function () {
      box.classList.add('hidden');
    }, 5000);
  }

  function statusBadgeClass(st) {
    switch (st) {
      case 'ADMITIDO':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'EM ANÁLISE':
        return 'bg-indigo-100 text-indigo-800 border-indigo-300';
      case 'LISTA DE ESPERA':
        return 'bg-purple-100 text-purple-800 border-purple-300';
      case 'CANCELADO':
        return 'bg-red-100 text-red-800 border-red-300';
      default:
        return 'bg-amber-100 text-amber-900 border-amber-300';
    }
  }

  function applyLogosAndLinks() {
    if (window.IADEMO && window.IADEMO.LogoData && window.IADEMO.LogoData.dataUri) {
      ['loginLogo', 'dashLogo'].forEach(function (id) {
        if (el(id)) el(id).src = window.IADEMO.LogoData.dataUri;
      });
    }
    if (window.IADEMO.ApiClient.isGasWebApp()) {
      var pubUrl = window.location.pathname;
      if (el('backToPublicLink')) el('backToPublicLink').href = pubUrl;
      if (el('openPublicPortalBtn')) el('openPublicPortalBtn').href = pubUrl;
    }
  }

  function populateFilterDropdowns() {
    var coursesSet = {};
    var schedulesSet = {};
    state.registrations.forEach(function (r) {
      if (r.curso) coursesSet[r.curso] = true;
      if (r.horario) schedulesSet[r.horario] = true;
    });

    var cSel = el('filterCurso');
    var prevC = cSel.value;
    cSel.innerHTML = '<option value="">Todos os cursos</option>';
    Object.keys(coursesSet).sort().forEach(function (c) {
      var o = document.createElement('option');
      o.value = c;
      o.textContent = c;
      cSel.appendChild(o);
    });
    cSel.value = prevC;

    var hSel = el('filterHorario');
    var prevH = hSel.value;
    hSel.innerHTML = '<option value="">Todos os horários</option>';
    Object.keys(schedulesSet).sort().forEach(function (h) {
      var o = document.createElement('option');
      o.value = h;
      o.textContent = h;
      hSel.appendChild(o);
    });
    hSel.value = prevH;
  }

  function renderKpisAndBreakdown() {
    var kpis = window.IADEMO.AdminController.computeKpis(state.registrations);
    el('kpiTotal').textContent = String(kpis.total);
    el('kpiHoje').textContent = String(kpis.hoje);
    el('kpiRegistadas').textContent = String(kpis.registadas);
    el('kpiAnalise').textContent = String(kpis.emAnalise);
    el('kpiAdmitidos').textContent = String(kpis.admitidos);

    var wrap = el('courseBreakdownBadges');
    wrap.innerHTML = '';
    var keys = Object.keys(kpis.byCourse);
    if (keys.length === 0) {
      var empty = document.createElement('span');
      empty.className = 'text-xs text-slate-400';
      empty.textContent = 'Sem inscrições registadas até ao momento.';
      wrap.appendChild(empty);
      return;
    }
    keys.forEach(function (courseName) {
      var pill = document.createElement('span');
      pill.className = 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-semibold text-navy-900';
      pill.textContent = courseName + ': ' + kpis.byCourse[courseName];
      wrap.appendChild(pill);
    });
  }

  function applyFiltersAndRenderTable() {
    var filters = {
      query: el('filterQuery').value,
      curso: el('filterCurso').value,
      horario: el('filterHorario').value,
      estado: el('filterEstado').value
    };
    state.filtered = window.IADEMO.AdminController.filterRegistrations(state.registrations, filters);
    el('filteredCountLabel').textContent = 'A mostrar ' + state.filtered.length + ' de ' + state.registrations.length + ' inscrições';

    var tbody = el('registrationsTableBody');
    tbody.innerHTML = '';

    if (state.filtered.length === 0) {
      var trEmpty = document.createElement('tr');
      var tdEmpty = document.createElement('td');
      tdEmpty.colSpan = 6;
      tdEmpty.className = 'py-10 px-4 text-center text-slate-500 text-sm';
      tdEmpty.textContent = 'Nenhuma inscrição corresponde aos critérios seleccionados.';
      trEmpty.appendChild(tdEmpty);
      tbody.appendChild(trEmpty);
      return;
    }

    state.filtered.forEach(function (r) {
      var tr = document.createElement('tr');
      tr.className = 'hover:bg-slate-50/80 transition-colors';

      // Coluna 1: ID + Data
      var tdId = document.createElement('td');
      tdId.className = 'py-3.5 px-4 whitespace-nowrap';
      var pId = document.createElement('p');
      pId.className = 'font-bold text-navy-900 text-xs sm:text-sm';
      pId.textContent = r.idInscricao;
      var pDt = document.createElement('p');
      pDt.className = 'text-[11px] text-slate-500';
      pDt.textContent = r.dataInscricao || '';
      tdId.appendChild(pId);
      tdId.appendChild(pDt);

      // Coluna 2: Candidato
      var tdName = document.createElement('td');
      tdName.className = 'py-3.5 px-4';
      var pName = document.createElement('p');
      pName.className = 'font-semibold text-slate-900';
      pName.textContent = r.nomeCompleto;
      var pMeta = document.createElement('p');
      pMeta.className = 'text-xs text-slate-500';
      pMeta.textContent = [r.sexo, r.idade ? r.idade + ' anos' : '', r.classe].filter(Boolean).join(' • ');
      tdName.appendChild(pName);
      tdName.appendChild(pMeta);

      // Coluna 3: Curso & Horário
      var tdCourse = document.createElement('td');
      tdCourse.className = 'py-3.5 px-4';
      var pCourse = document.createElement('p');
      pCourse.className = 'font-semibold text-navy-900 text-xs sm:text-sm';
      pCourse.textContent = r.curso;
      var pSched = document.createElement('p');
      pSched.className = 'text-xs text-slate-500';
      pSched.textContent = r.horario;
      tdCourse.appendChild(pCourse);
      tdCourse.appendChild(pSched);

      // Coluna 4: Contactos
      var tdContact = document.createElement('td');
      tdContact.className = 'py-3.5 px-4 text-xs';
      if (r.telefone) {
        var pTel = document.createElement('p');
        pTel.className = 'font-medium text-slate-800';
        pTel.textContent = window.IADEMO.Validators.formatMozPhoneDisplay(r.telefone);
        tdContact.appendChild(pTel);
      }
      if (r.email) {
        var pEm = document.createElement('p');
        pEm.className = 'text-slate-500 truncate max-w-[180px]';
        pEm.textContent = r.email + (r.estadoEmail ? ' (' + r.estadoEmail + ')' : '');
        tdContact.appendChild(pEm);
      }

      // Coluna 5: Estado
      var tdStatus = document.createElement('td');
      tdStatus.className = 'py-3.5 px-4 whitespace-nowrap';
      var badge = document.createElement('span');
      var st = r.estadoInscricao || 'INSCRIÇÃO REGISTADA';
      badge.className = 'inline-block px-2.5 py-1 rounded-full border text-[11px] font-bold ' + statusBadgeClass(st);
      badge.textContent = st;
      tdStatus.appendChild(badge);

      // Coluna 6: Acções
      var tdAct = document.createElement('td');
      tdAct.className = 'py-3.5 px-4 text-right whitespace-nowrap space-x-1.5';

      if (r.telefone) {
        var waLink = document.createElement('a');
        waLink.href = window.IADEMO.WhatsApp.buildAdminToCandidateLink(
          r,
          st === 'ADMITIDO' ? 'ADMISSAO' : 'CONFIRMACAO',
          state.rawSettings.SIGLA_IGREJA || 'IADEMO'
        );
        waLink.target = '_blank';
        waLink.rel = 'noopener noreferrer';
        waLink.className = 'inline-block px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold';
        waLink.textContent = 'WhatsApp';
        tdAct.appendChild(waLink);
      }

      var btnManage = document.createElement('button');
      btnManage.type = 'button';
      btnManage.className = 'px-3 py-1.5 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold';
      btnManage.textContent = 'Gerir';
      btnManage.addEventListener('click', function () {
        openCandidateModal(r);
      });
      tdAct.appendChild(btnManage);

      tr.appendChild(tdId);
      tr.appendChild(tdName);
      tr.appendChild(tdCourse);
      tr.appendChild(tdContact);
      tr.appendChild(tdStatus);
      tr.appendChild(tdAct);
      tbody.appendChild(tr);
    });
  }

  function renderSettingsForm() {
    var s = state.rawSettings || {};
    el('cfgInscricoesAbertas').value = (s.INSCRICOES_ABERTAS === 'NAO') ? 'NAO' : 'SIM';
    el('cfgAnoReferencia').value = s.ANO_REFERENCIA || new Date().getFullYear();
    el('cfgDataInicio').value = s.DATA_INICIO_INSCRICOES || '';
    el('cfgDataFim').value = s.DATA_FIM_INSCRICOES || '';
    el('cfgNomeIgreja').value = s.NOME_IGREJA || 'IADEMO — Igreja Assembleia de Deus em Moçambique';
    el('cfgNomeDepartamento').value = s.NOME_DEPARTAMENTO || 'Departamento de Formação Teológica';
    el('cfgWhatsappSecretaria').value = s.WHATSAPP_SECRETARIA || '+258843608914';
    el('cfgEmailPublico').value = s.EMAIL_INSTITUCIONAL_PUBLICO || '';
    el('cfgEmailActivo').value = s.EMAIL_CONFIRMACAO_ACTIVO || 'SIM';
    el('cfgNomeRemetente').value = s.NOME_REMETENTE_EMAIL || 'IADEMO | Formação Teológica';
    el('cfgSendAsAlias').value = s.SEND_AS_ALIAS || '';
    el('cfgMensagemEncerramento').value = s.MENSAGEM_ENCERRAMENTO || '';

    var toLines = function (pipeStr, fallbackArr) {
      if (!pipeStr) return (fallbackArr || []).join('\n');
      return String(pipeStr).split('|').map(function (x) { return x.trim(); }).filter(Boolean).join('\n');
    };

    var defCfg = window.IADEMO.Config.DEFAULT_PUBLIC_CONFIG;
    el('cfgCursos').value = toLines(s.CURSOS_DISPONIVEIS, defCfg.cursos.map(function (c) { return c.nome; }));
    el('cfgClasses').value = toLines(s.CLASSES_DISPONIVEIS, defCfg.classes);
    el('cfgHorarios').value = toLines(s.HORARIOS_DISPONIVEIS, defCfg.horarios.map(function (h) { return h.valor; }));

    var aliases = (state.metadata && state.metadata.gmailAliases) || [];
    if (aliases.length > 0) {
      el('detectedAliasesHint').textContent = 'Aliases detectados no Gmail: ' + aliases.join(', ');
    } else {
      el('detectedAliasesHint').textContent = 'Nenhum alias Send-As adicional detectado ainda na conta Google.';
    }
  }

  function renderLogsAndLinks() {
    var meta = state.metadata || {};
    var sheetLink = el('privateSheetLink');
    var driveLink = el('privateDriveLink');

    if (meta.spreadsheetUrl) {
      sheetLink.href = meta.spreadsheetUrl;
      sheetLink.classList.remove('opacity-50', 'pointer-events-none');
    } else {
      sheetLink.href = '#';
      sheetLink.classList.add('opacity-50', 'pointer-events-none');
    }

    if (meta.driveFolderUrl) {
      driveLink.href = meta.driveFolderUrl;
      driveLink.classList.remove('opacity-50', 'pointer-events-none');
    } else {
      driveLink.href = '#';
      driveLink.classList.add('opacity-50', 'pointer-events-none');
    }

    var tbody = el('logsTableBody');
    tbody.innerHTML = '';
    var list = state.logs || [];
    if (list.length === 0) {
      var tr0 = document.createElement('tr');
      var td0 = document.createElement('td');
      td0.colSpan = 4;
      td0.className = 'py-6 px-4 text-center text-slate-400';
      td0.textContent = 'Sem registos de log disponíveis.';
      tr0.appendChild(td0);
      tbody.appendChild(tr0);
      return;
    }

    list.forEach(function (item) {
      var tr = document.createElement('tr');
      [item.dataHora, item.operacao, item.alvo, item.detalhes].forEach(function (val) {
        var td = document.createElement('td');
        td.className = 'py-2.5 px-4 text-slate-700';
        td.textContent = val || '—';
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
  }

  function openCandidateModal(candidate) {
    state.selectedCandidate = candidate;
    el('modalCandidateTitle').textContent = candidate.idInscricao + ' — ' + candidate.nomeCompleto;

    var details = el('modalCandidateDetails');
    details.innerHTML = '';
    var pairs = [
      ['Data de Registo', candidate.dataInscricao],
      ['Sexo / Idade', (candidate.sexo || '—') + ' • ' + (candidate.idade || '—') + ' anos'],
      ['Classe / Nível', candidate.classe || '—'],
      ['Curso', candidate.curso || '—'],
      ['Horário', candidate.horario || '—'],
      ['Telefone', candidate.telefone ? window.IADEMO.Validators.formatMozPhoneDisplay(candidate.telefone) : 'Não informado'],
      ['Email', candidate.email || 'Não informado'],
      ['Estado Email', candidate.estadoEmail || '—']
    ];

    pairs.forEach(function (pair) {
      var div = document.createElement('div');
      var dt = document.createElement('p');
      dt.className = 'text-[11px] font-bold text-slate-500 uppercase';
      dt.textContent = pair[0];
      var dd = document.createElement('p');
      dd.className = 'font-semibold text-slate-900';
      dd.textContent = pair[1];
      div.appendChild(dt);
      div.appendChild(dd);
      details.appendChild(div);
    });

    el('modalStatusSelect').value = candidate.estadoInscricao || 'INSCRIÇÃO REGISTADA';
    el('modalObservacoes').value = candidate.observacoes || '';

    var driveBtn = el('modalDrivePdfLink');
    if (candidate.pdfLinkPrivado) {
      driveBtn.href = candidate.pdfLinkPrivado;
      driveBtn.classList.remove('hidden');
    } else {
      driveBtn.classList.add('hidden');
    }

    el('modalResendEmailBtn').disabled = !candidate.email;
    el('modalResendEmailBtn').classList.toggle('opacity-50', !candidate.email);

    var waBox = el('modalWhatsappBox');
    if (candidate.telefone) {
      var sigla = state.rawSettings.SIGLA_IGREJA || 'IADEMO';
      el('waTplConfirm').href = window.IADEMO.WhatsApp.buildAdminToCandidateLink(candidate, 'CONFIRMACAO', sigla);
      el('waTplAdmit').href = window.IADEMO.WhatsApp.buildAdminToCandidateLink(candidate, 'ADMISSAO', sigla);
      el('waTplStart').href = window.IADEMO.WhatsApp.buildAdminToCandidateLink(candidate, 'INICIO_AULAS', sigla);
      el('waTplFix').href = window.IADEMO.WhatsApp.buildAdminToCandidateLink(candidate, 'REGULARIZACAO', sigla);
      waBox.classList.remove('hidden');
    } else {
      waBox.classList.add('hidden');
    }

    el('candidateModal').classList.remove('hidden');
  }

  function hydrateDashboard(data) {
    state.registrations = (data && data.registrations) || [];
    state.rawSettings = (data && data.settings) || {};
    state.logs = (data && data.logs) || [];
    state.metadata = (data && data.metadata) || {};

    if (state.metadata.operatorLabel) {
      el('adminIdentityBadge').textContent = 'Sessão Autorizada • ' + state.metadata.operatorLabel;
    }

    populateFilterDropdowns();
    renderKpisAndBreakdown();
    applyFiltersAndRenderTable();
    renderSettingsForm();
    renderLogsAndLinks();

    el('adminLoginScreen').classList.add('hidden');
    el('adminDashboardWrap').classList.remove('hidden');
  }

  function bindEvents() {
    // Login
    el('adminLoginForm').addEventListener('submit', function (ev) {
      ev.preventDefault();
      el('loginAlert').classList.add('hidden');
      el('loginSubmitBtn').disabled = true;
      el('loginSubmitBtn').textContent = 'A verificar credenciais...';

      window.IADEMO.AdminController.loginWithPin(el('adminPinInput').value)
        .then(function (res) {
          el('loginSubmitBtn').disabled = false;
          el('loginSubmitBtn').textContent = 'Entrar no Painel Administrativo';
          if (!res || !res.ok) {
            el('loginAlert').textContent = (res && res.message) || 'PIN inválido ou acesso não autorizado.';
            el('loginAlert').classList.remove('hidden');
            return;
          }
          el('adminPinInput').value = '';
          hydrateDashboard(res.data);
        })
        .catch(function (err) {
          el('loginSubmitBtn').disabled = false;
          el('loginSubmitBtn').textContent = 'Entrar no Painel Administrativo';
          el('loginAlert').textContent = err.message || 'Erro de comunicação.';
          el('loginAlert').classList.remove('hidden');
        });
    });

    // Logout & Refresh
    el('logoutBtn').addEventListener('click', function () {
      window.IADEMO.AdminController.logout().then(function () {
        el('adminDashboardWrap').classList.add('hidden');
        el('adminLoginScreen').classList.remove('hidden');
      });
    });

    el('refreshDataBtn').addEventListener('click', function () {
      window.IADEMO.AdminController.fetchDashboardData().then(function (res) {
        if (res && res.ok) {
          hydrateDashboard(res.data);
          showToast('Dados actualizados com sucesso.', false);
        } else {
          showToast((res && res.message) || 'Sessão expirada.', true);
        }
      });
    });

    // Navegação por Abas
    document.querySelectorAll('.admin-tab-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var targetId = btn.dataset.tab;
        ['tab-inscricoes', 'tab-configuracoes', 'tab-logs'].forEach(function (secId) {
          el(secId).classList.toggle('hidden', secId !== targetId);
        });
        document.querySelectorAll('.admin-tab-btn').forEach(function (b) {
          var active = b.dataset.tab === targetId;
          b.className = active
            ? 'admin-tab-btn px-4 py-2.5 rounded-t-lg bg-slate-100 text-navy-900 font-bold text-xs sm:text-sm'
            : 'admin-tab-btn px-4 py-2.5 rounded-t-lg text-slate-200 hover:bg-white/10 font-semibold text-xs sm:text-sm';
        });
      });
    });

    // Filtros e Pesquisa
    ['filterQuery', 'filterCurso', 'filterHorario', 'filterEstado'].forEach(function (fid) {
      el(fid).addEventListener('input', applyFiltersAndRenderTable);
      el(fid).addEventListener('change', applyFiltersAndRenderTable);
    });

    el('clearFiltersBtn').addEventListener('click', function () {
      el('filterQuery').value = '';
      el('filterCurso').value = '';
      el('filterHorario').value = '';
      el('filterEstado').value = '';
      applyFiltersAndRenderTable();
    });

    el('exportCsvBtn').addEventListener('click', function () {
      window.IADEMO.AdminController.exportToCsv(state.filtered, 'Pauta_Inscricoes_IADEMO');
    });

    // Guardar Configurações
    el('settingsForm').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var joinPipe = function (txt) {
        return String(txt || '')
          .split(/\r?\n/)
          .map(function (x) { return x.trim(); })
          .filter(Boolean)
          .join(' | ');
      };

      var settingsPayload = {
        INSCRICOES_ABERTAS: el('cfgInscricoesAbertas').value,
        ANO_REFERENCIA: el('cfgAnoReferencia').value.trim(),
        DATA_INICIO_INSCRICOES: el('cfgDataInicio').value.trim(),
        DATA_FIM_INSCRICOES: el('cfgDataFim').value.trim(),
        NOME_IGREJA: el('cfgNomeIgreja').value.trim(),
        NOME_DEPARTAMENTO: el('cfgNomeDepartamento').value.trim(),
        WHATSAPP_SECRETARIA: el('cfgWhatsappSecretaria').value.trim(),
        EMAIL_INSTITUCIONAL_PUBLICO: el('cfgEmailPublico').value.trim(),
        EMAIL_CONFIRMACAO_ACTIVO: el('cfgEmailActivo').value,
        NOME_REMETENTE_EMAIL: el('cfgNomeRemetente').value.trim(),
        SEND_AS_ALIAS: el('cfgSendAsAlias').value.trim(),
        CURSOS_DISPONIVEIS: joinPipe(el('cfgCursos').value),
        CLASSES_DISPONIVEIS: joinPipe(el('cfgClasses').value),
        HORARIOS_DISPONIVEIS: joinPipe(el('cfgHorarios').value),
        MENSAGEM_ENCERRAMENTO: el('cfgMensagemEncerramento').value.trim()
      };

      el('saveSettingsBtn').disabled = true;
      window.IADEMO.AdminController.saveSettings(settingsPayload).then(function (res) {
        el('saveSettingsBtn').disabled = false;
        if (res && res.ok) {
          state.rawSettings = Object.assign({}, state.rawSettings, settingsPayload);
          showToast('Configurações guardadas e publicadas com sucesso!', false);
        } else {
          showToast((res && res.message) || 'Erro ao guardar configurações.', true);
        }
      });
    });

    // Modal do Candidato
    el('closeModalBtn').addEventListener('click', function () {
      el('candidateModal').classList.add('hidden');
    });

    el('saveCandidateStatusBtn').addEventListener('click', function () {
      if (!state.selectedCandidate) return;
      var id = state.selectedCandidate.idInscricao;
      var newSt = el('modalStatusSelect').value;
      var obs = el('modalObservacoes').value;

      el('saveCandidateStatusBtn').disabled = true;
      window.IADEMO.AdminController.updateRegistrationStatus(id, newSt, obs).then(function (res) {
        el('saveCandidateStatusBtn').disabled = false;
        if (res && res.ok) {
          state.selectedCandidate.estadoInscricao = newSt;
          state.selectedCandidate.observacoes = obs;
          renderKpisAndBreakdown();
          applyFiltersAndRenderTable();
          el('candidateModal').classList.add('hidden');
          showToast('Estado da inscrição ' + id + ' actualizado para ' + newSt + '.', false);
        } else {
          showToast((res && res.message) || 'Não foi possível actualizar o estado.', true);
        }
      });
    });

    el('modalDownloadPdfBtn').addEventListener('click', function () {
      if (!state.selectedCandidate) return;
      var customCfg = window.IADEMO.Config.cloneDefaultConfig();
      if (state.rawSettings.NOME_IGREJA) customCfg.instituicao.nomeIgreja = state.rawSettings.NOME_IGREJA;
      if (state.rawSettings.NOME_DEPARTAMENTO) customCfg.instituicao.departamento = state.rawSettings.NOME_DEPARTAMENTO;
      window.IADEMO.PdfManager.downloadReceipt(state.selectedCandidate, customCfg);
    });

    el('modalResendEmailBtn').addEventListener('click', function () {
      if (!state.selectedCandidate || !state.selectedCandidate.email) return;
      el('modalResendEmailBtn').disabled = true;
      window.IADEMO.AdminController.resendConfirmationEmail(state.selectedCandidate.idInscricao)
        .then(function (res) {
          el('modalResendEmailBtn').disabled = false;
          if (res && res.ok) {
            state.selectedCandidate.estadoEmail = (res.data && res.data.estadoEmail) || 'ENVIADO';
            applyFiltersAndRenderTable();
            showToast(res.message || 'Email reenviado com sucesso.', false);
          } else {
            showToast((res && res.message) || 'Falha ao reenviar email.', true);
          }
        });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    applyLogosAndLinks();
    bindEvents();

    // Tentar sessão automática (proprietário Google Apps Script ou token activo em sessionStorage)
    window.IADEMO.AdminController.checkAutoSession().then(function (res) {
      if (res && res.ok && res.data) {
        hydrateDashboard(res.data);
      }
    });
  });
})();
