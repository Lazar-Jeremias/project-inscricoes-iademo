/**
 * Camada CONFIG — Configurações Públicas Padrão (Fallback & Arranque Rápido)
 * NOTA DE SEGURANÇA: Este ficheiro é público. NUNCA colocar aqui emails pessoais
 * do administrador, tokens, PINs ou IDs privados do Google Sheets/Drive.
 */
(function (root) {
  'use strict';

  var DEFAULT_PUBLIC_CONFIG = {
    // Endpoint oficial do Backend Google Apps Script Web App (usado pelo GitHub Pages / Netlify).
    // Em Google Apps Script usa automaticamente google.script.run; em localhost usa /api.
    apiEndpoint: 'https://script.google.com/macros/s/AKfycbwBEOxP598d60WBNfUJboOiRCeF-8ODLeXpIyAFz4NCTps2EKCW564Dt5yqB_Vipvv-zw/exec',

    instituicao: {
      sigla: 'IADEMO',
      nomeIgreja: 'IADEMO — Igreja Assembleia de Deus em Moçambique',
      departamento: 'Departamento de Formação Teológica',
      lema: 'Cresça no conhecimento da Palavra de Deus, fortaleça a sua fé e prepare-se para servir melhor na obra do Senhor.',
      anoReferencia: new Date().getFullYear(),
      whatsappSecretaria: '+258843608914',
      whatsappFormatado: '+258 84 360 8914',
      emailInstitucionalPublico: '', // Preencher apenas quando existir email institucional oficial (ex.: inscricoes@iademo.org)
      localizacao: 'Secretaria do Departamento de Formação Teológica — IADEMO (Moçambique)',
      atendimentoHorario: 'Segunda a Sexta (08h30 – 17h00) | Sábados (08h00 – 12h00)'
    },

    inscricoes: {
      abertas: true,
      dataInicio: '',
      dataFim: '',
      mensagemEncerramento: 'As inscrições para o presente ciclo de Formação Teológica encontram-se encerradas no momento. Para informações sobre a próxima turma, contacte a Secretaria pelo WhatsApp +258 84 360 8914.',
      permitirMultiplosHorarios: false,
      textoConfirmacaoRodape: [
        'A sua inscrição foi registada com sucesso.',
        'Aguarde informações adicionais da secretaria sobre o início das aulas.',
        'Apresente este comprovativo na secretaria da Igreja sempre que solicitado.'
      ]
    },

    cursos: [
      {
        id: 'teologia-basica',
        nome: 'Teologia Básica',
        categoria: 'Fundamentos Doutrinários',
        resumo: 'Estudo sistemático das doutrinas essenciais da fé cristã, salvação, Trindade, Igreja e vida cristã prática.',
        nivelRecomendado: 'Todos os membros e candidatos'
      },
      {
        id: 'introducao-biblica',
        nome: 'Introdução Bíblica',
        categoria: 'Estudos Bíblicos',
        resumo: 'Origem, inspiração, cânon, estrutura literária e princípios fundamentais de leitura e interpretação das Escrituras.',
        nivelRecomendado: 'Iniciantes e novos convertidos'
      },
      {
        id: 'lideranca-crista',
        nome: 'Liderança Cristã',
        categoria: 'Ministério e Serviço',
        resumo: 'Carácter do líder cristão, ética ministerial, gestão de equipas e discipulado saudável na igreja local.',
        nivelRecomendado: 'Obreiros, líderes de departamentos e jovens'
      },
      {
        id: 'homiletica-pregacao',
        nome: 'Homilética e Pregação',
        categoria: 'Comunicação da Palavra',
        resumo: 'Preparação, estruturação fiel e exposição clara de mensagens e estudos bíblicos centrados nas Escrituras.',
        nivelRecomendado: 'Pregadores, ensinadores e obreiros'
      },
      {
        id: 'panorama-antigo-testamento',
        nome: 'Panorama do Antigo Testamento',
        categoria: 'Teologia Bíblica',
        resumo: 'Visão histórica, teológica e redentora do Pentateuco, livros históricos, poéticos e proféticos.',
        nivelRecomendado: 'Todos os estudantes da Bíblia'
      },
      {
        id: 'panorama-novo-testamento',
        nome: 'Panorama do Novo Testamento',
        categoria: 'Teologia Bíblica',
        resumo: 'Contexto e mensagem dos Evangelhos, Actos dos Apóstolos, Epístolas e Apocalipse.',
        nivelRecomendado: 'Todos os estudantes da Bíblia'
      }
    ],

    classes: [
      '7.ª a 10.ª Classe',
      '11.ª a 12.ª Classe',
      'Ensino Técnico/Superior',
      'Membro Novo / Catecúmeno',
      'Obreiro / Líder',
      'Outro'
    ],

    horarios: [
      {
        codigo: 'OPCAO_A',
        titulo: 'Meio da Semana',
        periodo: '18h00 às 20h00',
        detalhe: 'Aulas em regime pós-laboral durante a semana',
        valor: 'Meio da semana (18h00 às 20h00)'
      },
      {
        codigo: 'OPCAO_B',
        titulo: 'Final de Semana',
        periodo: 'Sábados a partir das 08h00',
        detalhe: 'Aulas concentradas aos sábados de manhã',
        valor: 'Final de semana (Sábados a partir das 08h00)'
      }
    ],

    estadosInscricao: [
      'INSCRIÇÃO REGISTADA',
      'EM ANÁLISE',
      'ADMITIDO',
      'LISTA DE ESPERA',
      'CANCELADO'
    ],

    perguntasFrequentes: [
      {
        pergunta: 'Quem pode inscrever-se nos Cursos de Formação em Teologia da IADEMO?',
        resposta: 'Qualquer membro, catecúmeno, obreiro ou interessado com idade mínima de 12 anos que deseje aprofundar o conhecimento bíblico e servir melhor na obra de Deus.'
      },
      {
        pergunta: 'Preciso ter endereço de email para me inscrever?',
        resposta: 'Não é obrigatório ter email, desde que indique um número de telefone moçambicano válido (+258). O comprovativo em PDF é descarregado imediatamente no ecrã após concluir a inscrição e também pode ser confirmado pelo WhatsApp da Secretaria.'
      },
      {
        pergunta: 'A inscrição online significa que já estou admitido na turma?',
        resposta: 'A submissão online garante o estado de INSCRIÇÃO REGISTADA com número oficial (ex.: TEO-2026-0001). A confirmação final da turma e do início das aulas é comunicada pela Secretaria do Departamento de Formação Teológica.'
      },
      {
        pergunta: 'Perdi o ficheiro PDF do comprovativo. Como posso recuperá-lo?',
        resposta: 'Guarde o seu número de inscrição (TEO-AAAA-NNNN) e contacte a Secretaria pelo WhatsApp +258 84 360 8914. A equipa administrativa consegue localizar o registo e reenviar a segunda via.'
      }
    ]
  };

  root.IADEMO = root.IADEMO || {};
  root.IADEMO.Config = {
    DEFAULT_PUBLIC_CONFIG: DEFAULT_PUBLIC_CONFIG,
    cloneDefaultConfig: function () {
      return JSON.parse(JSON.stringify(DEFAULT_PUBLIC_CONFIG));
    }
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = root.IADEMO.Config;
  }
})(typeof window !== 'undefined' ? window : globalThis);
