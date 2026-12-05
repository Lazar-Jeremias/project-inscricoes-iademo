---
name: google-sheets-database
description: >-
  Use this skill when designing, initializing, reading, or writing the BD_FORMACAO_TEOLOGICA Google Spreadsheet schema (INSCRICOES, CONFIGURACOES, LOGS, AUDITORIA_ADMIN) or local mock database.
---

# 08. Google Sheets Database (`google-sheets-database`)

## Nome
`google-sheets-database`

## Descrição
Governa a modelação, inicialização automática, leitura optimizada em lote e escrita protegida na Google Spreadsheet `BD_FORMACAO_TEOLOGICA`, bem como a paridade com o repositório local de desenvolvimento (`db/`).

## Responsabilidade
Manter a integridade estrutural das folhas `INSCRICOES`, `CONFIGURACOES`, `LOGS` e `AUDITORIA_ADMIN`, impedindo corrupção de colunas, fórmulas maliciosas ou exposição pública da folha de cálculo.

## Objectivos
1. Estruturar `INSCRICOES` exactamente com as 15 colunas oficiais (+ metadados opcionais sem quebrar a ordem das 15 colunas base):
   1. `ID_INSCRICAO`
   2. `DATA_INSCRICAO`
   3. `NOME_COMPLETO`
   4. `SEXO`
   5. `IDADE`
   6. `CLASSE`
   7. `TELEFONE`
   8. `EMAIL`
   9. `CURSO`
   10. `HORARIO`
   11. `ESTADO_INSCRICAO`
   12. `PDF_ID`
   13. `PDF_LINK_PRIVADO`
   14. `ESTADO_EMAIL`
   15. `OBSERVACOES`
2. Estruturar `CONFIGURACOES` no formato chave-valor (`CHAVE`, `VALOR`, `DESCRICAO`, `ACTUALIZADO_EM`) permitindo à direcção gerir sem mexer em código:
   - `NOME_IGREJA`, `NOME_DEPARTAMENTO`, `CURSOS_DISPONIVEIS`, `CLASSES_DISPONIVEIS`, `HORARIOS_DISPONIVEIS`, `INSCRICOES_ABERTAS`, `DATA_INICIO_INSCRICOES`, `DATA_FIM_INSCRICOES`, `MENSAGEM_ENCERRAMENTO`, `WHATSAPP_SECRETARIA`, `EMAIL_INSTITUCIONAL_PUBLICO`, `EMAIL_CONFIRMACAO_ACTIVO`, `TEXTO_CONFIRMACAO`, `ANO_REFERENCIA`.
3. Estruturar `LOGS` (`DATA_HORA`, `TIPO_OPERACAO`, `ID_INSCRICAO`, `RESULTADO`, `DETALHES_ERRO`) e `AUDITORIA_ADMIN` (`DATA_HORA`, `OPERADOR`, `ACCAO`, `ALVO_ID`, `DETALHES`).

## Instruções de Execução
1. Usar leituras em bloco (`sheet.getDataRange().getValues()`) em vez de chamadas repetidas célula-a-célula para respeitar limites de performance do Apps Script.
2. Sanitizar todos os campos de texto com `sanitizeForSheet(val)` antes de `appendRow` ou `setValues` (prefixar `'` se iniciar com `=`, `+`, `-`, `@`, `\t`, `\r`).
3. Formatar a coluna `TELEFONE` e `ID_INSCRICAO` como texto simples (`@`) para o Google Sheets não converter `+258...` em fórmula ou perder zeros à esquerda.
4. Usar `CacheService.getScriptCache()` (TTL curto, ex.: 120s, invalidado ao salvar configurações no Admin) para acelerar `getPublicConfig`.

## Regras Técnicas
- A Spreadsheet `BD_FORMACAO_TEOLOGICA` deve ter partilha **Restrita** (apenas conta proprietária `lazarjeremias@gmail.com` e pessoas explicitamente autorizadas pela direcção da IADEMO).
- Nunca gravar dados fictícios em ambiente de produção (`setupProject()` cria apenas cabeçalhos e `CONFIGURACOES` iniciais).

## Critérios de Qualidade
- Cabeçalhos congelados (`setFrozenRows(1)`), estilizados em azul-marinho `#0F2942` com texto branco para leitura fácil na folha.
- Documentação completa das colunas e regras em `docs/DATABASE.md`.

## Checklist de Validação
- [ ] As 15 colunas de `INSCRICOES` estão na ordem exacta especificada?
- [ ] Fórmulas maliciosas como `=IMPORTXML(...)` são neutralizadas antes da gravação?
- [ ] Telefones `+258843608914` gravam sem erro `#ERROR!` no Sheets?
- [ ] Alterar `CONFIGURACOES` reflecte no portal público após limpeza automática de cache?

## Condições para Activar o Skill
Activar sempre que se alterar `backend/Database.gs`, `db/schema.json`, `db/seed_config.json`, relatórios/exportações ou `docs/DATABASE.md`.
