# Base de Dados Google Sheets — `BD_FORMACAO_TEOLOGICA`

A base de dados é criada e formatada **automaticamente** na conta Google do administrador ao executar uma única vez a função `setupProject()` em `backend/Database.gs`.

## 1. Folha `INSCRICOES` (15 Colunas Oficiais)

| # | Coluna | Tipo / Formato | Descrição |
|---|---|---|---|
| 1 | `ID_INSCRICAO` | Texto (`@`) | Identificador único gerado no backend (`TEO-2026-0001`). |
| 2 | `DATA_INSCRICAO` | Data/Hora | Carimbo temporal no fuso `Africa/Maputo` (`YYYY-MM-DD HH:mm:ss`). |
| 3 | `NOME_COMPLETO` | Texto sanitizado | Nome completo validado (mínimo 2 palavras). |
| 4 | `SEXO` | Texto | `Masculino` ou `Feminino`. |
| 5 | `IDADE` | Inteiro | Valor entre `12` e `99`. |
| 6 | `CLASSE` | Texto | Nível académico ou eclesiástico seleccionado. |
| 7 | `TELEFONE` | Texto (`@`) | Normalizado `+258XXXXXXXXX` (prefixos `82` a `87`) ou vazio. |
| 8 | `EMAIL` | Texto | Endereço electrónico em minúsculas ou vazio. |
| 9 | `CURSO` | Texto | Disciplina/curso seleccionado. |
| 10 | `HORARIO` | Texto | Opção de horário escolhida. |
| 11 | `ESTADO_INSCRICAO` | Texto | Inicial: `INSCRIÇÃO REGISTADA` (gerível no Admin: `EM ANÁLISE`, `ADMITIDO`, `LISTA DE ESPERA`, `CANCELADO`). |
| 12 | `PDF_ID` | Texto | ID interno do comprovativo arquivado no Google Drive. |
| 13 | `PDF_LINK_PRIVADO` | Texto | URL privado do Drive acessível apenas a contas autorizadas. |
| 14 | `ESTADO_EMAIL` | Texto | `ENVIADO`, `NAO_APLICAVEL`, `PENDENTE_ALIAS`, `PAUSADO`, `QUOTA_EXCEDIDA` ou `ERRO_ENVIO`. |
| 15 | `OBSERVACOES` | Texto sanitizado | Notas internas da secretaria registadas via Painel Admin. |

## 2. Folha `CONFIGURACOES`
Armazena pares `CHAVE | VALOR | DESCRICAO | ACTUALIZADO_EM` editáveis directamente no **Painel do Administrador** (ou na própria folha):
- `SIGLA_IGREJA`, `NOME_IGREJA`, `NOME_DEPARTAMENTO`, `ANO_REFERENCIA`
- `INSCRICOES_ABERTAS` (`SIM` / `NAO`), `DATA_INICIO_INSCRICOES`, `DATA_FIM_INSCRICOES`, `MENSAGEM_ENCERRAMENTO`
- `WHATSAPP_SECRETARIA` (`+258843608914`)
- `EMAIL_INSTITUCIONAL_PUBLICO`, `EMAIL_CONFIRMACAO_ACTIVO`, `SEND_AS_ALIAS`, `NOME_REMETENTE_EMAIL`
- `CURSOS_DISPONIVEIS`, `CLASSES_DISPONIVEIS`, `HORARIOS_DISPONIVEIS`, `TEXTO_CONFIRMACAO`

## 3. Folha `LOGS`
Regista `DATA_HORA | TIPO_OPERACAO | ID_INSCRICAO | RESULTADO | DETALHES_ERRO`.

## 4. Folha `AUDITORIA_ADMIN`
Regista `DATA_HORA | OPERADOR | ACCAO | ALVO_ID | DETALHES` para todas as acções efectuadas no Painel do Administrador.

## 5. Regras de Segurança da Base de Dados
- **Partilha Restrita:** Nunca alterar a partilha da folha `BD_FORMACAO_TEOLOGICA` para "Qualquer pessoa com o link". O Web App grava nela através da conta do proprietário sem expor a folha.
- **Anti-Formula Injection:** Todo texto iniciado por `=`, `+`, `-`, `@`, `\t` ou `\r` recebe automaticamente um apóstrofo `'` antes da gravação.
