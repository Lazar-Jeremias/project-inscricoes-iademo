Excelente. Eu elevaria esta solução para uma abordagem de **desenvolvimento orientado por Agent Skills**, utilizando o Antigravity como ambiente de desenvolvimento e um conjunto de agentes especializados para construir, testar e documentar a aplicação.

A ideia é não entregar apenas um prompt para criar uma página HTML. Vamos criar uma pequena equipa de especialistas virtuais, cada um responsável por uma parte do projecto, coordenados por um **Orchestrator Skill**.

A arquitectura continuará leve:

**HTML5 + Tailwind CSS + Vanilla JavaScript + Google Apps Script + Google Sheets + Google Drive + Gmail.**

Mas vamos melhorar alguns aspectos da tua proposta para garantir que a aplicação seja funcional, segura e preparada para crescer.

# 1. Arquitectura tecnológica definitiva



A arquitectura será dividida em três camadas.

### Camada 1 — Frontend

| Tecnologia | Responsabilidade |
|---|---|
| HTML5 | Estrutura da página |
| Tailwind CSS | Design e responsividade |
| Vanilla JavaScript | Interactividade e validações |
| jsPDF | Geração do comprovativo PDF |

### Camada 2 — Backend

| Tecnologia | Responsabilidade |
|---|---|
| Google Apps Script | Backend e processamento |
| Google Sheets | Base de dados |
| Google Drive | Arquivo de comprovativos |
| Gmail | Notificações e confirmações |

### Camada 3 — Hosting

Teremos duas possibilidades:

- Google Apps Script Web App: disponibiliza a aplicação através de um link público.
- GitHub Pages ou Netlify: disponibiliza o frontend estático.

**A minha recomendação técnica:** utilizar inicialmente o Google Apps Script para alojar a aplicação e executar o backend. Assim, podemos aproveitar `google.script.run` e evitar complicações de comunicação entre domínios.

Se posteriormente quiseres alojar o frontend no GitHub Pages ou Netlify, teremos de implementar e testar um mecanismo de comunicação cross-origin com o Apps Script. Um simples `fetch()` para um Web App não deve ser considerado funcional sem testes reais de CORS e redireccionamentos.

---

# 2. A equipa de Agent Skills

Proponho criar **13 Skills**, incluindo um Orchestrator.

Cada Skill terá uma responsabilidade específica.

A estrutura seguirá o padrão oficial do Antigravity: cada Skill terá o seu próprio directório e um ficheiro `SKILL.md`.

A localização será:

`.agents/skills/`

