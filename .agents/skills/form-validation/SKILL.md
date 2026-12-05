---
name: form-validation
description: >-
  Use this skill when implementing, updating, or debugging client-side and server-side validation rules, Mozambican phone number normalization (+258), contact rules, or duplicate submission protection.
---

# 06. Form Validation (`form-validation`)

## Nome
`form-validation`

## Descrição
Governa todas as regras de validação e normalização de dados de inscrição em espelho entre cliente (`utils/validators.js`) e servidor (`backend/Registration.gs` / `backend/Utils.gs`).

## Responsabilidade
Garantir que nenhum dado incompleto, mal formatado, fora dos intervalos permitidos ou repetido acidentalmente chegue à base de dados `BD_FORMACAO_TEOLOGICA`, apresentando sempre mensagens claras em português de Moçambique/padrão.

## Objectivos
1. Validar rigorosamente todos os campos segundo as regras do projecto:
   - **Nome completo:** Obrigatório, limpeza de espaços múltiplos (`.trim().replace(/\s+/g, ' ')`), mínimo de 2 palavras reais (cada palavra com pelo menos 2 caracteres alfabéticos), máximo 120 caracteres.
   - **Sexo:** Obrigatório (`Masculino` ou `Feminino`).
   - **Idade:** Obrigatória, número inteiro entre `12` e `99` anos.
   - **Classe / Nível:** Obrigatória, pertencente à lista configurada.
   - **Telefone (Moçambique):** Quando preenchido, aceitar com ou sem `+258`/`258`/espaços/hífens, validar exactamente **9 dígitos nacionais** iniciados pelos prefixos **`82`, `83`, `84`, `85`, `86` ou `87`**, e normalizar sempre para `+258XXXXXXXXX` (ex.: `+258843608914`).
   - **Email:** Opcional, mas se preenchido deve respeitar formato RFC válido (`^[^\s@]+@[^\s@]+\.[^\s@]{2,}$`) e ser normalizado em minúsculas.
   - **Regra de Contacto:** Obrigatório preencher **pelo menos um** entre `Telefone` ou `Email` (idealmente ambos).
   - **Curso e Horário:** Ambos obrigatórios, seleccionando exactamente um horário válido (salvo configuração futura explícita).
   - **Consentimento de Dados:** Checkbox obrigatório de autorização de tratamento de dados para fins académicos/eclesiásticos da IADEMO.
2. Proteger contra submissões repetidas no cliente (cooldown/bloqueio de botão + hash de submissão recente em `sessionStorage`) e no servidor (verificação de duplicado recente mesmo Nome + Curso + Contacto).

## Instruções de Execução
1. Manter mensagens exactas e amigáveis em português:
   - `"Por favor, introduza o seu nome completo (mínimo nome e apelido)."`
   - `"Seleccione o sexo."`
   - `"Introduza uma idade válida entre 12 e 99 anos."`
   - `"Seleccione a sua classe ou nível actual."`
   - `"Introduza um número de telefone moçambicano válido (ex.: 84 123 4567)."`
   - `"Introduza um endereço de email válido."`
   - `"Indique pelo menos um contacto: telefone ou email."`
   - `"Seleccione o curso pretendido."`
   - `"Seleccione um horário."`
   - `"É necessário autorizar o tratamento dos dados para concluir a inscrição."`
2. Validar em tempo real no evento `blur`/`change` de cada campo e globalmente no `submit`.
3. Focar automaticamente o primeiro campo com erro ao tentar submeter.

## Regras Técnicas
- Nunca confiar apenas na validação HTML5 (`required`) ou JavaScript do browser; o backend reexecuta 100% das validações.
- Nunca apresentar stack traces ou códigos de excepção técnicos ao utilizador.

## Critérios de Qualidade
- Paridade total de resultados entre validação frontend (`utils/validators.js`) e backend (`backend/Utils.gs`).
- Cobertura integral pelos casos de teste QA #1 a #10 em `tests/run_tests.py`.

## Checklist de Validação
- [ ] Números `82`, `83`, `84`, `85`, `86`, `87` passam e são guardados como `+2588XXXXXXXX`?
- [ ] Números com prefixo `81`, `88`, `89` ou menos/mais de 9 dígitos são rejeitados?
- [ ] Inscrição sem telefone mas com email válido é aceite?
- [ ] Inscrição com telefone válido mas sem email é aceite?
- [ ] Inscrição sem telefone e sem email é bloqueada com a mensagem exacta?
- [ ] Duplo clique no botão `CONFIRMAR INSCRIÇÃO` não gera dois registos?

## Condições para Activar o Skill
Activar sempre que se adicionarem campos ao formulário, alterarem regras de domínio ou corrigirem mensagens de validação.
