/**
 * Config.gs — Configurações Institucionais e Gestão Segura de Propriedades
 *
 * PRIVACIDADE CRÍTICA:
 * ADMIN_OWNER_EMAIL é utilizado EXCLUSIVAMENTE no backend para identificar o proprietário
 * técnico e autorizar acesso administrativo. NUNCA é enviado para a página pública nem para PDFs.
 */

const APP_CONSTANTS = {
  ADMIN_OWNER_EMAIL: 'lazarjeremias@gmail.com',
  SPREADSHEET_NAME: 'BD_FORMACAO_TEOLOGICA',
  DRIVE_FOLDER_NAME: 'COMPROVATIVOS_FORMACAO_TEOLOGICA_IADEMO',
  TIMEZONE: 'Africa/Maputo',
  ID_PREFIX: 'TEO',
  SHEETS: {
    INSCRICOES: 'INSCRICOES',
    CONFIGURACOES: 'CONFIGURACOES',
    LOGS: 'LOGS',
    AUDITORIA: 'AUDITORIA_ADMIN'
  },
  DEFAULTS: {
    SIGLA_IGREJA: 'IADEMO',
    NOME_IGREJA: 'IADEMO — Igreja Assembleia de Deus em Moçambique',
    NOME_DEPARTAMENTO: 'Departamento de Formação Teológica',
    ANO_REFERENCIA: String(new Date().getFullYear()),
    INSCRICOES_ABERTAS: 'SIM',
    DATA_INICIO_INSCRICOES: '',
    DATA_FIM_INSCRICOES: '',
    MENSAGEM_ENCERRAMENTO: 'As inscrições para o presente ciclo de Formação Teológica encontram-se encerradas no momento. Para informações sobre a próxima turma, contacte a Secretaria pelo WhatsApp +258 84 360 8914.',
    WHATSAPP_SECRETARIA: '+258843608914',
    EMAIL_INSTITUCIONAL_PUBLICO: '',
    EMAIL_CONFIRMACAO_ACTIVO: 'SIM',
    SEND_AS_ALIAS: '',
    NOME_REMETENTE_EMAIL: 'IADEMO | Formação Teológica',
    CURSOS_DISPONIVEIS: 'Teologia Básica | Introdução Bíblica | Liderança Cristã | Homilética e Pregação | Panorama do Antigo Testamento | Panorama do Novo Testamento',
    CLASSES_DISPONIVEIS: '7.ª a 10.ª Classe | 11.ª a 12.ª Classe | Ensino Técnico/Superior | Membro Novo / Catecúmeno | Obreiro / Líder | Outro',
    HORARIOS_DISPONIVEIS: 'Meio da semana (18h00 às 20h00) | Final de semana (Sábados a partir das 08h00)',
    TEXTO_CONFIRMACAO: 'A sua inscrição foi registada com sucesso. Aguarde informações adicionais da secretaria sobre o início das aulas. Apresente este comprovativo na secretaria da Igreja sempre que solicitado.'
  }
};

function getScriptProp_(key) {
  return PropertiesService.getScriptProperties().getProperty(key) || '';
}

function setScriptProp_(key, value) {
  PropertiesService.getScriptProperties().setProperty(key, String(value || ''));
}

function splitPipeList_(rawText) {
  return String(rawText || '')
    .split('|')
    .map(function (item) { return item.trim(); })
    .filter(function (item) { return item.length > 0; });
}

/**
 * Constrói o objecto de configuração SEGURO para consumo público no navegador.
 * Jamais inclui ADMIN_OWNER_EMAIL, SPREADSHEET_ID, DRIVE_FOLDER_ID ou SEND_AS_ALIAS interno.
 */
function buildPublicConfigObject_() {
  var settings = getSettingsMap_();
  var waRaw = settings.WHATSAPP_SECRETARIA || APP_CONSTANTS.DEFAULTS.WHATSAPP_SECRETARIA;

  return {
    instituicao: {
      sigla: settings.SIGLA_IGREJA || APP_CONSTANTS.DEFAULTS.SIGLA_IGREJA,
      nomeIgreja: settings.NOME_IGREJA || APP_CONSTANTS.DEFAULTS.NOME_IGREJA,
      departamento: settings.NOME_DEPARTAMENTO || APP_CONSTANTS.DEFAULTS.NOME_DEPARTAMENTO,
      anoReferencia: parseInt(settings.ANO_REFERENCIA || APP_CONSTANTS.DEFAULTS.ANO_REFERENCIA, 10) || new Date().getFullYear(),
      whatsappSecretaria: waRaw,
      whatsappFormatado: formatMozPhoneDisplay_(waRaw),
      emailInstitucionalPublico: settings.EMAIL_INSTITUCIONAL_PUBLICO || ''
    },
    inscricoes: {
      abertas: String(settings.INSCRICOES_ABERTAS || 'SIM').toUpperCase() === 'SIM',
      dataInicio: settings.DATA_INICIO_INSCRICOES || '',
      dataFim: settings.DATA_FIM_INSCRICOES || '',
      mensagemEncerramento: settings.MENSAGEM_ENCERRAMENTO || APP_CONSTANTS.DEFAULTS.MENSAGEM_ENCERRAMENTO
    },
    cursos: splitPipeList_(settings.CURSOS_DISPONIVEIS || APP_CONSTANTS.DEFAULTS.CURSOS_DISPONIVEIS),
    classes: splitPipeList_(settings.CLASSES_DISPONIVEIS || APP_CONSTANTS.DEFAULTS.CLASSES_DISPONIVEIS),
    horarios: splitPipeList_(settings.HORARIOS_DISPONIVEIS || APP_CONSTANTS.DEFAULTS.HORARIOS_DISPONIVEIS)
  };
}