A documentação oficial encontra-se em [Google Antigravity – Agent Skills](https://antigravity.google/docs/skills?utm_source=chatgpt.com).

## Estrutura dos Skills

| Nº | Skill | Responsabilidade |
|---|---|---|
| 01 | `project-orchestrator` | Coordenar todos os restantes Skills |
| 02 | `solution-architect` | Arquitectura e decisões técnicas |
| 03 | `ui-ux-designer` | Design e experiência do utilizador |
| 04 | `frontend-developer` | HTML, Tailwind e JavaScript |
| 05 | `form-validation` | Validação dos formulários |
| 06 | `apps-script-backend` | Desenvolvimento do backend |
| 07 | `google-sheets-database` | Estrutura e gestão dos dados |
| 08 | `pdf-receipt-generator` | Geração dos comprovativos PDF |
| 09 | `email-notification` | Envio de emails automáticos |
| 10 | `security-privacy` | Segurança e protecção dos dados |
| 11 | `qa-testing` | Testes funcionais e integração |
| 12 | `deployment-devops` | Publicação e configuração |
| 13 | `documentation-maintainer` | Documentação e manutenção |

### O papel do Orchestrator

O `project-orchestrator` será o principal.

Não deverá executar tudo sozinho.

Deverá:

1. Interpretar os requisitos.
2. Identificar quais Skills devem ser activados.
3. Definir a sequência de execução.
4. Delegar tarefas aos Skills especializados.
5. Verificar os resultados.
6. Resolver conflitos entre implementações.
7. Garantir consistência entre frontend e backend.
8. Validar os entregáveis.
9. Controlar o progresso.
10. Só considerar o projecto concluído quando os testes reais forem aprovados.

Por exemplo:

Se pedirmos para alterar o formulário, o Orchestrator deverá activar:

- `ui-ux-designer`;
- `frontend-developer`;
- `form-validation`;
- `qa-testing`.

Se pedirmos para alterar o comprovativo PDF:

- `pdf-receipt-generator`;
- `apps-script-backend`;
- `google-sheets-database`;
- `qa-testing`.

Isto permite uma abordagem modular.

---

# 3. Estrutura de pastas do projecto

Quero que o Antigravity crie a seguinte estrutura:

```text
formacao-teologica/
│
├── .agents/
│   └── skills/
│       │
│       ├── project-orchestrator/
│       │   └── SKILL.md
│       │
│       ├── solution-architect/
│       │   └── SKILL.md
│       │
│       ├── ui-ux-designer/
│       │   └── SKILL.md
│       │
│       ├── frontend-developer/
│       │   └── SKILL.md
│       │
│       ├── form-validation/
│       │   └── SKILL.md
│       │
│       ├── apps-script-backend/
│       │   └── SKILL.md
│       │
│       ├── google-sheets-database/
│       │   └── SKILL.md
│       │
│       ├── pdf-receipt-generator/
│       │   └── SKILL.md
│       │
│       ├── email-notification/
│       │   └── SKILL.md
│       │
│       ├── security-privacy/
│       │   └── SKILL.md
│       │
│       ├── qa-testing/
│       │   └── SKILL.md
│       │
│       ├── deployment-devops/
│       │   └── SKILL.md
│       │
│       └── documentation-maintainer/
│           └── SKILL.md
│
├── frontend/
│   ├── index.html
│   ├── app.js
│   ├── styles.css
│   └── assets/
│       ├── logo.png
│       └── hero-image.jpg
│
├── backend/
│   ├── Code.gs
│   ├── Config.gs
│   ├── Registration.gs
│   ├── Database.gs
│   ├── PDF.gs
│   └── Email.gs
│
├── tests/
│   ├── frontend-tests.md
│   ├── backend-tests.md
│   └── integration-tests.md
│
├── docs/
│   ├── ARCHITECTURE.md
│   ├── DEPLOYMENT.md
│   ├── DATABASE.md
│   └── USER_GUIDE.md
│
├── README.md
└── .gitignore
```

Esta é a estrutura lógica. O Antigravity poderá adaptar a organização dos ficheiros para o funcionamento real do Google Apps Script, sem duplicar ficheiros desnecessariamente.

---

# 4. Prompt mestre para entregar ao Antigravity

Agora vamos juntar a tua proposta com a arquitectura anterior e o sistema de Skills.

Este é o prompt principal. Recomendo entregá-lo numa conversa nova, com a pasta `formacao-teologica` aberta no Antigravity.

# MASTER PROJECT PROMPT
## PLATAFORMA DE INSCRIÇÕES — FORMAÇÃO TEOLÓGICA

### 1. PAPEL E IDENTIDADE DO AGENTE

Actua como uma equipa multidisciplinar de Engenharia de Software, constituída por especialistas em:

- Software Architecture;
- Full-Stack Development;
- UI/UX Design;
- Google Apps Script;
- Google Workspace Automation;
- JavaScript;
- Database Design;
- Application Security;
- Quality Assurance;
- DevOps.

O teu objectivo é desenvolver uma aplicação web moderna, responsiva, segura e funcional para inscrições online nos Cursos de Formação em Teologia da Igreja [NOME DA IGREJA].

O projecto deverá ser desenvolvido utilizando uma abordagem modular baseada em Agent Skills.

Não pretendo apenas uma demonstração visual. Pretendo uma aplicação funcional, com gravação real das inscrições, geração de comprovativos PDF e envio automático de confirmações.

---

# 2. OBJECTIVO DO PROJECTO

Desenvolver uma página pública através da qual qualquer interessado possa:

1. Aceder a um link público.
2. Consultar os cursos de formação disponíveis.
3. Preencher o formulário de inscrição.
4. Seleccionar o curso pretendido.
5. Escolher o horário.
6. Submeter a inscrição.
7. Receber confirmação imediata.
8. Descarregar o comprovativo em PDF.
9. Receber o comprovativo por email, caso tenha disponibilizado um endereço electrónico.

Os dados deverão ser armazenados automaticamente numa Google Spreadsheet.

A aplicação deverá funcionar perfeitamente em computadores, tablets e smartphones.

---

# 3. STACK TECNOLÓGICA

Utilizar preferencialmente ferramentas leves e de baixo custo.

FRONTEND:

- HTML5 semântico;
- Tailwind CSS via CDN;
- Vanilla JavaScript modular;
- jsPDF via CDN;
- Google Fonts.

BACKEND:

- Google Apps Script;
- Google Sheets;
- Google Drive;
- Gmail.

HOSTING:

- Google Apps Script Web App como opção principal;
- GitHub Pages ou Netlify como alternativas para o frontend estático.

RESTRIÇÕES:

- Não utilizar React, Angular ou frameworks pesados.
- Não utilizar Node.js como backend.
- Não utilizar bases de dados pagas.
- Não criar dependências desnecessárias.
- Não introduzir serviços externos pagos sem autorização.
- Priorizar soluções simples, documentadas e de fácil manutenção.

O Google Sheets será a fonte central dos dados.

O Google Apps Script será responsável pelo processamento das inscrições.

O jsPDF será utilizado para permitir a geração e o download imediato do comprovativo no navegador.

O backend deverá também disponibilizar uma opção de geração e arquivo do PDF no Google Drive.

---

# 4. SISTEMA DE AGENT SKILLS

Antes de iniciar o desenvolvimento, criar os seguintes 13 Skills:

1. project-orchestrator
2. solution-architect
3. ui-ux-designer
4. frontend-developer
5. form-validation
6. apps-script-backend
7. google-sheets-database
8. pdf-receipt-generator
9. email-notification
10. security-privacy
11. qa-testing
12. deployment-devops
13. documentation-maintainer

Todos deverão ser criados na localização:

.agents/skills/

Cada Skill deverá possuir o seu próprio SKILL.md com:

- YAML frontmatter;
- Nome;
- Descrição;
- Responsabilidade;
- Objectivos;
- Instruções de execução;
- Regras técnicas;
- Critérios de qualidade;
- Checklist de validação;
- Condições para activar o Skill.

## 4.1. PROJECT ORCHESTRATOR

O project-orchestrator será o Skill principal.

Deverá coordenar todos os restantes Skills.

Responsabilidades:

- Interpretar os requisitos do projecto.
- Dividir o trabalho em tarefas.
- Identificar os Skills necessários.
- Definir a ordem de execução.
- Delegar responsabilidades.
- Acompanhar o progresso.
- Verificar a integração entre componentes.
- Identificar inconsistências.
- Solicitar correcções.
- Executar a validação final.

O Orchestrator deverá utilizar uma abordagem de execução sequencial por fases.

Não deverá considerar uma tarefa concluída apenas porque os ficheiros foram criados.

A conclusão depende da implementação e dos testes.

Deverá manter um ficheiro PROJECT_STATUS.md com:

- Fase actual;
- Tarefas concluídas;
- Tarefas pendentes;
- Problemas identificados;
- Decisões técnicas;
- Próximos passos.

---

# 5. DESIGN E IDENTIDADE VISUAL

O website deverá ter um design moderno, elegante, acolhedor e institucional.

Inspirar-se na apresentação visual de seminários teológicos e instituições de ensino.

IDENTIDADE VISUAL:

- Azul-marinho profundo;
- Dourado suave ou âmbar;
- Branco;
- Fundo off-white;
- Tipografia moderna;
- Excelente contraste.

HEADER:

- Logotipo da Igreja: ./logo.png
- Nome oficial da Igreja;
- Departamento de Formação Teológica;
- Navegação simples.

HERO SECTION:

Título principal:

FORMAÇÃO TEOLÓGICA

Subtítulo:

Cresça no conhecimento da Palavra de Deus, fortaleça a sua fé e prepare-se para servir melhor na obra do Senhor.

Botão principal:

INSCREVER-ME AGORA

SECÇÕES:

1. Apresentação da formação;
2. Cursos disponíveis;
3. Benefícios da formação;
4. Horários;
5. Formulário de inscrição;
6. Perguntas frequentes;
7. Contactos institucionais;
8. Rodapé.

O formulário deverá estar organizado num cartão centralizado, com sombras suaves, cantos arredondados e campos visualmente bem estruturados.

A experiência deverá ser mobile-first.

---

# 6. FORMULÁRIO DE INSCRIÇÃO

Criar um formulário com duas secções principais.

## 6.1. Dados pessoais

CAMPOS:

1. Nome completo;
2. Sexo;
3. Idade;
4. Classe / Nível académico ou eclesiástico;
5. Número de telefone;
6. Email.

REGRAS:

NOME COMPLETO:

- Obrigatório;
- Mínimo de duas palavras;
- Remover espaços desnecessários.

SEXO:

- Masculino;
- Feminino.

IDADE:

- Obrigatória;
- Valores entre 12 e 99 anos.

CLASSE:

Criar uma lista suspensa com:

- 7.ª a 10.ª Classe;
- 11.ª a 12.ª Classe;
- Ensino Técnico/Superior;
- Membro Novo / Catecúmeno;
- Obreiro / Líder;
- Outro.

As opções deverão ser configuráveis.

TELEFONE:

- Utilizar o indicativo +258;
- Aceitar números de Moçambique;
- Validar nove dígitos;
- Aceitar os prefixos 82, 83, 84, 85, 86 e 87;
- Guardar os números normalizados.

EMAIL:

- Opcional;
- Validar o formato;
- Utilizar para confirmação e envio do comprovativo.

REGRA DE CONTACTO:

O candidato deverá preencher pelo menos um dos seguintes campos:

- Telefone;
- Email.

Idealmente, ambos.

## 6.2. Dados da formação

CURSO PRETENDIDO:

Criar dropdown com opções iniciais:

- Teologia Básica;
- Introdução Bíblica;
- Liderança Cristã;
- Homilética e Pregação;
- Panorama do Antigo Testamento;
- Panorama do Novo Testamento.

Os cursos deverão ser configuráveis.

HORÁRIO:

Criar cards seleccionáveis.

OPÇÃO A:

Meio da semana.

18h00 às 20h00.

OPÇÃO B:

Final de semana.

Sábados a partir das 08h00.

Não permitir a selecção de mais de um horário, salvo configuração posterior.

---

# 7. VALIDAÇÃO DO FORMULÁRIO

Implementar validações no frontend e no backend.

Requisitos:

- Campos obrigatórios;
- Validação do nome;
- Validação da idade;
- Validação do telefone;
- Validação do email;
- Validação do curso;
- Validação do horário;
- Verificação de contactos;
- Protecção contra submissões repetidas.

As mensagens deverão estar em português.

Exemplos:

"Por favor, introduza o seu nome completo."

"Introduza um número de telefone moçambicano válido."

"Seleccione o curso pretendido."

"Seleccione um horário."

"Indique pelo menos um contacto: telefone ou email."

Não apresentar mensagens técnicas ao utilizador.

---

# 8. FLUXO DE SUBMISSÃO

Ao clicar em:

CONFIRMAR INSCRIÇÃO

Executar o seguinte processo:

1. Validar todos os campos.
2. Apresentar loading.
3. Enviar os dados para o backend.
4. Validar novamente no servidor.
5. Gerar um identificador único no backend.
6. Registar a inscrição no Google Sheets.
7. Gerar o comprovativo PDF.
8. Guardar o comprovativo no Google Drive.
9. Enviar email de confirmação, quando aplicável.
10. Devolver o resultado ao frontend.
11. Apresentar o ecrã de sucesso.
12. Disponibilizar o download do PDF.

IDENTIFICADOR:

Utilizar o seguinte formato:

TEO-2026-0001

O ano deverá ser dinâmico.

O identificador deverá ser gerado exclusivamente no backend, utilizando LockService para evitar colisões.

Não utilizar o identificador gerado pelo navegador como fonte oficial.

O frontend poderá receber o identificador e utilizá-lo para gerar o comprovativo com jsPDF.

A inscrição só deverá ser apresentada como concluída depois de a gravação no Google Sheets ser confirmada pelo backend.

---

# 9. GOOGLE SHEETS — BASE DE DADOS

Criar uma Google Spreadsheet denominada:

BD_FORMACAO_TEOLOGICA

Criar as seguintes folhas:

## INSCRICOES

Colunas:

1. ID_INSCRICAO;
2. DATA_INSCRICAO;
3. NOME_COMPLETO;
4. SEXO;
5. IDADE;
6. CLASSE;
7. TELEFONE;
8. EMAIL;
9. CURSO;
10. HORARIO;
11. ESTADO_INSCRICAO;
12. PDF_ID;
13. PDF_LINK_PRIVADO;
14. ESTADO_EMAIL;
15. OBSERVACOES.

## CONFIGURACOES

Armazenar:

- Nome da Igreja;
- Nome do Departamento;
- Logotipo;
- Cursos disponíveis;
- Classes;
- Horários;
- Estado das inscrições;
- Email institucional;
- Texto de confirmação;
- Ano de referência.

## LOGS

Registar:

- Data;
- Tipo de operação;
- Identificador da inscrição;
- Resultado;
- Descrição do erro, quando aplicável.

REGRAS:

- Não expor a Google Spreadsheet ao público.
- Não permitir leitura pública dos dados.
- Utilizar LockService nas operações críticas.
- Utilizar identificadores únicos.
- Proteger os dados contra fórmulas maliciosas.
- Não guardar dados fictícios em produção.

---

# 10. GERAÇÃO DO COMPROVATIVO PDF

Utilizar jsPDF no frontend.

O documento deverá apresentar:

CABEÇALHO:

- Logotipo;
- Nome da Igreja;
- Departamento de Formação Teológica;
- Título COMPROVATIVO DE INSCRIÇÃO.

DADOS:

- Número de inscrição;
- Data e hora;
- Nome completo;
- Sexo;
- Idade;
- Classe;
- Telefone;
- Email;
- Curso;
- Horário.

RODAPÉ:

"A sua inscrição foi registada com sucesso.

Aguarde informações adicionais da secretaria sobre o início das aulas.

Apresente este comprovativo na secretaria da Igreja sempre que solicitado."

ESTADO:

INSCRIÇÃO REGISTADA.

NOME DO FICHEIRO:

Comprovativo_TEO-2026-0001.pdf

Criar um design profissional, com cabeçalho institucional, separadores, hierarquia visual e boa legibilidade.

Disponibilizar:

- Download automático;
- Botão para descarregar novamente;
- Botão para imprimir.

O backend deverá também gerar e arquivar uma cópia do comprovativo no Google Drive, preferencialmente através de um template HTML convertido em PDF.

O PDF arquivado deverá corresponder aos dados efectivamente registados.

Não utilizar links públicos para os documentos individuais.

---

# 11. EMAIL DE CONFIRMAÇÃO

Utilizar Gmail através de Google Apps Script.

Quando o candidato disponibilizar email:

Enviar uma mensagem HTML com:

ASSUNTO:

Confirmação de Inscrição — Formação Teológica.

CORPO:

Prezado(a) [NOME],

A sua inscrição nos Cursos de Formação em Teologia da [NOME DA IGREJA] foi registada com sucesso.

Número de inscrição: [ID].

Curso: [CURSO].

Horário: [HORARIO].

Em anexo, encontra-se o comprovativo da sua inscrição.

Agradecemos o seu interesse na formação e desejamos-lhe uma excelente jornada de aprendizagem.

Com os melhores cumprimentos,

Departamento de Formação Teológica.

Anexar o PDF.

Registar o estado do envio no Google Sheets.

Caso o email falhe, não eliminar a inscrição.

---

# 12. GOOGLE APPS SCRIPT — BACKEND

Criar os seguintes módulos:

Code.gs
Config.gs
Registration.gs
Database.gs
PDF.gs
Email.gs

Responsabilidades:

Code.gs:
Ponto de entrada e encaminhamento das operações.

Config.gs:
Configurações institucionais.

Registration.gs:
Processamento e validação das inscrições.

Database.gs:
Operações de leitura e escrita no Google Sheets.

PDF.gs:
Geração e arquivo dos comprovativos.

Email.gs:
Envio e gestão das notificações.

Criar endpoints ou funções para:

- Submeter inscrição;
- Consultar configurações públicas;
- Gerar comprovativo;
- Reenviar confirmação.

Não disponibilizar operações de consulta de dados pessoais através de endpoints públicos.

A comunicação deverá privilegiar google.script.run quando a aplicação estiver alojada no Google Apps Script.

Se for utilizado hosting externo, implementar e testar um mecanismo de comunicação cross-origin apropriado.

Não utilizar fetch com mode:no-cors como se fosse uma integração com confirmação de sucesso. Não assumir que um POST foi registado apenas porque não ocorreu erro no navegador.

---

# 13. SEGURANÇA E PRIVACIDADE

Implementar:

- Validação no backend;
- Protecção contra submissões repetidas;
- Sanitização de dados;
- Protecção contra XSS;
- Protecção contra fórmulas maliciosas no Sheets;
- Gestão segura dos identificadores;
- Controlo de acesso ao Google Drive;
- Não exposição de credenciais;
- Não exposição da base de dados;
- Minimização dos dados pessoais recolhidos.

Incluir consentimento para tratamento dos dados pessoais.

Os dados dos candidatos deverão ser acessíveis apenas a pessoas autorizadas pela Igreja.

Não disponibilizar links públicos dos comprovativos.

---

# 14. TESTES E QUALITY ASSURANCE

Criar testes para:

1. Inscrição válida;
2. Nome incompleto;
3. Idade inferior a 12;
4. Idade superior a 99;
5. Telefone inválido;
6. Email inválido;
7. Ausência de telefone e email;
8. Curso não seleccionado;
9. Horário não seleccionado;
10. Submissão repetida;
11. Geração de identificadores;
12. Gravação no Sheets;
13. Geração de PDF;
14. Arquivo no Drive;
15. Envio de email;
16. Falha no envio de email;
17. Falha na geração de PDF;
18. Acessibilidade;
19. Responsividade;
20. Submissões simultâneas.

Não declarar os testes aprovados sem evidências da sua execução.

---

# 15. DOCUMENTAÇÃO

Criar:

README.md:
Descrição geral, requisitos e instalação.

ARCHITECTURE.md:
Arquitectura técnica e fluxo de dados.

DATABASE.md:
Estrutura da Google Spreadsheet.

DEPLOYMENT.md:
Instruções de publicação.

USER_GUIDE.md:
Guia de utilização.

PROJECT_STATUS.md:
Estado do desenvolvimento.

Documentar especialmente a configuração do Google Apps Script, permissões, IDs das folhas e deployment.

---

# 16. METODOLOGIA DE EXECUÇÃO

O desenvolvimento deverá decorrer por fases.

FASE 1:
Criar os 13 Agent Skills e validar a sua estrutura.

FASE 2:
Definir e documentar a arquitectura.

FASE 3:
Desenvolver a interface frontend.

FASE 4:
Desenvolver as validações.

FASE 5:
Implementar Google Apps Script.

FASE 6:
Integrar Google Sheets.

FASE 7:
Implementar geração de PDF.

FASE 8:
Implementar email.

FASE 9:
Implementar segurança.

FASE 10:
Executar testes.

FASE 11:
Preparar deployment.

FASE 12:
Documentar e entregar.

O project-orchestrator deverá coordenar todas as fases.

Não executar todas as fases de forma descontrolada numa única operação.

Manter o PROJECT_STATUS.md actualizado.

Solicitar intervenção humana quando forem necessárias credenciais, IDs, permissões ou decisões institucionais.

Não inventar dados da Igreja.

Utilizar placeholders configuráveis até receber os dados oficiais.

---

# 17. CRITÉRIOS DE ACEITAÇÃO

O projecto só será considerado concluído quando:

1. A página estiver funcional.
2. O formulário estiver validado.
3. A inscrição for gravada no Google Sheets.
4. O identificador for gerado correctamente.
5. O PDF for gerado e descarregável.
6. O PDF for arquivado no Drive.
7. O email for enviado quando aplicável.
8. A aplicação funcionar em smartphones.
9. Os dados estiverem protegidos.
10. O deployment estiver documentado.

---

# 18. PRIMEIRA INSTRUÇÃO

Começa exclusivamente pela FASE 1.

Cria os 13 Agent Skills, cada um com o seu próprio SKILL.md, incluindo o project-orchestrator.

Depois:

1. Apresenta a árvore de directórios criada.
2. Explica a responsabilidade de cada Skill.
3. Verifica os ficheiros SKILL.md.
4. Confirma que o Antigravity consegue descobrir os Skills.
5. Apresenta o plano de execução.

Não comeces ainda a desenvolver a aplicação.

Aguarda a minha aprovação para avançar para a arquitectura e implementação.

---

# 5. Como trabalhar com estes Skills no Antigravity

Depois de entregares o Master Prompt, o Antigravity deverá criar os directórios e os respectivos ficheiros.

Quando terminar, poderás utilizar os Skills directamente.

Por exemplo:

| O que pretendes fazer | Skill a invocar |
|---|---|
| Rever a arquitectura | `/solution-architect` |
| Melhorar a aparência | `/ui-ux-designer` |
| Criar ou alterar o formulário | `/frontend-developer` |
| Corrigir validações | `/form-validation` |
| Alterar o backend | `/apps-script-backend` |
| Criar novas colunas no Sheets | `/google-sheets-database` |
| Melhorar o comprovativo | `/pdf-receipt-generator` |
| Corrigir emails | `/email-notification` |
| Rever segurança | `/security-privacy` |
| Executar testes | `/qa-testing` |
| Publicar a aplicação | `/deployment-devops` |
| Actualizar documentação | `/documentation-maintainer` |
| Coordenar uma alteração completa | `/project-orchestrator` |

O Antigravity também pode activar Skills automaticamente quando identificar tarefas correspondentes. [Google Antigravity](https://antigravity.google/docs/skills?utm_source=chatgpt.com)

---

# 6. Três melhorias que considero importantes

Há três funcionalidades que acrescentaria desde o início, mesmo que sejam simples.

### A. Gestão de inscrições

Criar uma folha adicional `CONFIGURACOES`.

A direcção poderá alterar os cursos e horários sem modificar o código.

Também poderá definir:

- Inscrições abertas;
- Inscrições encerradas;
- Data de início;
- Data de encerramento;
- Mensagem de encerramento.

### B. Número de inscrição único

Utilizar:

`TEO-2026-0001`

O identificador deve ser criado no servidor, nunca exclusivamente no browser.

Isto evita duplicações quando duas pessoas se inscrevem simultaneamente.

### C. Separação entre inscrição e admissão

É importante que o comprovativo indique:

**INSCRIÇÃO REGISTADA**

e não:

**ALUNO ADMITIDO**

A inscrição representa apenas o registo da candidatura. A admissão poderá depender de validação posterior pela secretaria.

---

# 7. A minha recomendação para a execução

Eu seguiria esta ordem:

| Etapa | Actividade | Resultado |
|---|---|---|
| 1 | Criar os 13 Skills | Equipa de agentes preparada |
| 2 | Aprovar arquitectura | Desenho técnico validado |
| 3 | Construir frontend | Página visual funcional |
| 4 | Desenvolver backend | Processamento das inscrições |
| 5 | Integrar Google Sheets | Base de dados operacional |
| 6 | Integrar PDF | Comprovativos automáticos |
| 7 | Integrar Gmail | Confirmações automáticas |
| 8 | Testar | Aplicação validada |
| 9 | Publicar | Link público de inscrição |

**Uma última recomendação:** não avances para o desenvolvimento antes de o Antigravity terminar a criação dos Skills. A intenção é que eles sejam reutilizáveis durante todo o projecto e não apenas ficheiros criados para cumprir formalmente o pedido.

O resultado pretendido é uma aplicação institucional que a Igreja consiga utilizar durante vários ciclos de formação, alterando cursos, horários, logotipo e períodos de inscrição sem precisar de reconstruir tudo.