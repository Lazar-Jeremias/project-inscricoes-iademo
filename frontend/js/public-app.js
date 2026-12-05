/**
 * Portal Público — Ligação de Interface DOM com Controladores e Módulos (Clean Architecture)
 */
(function () {
  'use strict';

  var state = {
    config: window.IADEMO.Config.cloneDefaultConfig(),
    lastConfirmedRegistration: null
  };

  function el(id) {
    return document.getElementById(id);
  }

  function applyEmbeddedLogos() {
    if (!window.IADEMO || !window.IADEMO.LogoData || !window.IADEMO.LogoData.dataUri) return;
    var uri = window.IADEMO.LogoData.dataUri;
    ['headerLogo', 'heroCardLogo', 'footerLogo'].forEach(function (imgId) {
      var img = el(imgId);
      if (img) img.src = uri;
    });
  }

  function updateAdminLinkForGas() {
    var link = el('adminPortalLink');
    if (!link) return;
    if (window.IADEMO.ApiClient.isGasWebApp()) {
      link.href = '?page=admin';
    }
  }

  function renderInstitutionalTexts(cfg) {
    var inst = cfg.instituicao || {};
    if (el('headerChurchName')) el('headerChurchName').textContent = inst.nomeIgreja || 'IADEMO';
    if (el('footerChurchName')) el('footerChurchName').textContent = inst.nomeIgreja || 'IADEMO';
    if (el('headerDeptName')) el('headerDeptName').textContent = inst.departamento || 'Departamento de Formação Teológica';
    if (el('heroYear')) el('heroYear').textContent = String(inst.anoReferencia || new Date().getFullYear());
    if (el('contactLocation')) el('contactLocation').textContent = inst.localizacao || '';

    var waFormatted = inst.whatsappFormatado || window.IADEMO.Validators.formatMozPhoneDisplay(inst.whatsappSecretaria || '+258843608914');
    var waInquiryUrl = window.IADEMO.WhatsApp.buildPublicInquiryLink(inst.whatsappSecretaria, inst.sigla);

    if (el('contactWhatsappNumber')) el('contactWhatsappNumber').textContent = waFormatted;
    if (el('contactWhatsappBtn')) el('contactWhatsappBtn').href = waInquiryUrl;
    if (el('closedWhatsappBtn')) el('closedWhatsappBtn').href = waInquiryUrl;

    if (inst.emailInstitucionalPublico) {
      el('contactPublicEmail').textContent = inst.emailInstitucionalPublico;
      el('contactPublicEmailWrap').classList.remove('hidden');
    } else {
      el('contactPublicEmailWrap').classList.add('hidden');
    }

    var isOpen = window.IADEMO.RegistrationController.isRegistrationWindowOpen(cfg);
    if (!isOpen) {
      el('heroStatusDot').className = 'w-2.5 h-2.5 rounded-full bg-amber-400';
      el('heroCycleBadge').textContent = 'Inscrições Encerradas • Ciclo ' + (inst.anoReferencia || '');
      el('registrationFormCard').classList.add('hidden');
      el('closedRegistrationsMessage').textContent = cfg.inscricoes.mensagemEncerramento;
      el('closedRegistrationsCard').classList.remove('hidden');
    } else {
      el('heroStatusDot').className = 'w-2.5 h-2.5 rounded-full bg-emerald-400';
      el('heroCycleBadge').textContent = 'Inscrições Abertas • Ciclo Formativo ' + (inst.anoReferencia || '');
      el('closedRegistrationsCard').classList.add('hidden');
      if (!state.lastConfirmedRegistration) {
        el('registrationFormCard').classList.remove('hidden');
      }
    }
  }

  function renderCourses(cfg) {
    var grid = el('coursesGrid');
    var select = el('curso');
    if (!grid || !select) return;

    grid.innerHTML = '';
    var currentVal = select.value;
    select.innerHTML = '<option value="">Seleccione o curso...</option>';

    (cfg.cursos || []).forEach(function (curso) {
      // Popular select
      var opt = document.createElement('option');
      opt.value = curso.nome;
      opt.textContent = curso.nome;
      select.appendChild(opt);

      // Criar card
      var card = document.createElement('article');
      card.className = 'bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between';

      var top = document.createElement('div');
      top.className = 'space-y-3';

      var cat = document.createElement('span');
      cat.className = 'inline-block px-3 py-1 rounded-full bg-gold-50 text-gold-600 border border-gold-100 text-xs font-bold';
      cat.textContent = curso.categoria || 'Formação Teológica';

      var title = document.createElement('h3');
      title.className = 'font-institutional text-lg font-bold text-navy-900';
      title.textContent = curso.nome;

      var desc = document.createElement('p');
      desc.className = 'text-sm text-slate-600 leading-relaxed';
      desc.textContent = curso.resumo || '';

      top.appendChild(cat);
      top.appendChild(title);
      top.appendChild(desc);

      var bottom = document.createElement('div');
      bottom.className = 'pt-5 mt-5 border-t border-slate-100 flex items-center justify-between gap-2';

      var level = document.createElement('span');
      level.className = 'text-xs text-slate-500';
      level.textContent = curso.nivelRecomendado || '';

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'text-xs font-bold text-navy-900 hover:text-gold-600 shrink-0';
      btn.textContent = 'Inscrever neste curso →';
      btn.addEventListener('click', function () {
        select.value = curso.nome;
        clearFieldError('curso');
        var formSec = el('inscricao');
        if (formSec) formSec.scrollIntoView({ behavior: 'smooth' });
      });

      bottom.appendChild(level);
      bottom.appendChild(btn);

      card.appendChild(top);
      card.appendChild(bottom);
      grid.appendChild(card);
    });

    if (currentVal) select.value = currentVal;
  }

  function renderClasses(cfg) {
    var select = el('classe');
    if (!select) return;
    var currentVal = select.value;
    select.innerHTML = '<option value="">Seleccione o seu nível...</option>';

    (cfg.classes || []).forEach(function (cl) {
      var opt = document.createElement('option');
      opt.value = cl;
      opt.textContent = cl;
      select.appendChild(opt);
    });

    if (currentVal) select.value = currentVal;
  }

  function renderSchedules(cfg) {
    var showcase = el('schedulesShowcase');
    var cardsWrap = el('scheduleCardsContainer');
    var hiddenInput = el('horario');
    if (!cardsWrap || !hiddenInput) return;

    if (showcase) showcase.innerHTML = '';
    cardsWrap.innerHTML = '';

    (cfg.horarios || []).forEach(function (h, idx) {
      // Secção informativa 4
      if (showcase) {
        var infoCard = document.createElement('div');
        infoCard.className = 'rounded-2xl border border-slate-200 bg-slate-50/70 p-6 flex items-start gap-4';
        var badge = document.createElement('div');
        badge.className = 'w-12 h-12 rounded-xl bg-navy-900 text-gold-400 font-extrabold flex items-center justify-center shrink-0 text-sm';
        badge.textContent = idx === 0 ? 'OP. A' : 'OP. B';
        var txtWrap = document.createElement('div');
        var hTitle = document.createElement('h3');
        hTitle.className = 'font-bold text-lg text-navy-900';
        hTitle.textContent = h.titulo;
        var hPeriod = document.createElement('p');
        hPeriod.className = 'text-gold-600 font-bold text-sm mt-0.5';
        hPeriod.textContent = h.periodo;
        var hDet = document.createElement('p');
        hDet.className = 'text-slate-600 text-xs sm:text-sm mt-1';
        hDet.textContent = h.detalhe || '';
        txtWrap.appendChild(hTitle);
        txtWrap.appendChild(hPeriod);
        txtWrap.appendChild(hDet);
        infoCard.appendChild(badge);
        infoCard.appendChild(txtWrap);
        showcase.appendChild(infoCard);
      }

      // Card seleccionável no formulário
      var cardBtn = document.createElement('div');
      cardBtn.setAttribute('role', 'radio');
      cardBtn.setAttribute('aria-checked', hiddenInput.value === h.valor ? 'true' : 'false');
      cardBtn.setAttribute('tabindex', '0');
      cardBtn.dataset.scheduleValue = h.valor;
      cardBtn.className = 'selectable-card rounded-xl border-2 border-slate-200 bg-slate-50/60 p-4 flex items-start justify-between gap-3' +
        (hiddenInput.value === h.valor ? ' is-selected' : '');

      var left = document.createElement('div');
      var optTag = document.createElement('span');
      optTag.className = 'text-[11px] font-extrabold uppercase tracking-wider text-gold-600';
      optTag.textContent = 'Opção ' + String.fromCharCode(65 + idx);
      var cTitle = document.createElement('p');
      cTitle.className = 'font-bold text-navy-900 text-base mt-0.5';
      cTitle.textContent = h.titulo;
      var cTime = document.createElement('p');
      cTime.className = 'text-sm text-slate-700 font-medium mt-0.5';
      cTime.textContent = h.periodo;
      left.appendChild(optTag);
      left.appendChild(cTitle);
      left.appendChild(cTime);

      var indicator = document.createElement('span');
      indicator.className = 'schedule-check w-6 h-6 rounded-full border-2 border-slate-300 flex items-center justify-center text-xs font-bold shrink-0 mt-1';
      indicator.textContent = hiddenInput.value === h.valor ? '✓' : '';

      cardBtn.appendChild(left);
      cardBtn.appendChild(indicator);

      function selectThisSchedule() {
        hiddenInput.value = h.valor;
        Array.prototype.forEach.call(cardsWrap.children, function (sibling) {
          var active = sibling.dataset.scheduleValue === h.valor;
          sibling.classList.toggle('is-selected', active);
          sibling.setAttribute('aria-checked', active ? 'true' : 'false');
          var chk = sibling.querySelector('.schedule-check');
          if (chk) {
            chk.textContent = active ? '✓' : '';
            chk.className = active
              ? 'schedule-check w-6 h-6 rounded-full bg-gold-500 border-2 border-gold-500 text-navy-950 flex items-center justify-center text-xs font-bold shrink-0 mt-1'
              : 'schedule-check w-6 h-6 rounded-full border-2 border-slate-300 flex items-center justify-center text-xs font-bold shrink-0 mt-1';
          }
        });
        clearFieldError('horario');
      }

      cardBtn.addEventListener('click', selectThisSchedule);
      cardBtn.addEventListener('keydown', function (ev) {
        if (ev.key === ' ' || ev.key === 'Enter') {
          ev.preventDefault();
          selectThisSchedule();
        }
      });

      cardsWrap.appendChild(cardBtn);
    });
  }

  function renderFaq(cfg) {
    var wrap = el('faqContainer');
    if (!wrap) return;
    wrap.innerHTML = '';

    (cfg.perguntasFrequentes || []).forEach(function (item) {
      var details = document.createElement('details');
      details.className = 'group bg-slate-50 border border-slate-200 rounded-xl p-5 open:bg-white open:shadow-sm transition-all';

      var summary = document.createElement('summary');
      summary.className = 'font-bold text-navy-900 cursor-pointer list-none flex items-center justify-between gap-4 text-sm sm:text-base';
      var qSpan = document.createElement('span');
      qSpan.textContent = item.pergunta;
      var plus = document.createElement('span');
      plus.className = 'text-gold-600 font-extrabold text-xl group-open:rotate-45 transition-transform';
      plus.textContent = '+';
      summary.appendChild(qSpan);
      summary.appendChild(plus);

      var ans = document.createElement('p');
      ans.className = 'mt-3 pt-3 border-t border-slate-100 text-sm text-slate-600 leading-relaxed';
      ans.textContent = item.resposta;

      details.appendChild(summary);
      details.appendChild(ans);
      wrap.appendChild(details);
    });
  }

  function showFieldError(field, msg) {
    var errEl = el('err-' + field);
    var inputEl = el(field);
    if (errEl) {
      errEl.textContent = msg;
      errEl.classList.remove('hidden');
    }
    if (inputEl && inputEl.type !== 'hidden' && inputEl.type !== 'checkbox') {
      inputEl.classList.add('field-error');
    }
  }

  function clearFieldError(field) {
    var errEl = el('err-' + field);
    var inputEl = el(field);
    if (errEl) {
      errEl.textContent = '';
      errEl.classList.add('hidden');
    }
    if (inputEl) {
      inputEl.classList.remove('field-error');
    }
  }

  function clearAllErrors() {
    ['nomeCompleto', 'sexo', 'idade', 'classe', 'telefone', 'email', 'curso', 'horario', 'consentimento'].forEach(clearFieldError);
    var alertBox = el('formGlobalAlert');
    if (alertBox) {
      alertBox.textContent = '';
      alertBox.classList.add('hidden');
    }
  }

  function setSubmittingUI(busy) {
    var btn = el('submitBtn');
    var spinner = el('submitBtnSpinner');
    var txt = el('submitBtnText');
    if (!btn) return;
    btn.disabled = busy;
    if (spinner) spinner.classList.toggle('hidden', !busy);
    if (txt) txt.textContent = busy ? 'A REGISTAR INSCRIÇÃO...' : 'CONFIRMAR INSCRIÇÃO';
  }

  function collectFormData() {
    return {
      nomeCompleto: el('nomeCompleto').value,
      sexo: el('sexo').value,
      idade: el('idade').value,
      classe: el('classe').value,
      telefone: el('telefone').value,
      email: el('email').value,
      curso: el('curso').value,
      horario: el('horario').value,
      consentimento: el('consentimento').checked,
      website_url: el('website_url').value
    };
  }

  function presentSuccessScreen(regData) {
    state.lastConfirmedRegistration = regData;

    el('resIdInscricao').textContent = regData.idInscricao;
    el('resDataHora').textContent = 'Registado em: ' + (regData.dataInscricao || new Date().toLocaleString('pt-PT'));
    el('resNome').textContent = regData.nomeCompleto;
    var contacts = [];
    if (regData.telefone) contacts.push(window.IADEMO.Validators.formatMozPhoneDisplay(regData.telefone));
    if (regData.email) contacts.push(regData.email);
    el('resContacto').textContent = contacts.join(' • ') || '—';
    el('resCurso').textContent = regData.curso;
    el('resHorario').textContent = regData.horario;

    var emailNotice = el('resEmailNotice');
    if (regData.email) {
      if (regData.estadoEmail === 'ENVIADO') {
        emailNotice.textContent = 'Enviámos também uma cópia deste comprovativo para o email ' + regData.email + '.';
      } else {
        emailNotice.textContent = 'A sua inscrição está segura e registada. Caso o email demore a chegar, utilize o comprovativo em PDF descarregado abaixo.';
      }
      emailNotice.classList.remove('hidden');
    } else {
      emailNotice.classList.add('hidden');
    }

    var inst = state.config.instituicao || {};
    var waConfirmUrl = window.IADEMO.WhatsApp.buildPostRegistrationToSecretariatLink(
      regData,
      inst.whatsappSecretaria,
      inst.sigla
    );
    el('sendWhatsappConfirmBtn').href = waConfirmUrl;

    el('registrationFormCard').classList.add('hidden');
    el('successCard').classList.remove('hidden');
    el('inscricao').scrollIntoView({ behavior: 'smooth' });

    // Download imediato automático do PDF oficial
    try {
      window.IADEMO.PdfManager.downloadReceipt(regData, state.config);
    } catch (pdfErr) {
      console.warn('Download automático do PDF requer clique manual:', pdfErr);
    }
  }

  function bindEvents() {
    var menuBtn = el('mobileMenuBtn');
    var mobileMenu = el('mobileMenu');
    if (menuBtn && mobileMenu) {
      menuBtn.addEventListener('click', function () {
        var hidden = mobileMenu.classList.toggle('hidden');
        menuBtn.setAttribute('aria-expanded', hidden ? 'false' : 'true');
      });
      mobileMenu.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function () {
          mobileMenu.classList.add('hidden');
          menuBtn.setAttribute('aria-expanded', 'false');
        });
      });
    }

    // Limpeza de erro ao interagir com campos
    ['nomeCompleto', 'sexo', 'idade', 'classe', 'telefone', 'email', 'curso', 'consentimento'].forEach(function (f) {
      var input = el(f);
      if (!input) return;
      input.addEventListener('input', function () { clearFieldError(f); });
      input.addEventListener('change', function () { clearFieldError(f); });
    });

    // Submissão do formulário
    var form = el('registrationForm');
    if (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        clearAllErrors();

        var draft = collectFormData();
        var check = window.IADEMO.RegistrationController.validateDraft(draft, state.config);
        if (!check.valid) {
          Object.keys(check.errors).forEach(function (key) {
            if (key !== 'contacto') showFieldError(key, check.errors[key]);
          });
          var globalBox = el('formGlobalAlert');
          globalBox.textContent = check.firstError;
          globalBox.classList.remove('hidden');

          var firstFieldKey = Object.keys(check.errors)[0];
          var focusTarget = el(firstFieldKey === 'contacto' ? 'telefone' : firstFieldKey);
          if (focusTarget && typeof focusTarget.focus === 'function') focusTarget.focus();
          return;
        }

        setSubmittingUI(true);
        window.IADEMO.RegistrationController.submit(draft, state.config)
          .then(function (res) {
            setSubmittingUI(false);
            if (!res || !res.ok) {
              if (res && res.errors) {
                Object.keys(res.errors).forEach(function (k) {
                  if (k !== 'contacto') showFieldError(k, res.errors[k]);
                });
              }
              var alertBox = el('formGlobalAlert');
              alertBox.textContent = (res && res.message) || 'Não foi possível concluir a inscrição.';
              alertBox.classList.remove('hidden');
              alertBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
              return;
            }
            presentSuccessScreen(res.data);
          });
      });
    }

    // Botões de PDF & Nova Inscrição
    el('downloadPdfAgainBtn').addEventListener('click', function () {
      if (state.lastConfirmedRegistration) {
        window.IADEMO.PdfManager.downloadReceipt(state.lastConfirmedRegistration, state.config);
      }
    });

    el('printReceiptBtn').addEventListener('click', function () {
      if (state.lastConfirmedRegistration) {
        window.IADEMO.PdfManager.printReceipt(state.lastConfirmedRegistration, state.config);
      }
    });

    el('newRegistrationBtn').addEventListener('click', function () {
      state.lastConfirmedRegistration = null;
      el('registrationForm').reset();
      el('horario').value = '';
      renderSchedules(state.config);
      clearAllErrors();
      el('successCard').classList.add('hidden');
      el('registrationFormCard').classList.remove('hidden');
      el('inscricao').scrollIntoView({ behavior: 'smooth' });
    });
  }

  function renderAll() {
    renderInstitutionalTexts(state.config);
    renderCourses(state.config);
    renderClasses(state.config);
    renderSchedules(state.config);
    renderFaq(state.config);
  }

  document.addEventListener('DOMContentLoaded', function () {
    applyEmbeddedLogos();
    updateAdminLinkForGas();
    renderAll();
    bindEvents();

    // Sincronizar configuração dinâmica vinda da folha CONFIGURACOES
    window.IADEMO.RegistrationController.loadPublicConfiguration().then(function (result) {
      if (result && result.config) {
        state.config = result.config;
        renderAll();
      }
    });
  });
})();
