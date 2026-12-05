/**
 * Camada MANAGE_PDF — Gerador Institucional de Comprovativos PDF no Navegador (jsPDF)
 * Produz ficheiro A4 vertical: Comprovativo_TEO-AAAA-NNNN.pdf
 * Suporta: Download automático, Descarregar novamente e Imprimir.
 * Regra de Privacidade: NUNCA inclui emails pessoais técnicos da conta administradora.
 */
(function (root) {
  'use strict';

  function resolveJsPdfConstructor() {
    if (typeof window !== 'undefined') {
      if (window.jspdf && window.jspdf.jsPDF) return window.jspdf.jsPDF;
      if (window.jsPDF) return window.jsPDF;
    }
    return null;
  }

  function formatDateTimePt(isoOrText) {
    if (!isoOrText) {
      var now = new Date();
      return now.toLocaleDateString('pt-PT') + ' às ' + now.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
    }
    var parsed = new Date(isoOrText);
    if (isNaN(parsed.getTime())) {
      return String(isoOrText);
    }
    return parsed.toLocaleDateString('pt-PT') + ' às ' + parsed.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
  }

  /**
   * Constrói a instância jsPDF do comprovativo institucional A4
   */
  function createReceiptDocument(registration, config) {
    var JsPDF = resolveJsPdfConstructor();
    if (!JsPDF) {
      throw new Error('Biblioteca jsPDF não carregada. Verifique a ligação à internet ou utilize a opção Imprimir.');
    }

    var r = registration || {};
    var cfg = (config && config.instituicao)
      ? config
      : ((root.IADEMO && root.IADEMO.Config && root.IADEMO.Config.DEFAULT_PUBLIC_CONFIG) || {});
    var inst = cfg.instituicao || {};
    var inscCfg = cfg.inscricoes || {};
    var logoObj = (root.IADEMO && root.IADEMO.LogoData) || null;

    var doc = new JsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    // Paleta Institucional
    var NAVY = [15, 41, 66];       // #0F2942
    var GOLD = [197, 155, 39];     // #C59B27
    var SLATE = [51, 65, 85];      // #334155
    var MUTED = [100, 116, 139];   // #64748B
    var LIGHT_BG = [248, 250, 252];// #F8FAFC
    var GREEN_BG = [220, 252, 231];// #DCFCE7
    var GREEN_TX = [21, 128, 61];  // #15803D

    // Moldura externa subtil
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.35);
    doc.rect(12, 12, 186, 273);

    // Faixa superior Azul-Marinho + Filete Dourado
    doc.setFillColor(NAVY[0], NAVY[1], NAVY[2]);
    doc.rect(12, 12, 186, 38, 'F');
    doc.setFillColor(GOLD[0], GOLD[1], GOLD[2]);
    doc.rect(12, 50, 186, 2.2, 'F');

    // Fundo branco arredondado para o Logotipo oficial da IADEMO
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(18, 16, 26, 30, 2, 2, 'F');

    if (logoObj && logoObj.dataUri) {
      try {
        var boxW = 22;
        var boxH = 26;
        var ratio = logoObj.aspectRatio || 0.78;
        var drawW = boxW;
        var drawH = drawW / ratio;
        if (drawH > boxH) {
          drawH = boxH;
          drawW = drawH * ratio;
        }
        var offsetX = 18 + (26 - drawW) / 2;
        var offsetY = 16 + (30 - drawH) / 2;
        doc.addImage(logoObj.dataUri, 'PNG', offsetX, offsetY, drawW, drawH);
      } catch (imgErr) {
        // Continua sem bloquear caso algum navegador antigo falhe no addImage
      }
    }

    // Textos do Cabeçalho Institucional
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13.5);
    var churchName = String(inst.nomeIgreja || 'IADEMO — Igreja Assembleia de Deus em Moçambique');
    doc.text(churchName, 50, 25, { maxWidth: 142 });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(241, 245, 249);
    doc.text(String(inst.departamento || 'Departamento de Formação Teológica'), 50, 34);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(253, 224, 71);
    doc.text('COMPROVATIVO DE INSCRIÇÃO', 50, 43);

    // Bloco de Identificação Principal e Estado
    doc.setFillColor(LIGHT_BG[0], LIGHT_BG[1], LIGHT_BG[2]);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(18, 59, 174, 26, 2, 2, 'FD');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
    doc.text('NÚMERO DE INSCRIÇÃO', 24, 66);
    doc.text('DATA E HORA DO REGISTO', 92, 66);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(NAVY[0], NAVY[1], NAVY[2]);
    var idInscricao = String(r.idInscricao || 'TEO-0000-0000');
    doc.text(idInscricao, 24, 75);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(SLATE[0], SLATE[1], SLATE[2]);
    doc.text(formatDateTimePt(r.dataInscricao), 92, 74.5);

    // Selo de Estado (INSCRIÇÃO REGISTADA)
    var estadoLabel = String(r.estadoInscricao || 'INSCRIÇÃO REGISTADA').toUpperCase();
    doc.setFillColor(GREEN_BG[0], GREEN_BG[1], GREEN_BG[2]);
    doc.setDrawColor(134, 239, 172);
    doc.roundedRect(138, 64, 49, 14, 2, 2, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(GREEN_TX[0], GREEN_TX[1], GREEN_TX[2]);
    doc.text(estadoLabel, 162.5, 72.3, { align: 'center' });

    // Secção 1 — Dados do Candidato
    var y = 95;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(NAVY[0], NAVY[1], NAVY[2]);
    doc.text('1. DADOS PESSOAIS DO CANDIDATO', 18, y);
    doc.setDrawColor(GOLD[0], GOLD[1], GOLD[2]);
    doc.setLineWidth(0.6);
    doc.line(18, y + 2.5, 192, y + 2.5);

    var personalRows = [
      ['Nome Completo', r.nomeCompleto || '—'],
      ['Sexo', r.sexo || '—'],
      ['Idade', r.idade ? String(r.idade) + ' anos' : '—'],
      ['Classe / Nível', r.classe || '—'],
      ['Telefone', r.telefoneFormatado || r.telefone || 'Não informado'],
      ['Email', r.email || 'Não informado']
    ];

    y += 9;
    personalRows.forEach(function (pair, idx) {
      if (idx % 2 === 0) {
        doc.setFillColor(248, 250, 252);
        doc.rect(18, y - 5, 174, 9.5, 'F');
      }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
      doc.text(pair[0] + ':', 22, y + 1);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(SLATE[0], SLATE[1], SLATE[2]);
      doc.text(String(pair[1]), 72, y + 1, { maxWidth: 116 });
      y += 9.8;
    });

    // Secção 2 — Dados da Formação Seleccionada
    y += 8;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(NAVY[0], NAVY[1], NAVY[2]);
    doc.text('2. DADOS DA FORMAÇÃO TEOLÓGICA', 18, y);
    doc.setDrawColor(GOLD[0], GOLD[1], GOLD[2]);
    doc.setLineWidth(0.6);
    doc.line(18, y + 2.5, 192, y + 2.5);

    y += 9;
    doc.setFillColor(254, 252, 232);
    doc.setDrawColor(253, 224, 71);
    doc.roundedRect(18, y - 4, 174, 28, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
    doc.text('Curso Pretendido:', 22, y + 3);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(NAVY[0], NAVY[1], NAVY[2]);
    doc.text(String(r.curso || '—'), 72, y + 3, { maxWidth: 116 });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
    doc.text('Horário Escolhido:', 22, y + 14);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(SLATE[0], SLATE[1], SLATE[2]);
    doc.text(String(r.horario || '—'), 72, y + 14, { maxWidth: 116 });

    // Secção 3 — Orientações e Nota Institucional Obrigatória
    y += 36;
    doc.setFillColor(LIGHT_BG[0], LIGHT_BG[1], LIGHT_BG[2]);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(18, y, 174, 36, 2, 2, 'FD');

    var footerLines = Array.isArray(inscCfg.textoConfirmacaoRodape) && inscCfg.textoConfirmacaoRodape.length > 0
      ? inscCfg.textoConfirmacaoRodape
      : [
          'A sua inscrição foi registada com sucesso.',
          'Aguarde informações adicionais da secretaria sobre o início das aulas.',
          'Apresente este comprovativo na secretaria da Igreja sempre que solicitado.'
        ];

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(NAVY[0], NAVY[1], NAVY[2]);
    doc.text('INFORMAÇÃO IMPORTANTE', 24, y + 8);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(SLATE[0], SLATE[1], SLATE[2]);
    var lineY = y + 15.5;
    footerLines.forEach(function (lineText) {
      doc.text('• ' + String(lineText), 24, lineY, { maxWidth: 162 });
      lineY += 7;
    });

    // Área de Validação Presencial na Secretaria
    var sigY = 246;
    doc.setDrawColor(148, 163, 184);
    doc.setLineWidth(0.3);
    doc.line(24, sigY, 92, sigY);
    doc.line(118, sigY, 186, sigY);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
    doc.text('Assinatura do(a) Candidato(a)', 58, sigY + 5, { align: 'center' });
    doc.text('Carimbo / Visto da Secretaria IADEMO', 152, sigY + 5, { align: 'center' });

    // Rodapé Inferior Institucional (apenas contactos públicos oficiais)
    doc.setDrawColor(226, 232, 240);
    doc.line(18, 263, 192, 263);
    doc.setFontSize(8);
    doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
    var waDisplay = inst.whatsappFormatado || '+258 84 360 8914';
    var publicContactLine = (inst.sigla || 'IADEMO') + ' • ' +
      (inst.departamento || 'Departamento de Formação Teológica') +
      ' • Secretaria WhatsApp: ' + waDisplay;
    if (inst.emailInstitucionalPublico) {
      publicContactLine += ' • ' + inst.emailInstitucionalPublico;
    }
    doc.text(publicContactLine, 105, 269, { align: 'center', maxWidth: 174 });
    doc.text('Documento emitido electronicamente • Código: ' + idInscricao, 105, 275, { align: 'center' });

    return doc;
  }

  function buildReceiptFilename(idInscricao) {
    var safeId = (root.IADEMO && root.IADEMO.Sanitizers)
      ? root.IADEMO.Sanitizers.sanitizeFilename(idInscricao || 'TEO-0000-0000')
      : String(idInscricao || 'TEO-0000-0000').replace(/[^A-Za-z0-9_\-]/g, '_');
    return 'Comprovativo_' + safeId + '.pdf';
  }

  var PdfManager = {
    buildReceiptFilename: buildReceiptFilename,
    createReceiptDocument: createReceiptDocument,

    downloadReceipt: function (registration, config) {
      var doc = createReceiptDocument(registration, config);
      var filename = buildReceiptFilename(registration && registration.idInscricao);
      doc.save(filename);
      return filename;
    },

    printReceipt: function (registration, config) {
      try {
        var doc = createReceiptDocument(registration, config);
        doc.autoPrint();
        var blobUrl = doc.output('bloburl');
        var printWin = window.open(blobUrl, '_blank');
        if (!printWin) {
          // Caso o bloqueador de popups impeça nova aba, faz download directo
          doc.save(buildReceiptFilename(registration && registration.idInscricao));
        }
        return true;
      } catch (err) {
        window.print();
        return false;
      }
    }
  };

  root.IADEMO = root.IADEMO || {};
  root.IADEMO.PdfManager = PdfManager;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = PdfManager;
  }
})(typeof window !== 'undefined' ? window : globalThis);
