# Acessos Externos, Privacidade de Email (`lazarjeremias@gmail.com`) e Credenciais

Como assistente local no teu computador, **não tenho acesso directo às tuas credenciais privadas da conta Google nem à tua autenticação do GitHub** — e por segurança nunca deves colar palavras-passe no código. Abaixo está exactamente o que precisas de criar/autorizar e como funciona cada detalhe sem ilusões técnicas.

---

## 1. Como funciona a ocultação de `lazarjeremias@gmail.com` (Verdade Técnica Completa)

### O que JÁ está 100% oculto automaticamente no código entregue:
- **Página Pública de Inscrições (`frontend/`):** Zero referência a `lazarjeremias@gmail.com` (nem visível nem no código-fonte HTML/JS).
- **Comprovativos PDF (`jsPDF` e Google Drive):** Mostram apenas `IADEMO`, `Departamento de Formação Teológica` e o WhatsApp da Secretaria (`+258 84 360 8914`).
- **Mensagens de WhatsApp:** Usam exclusivamente `+258 84 360 8914`.
- **Respostas JSON Públicas:** Nunca devolvem o teu email pessoal.

### Como funciona nos Emails enviados pelo Gmail (`Email.gs`):
Quando o Google Apps Script envia um email a partir da conta `lazarjeremias@gmail.com`, o nome apresentado é **`IADEMO | Formação Teológica`**. Contudo, **por regra de segurança anti-spoofing dos servidores Gmail**, qualquer email enviado directamente por uma conta `@gmail.com` inclui o endereço autenticado no cabeçalho técnico `From:` se não houver um alias verificado.

Tens **3 formas reais e lógicas** já preparadas no teu Painel do Administrador (`Configurações do Ciclo`):

1. **Solução Recomendada (100% Gratuito — Oculta o teu email pessoal até no cabeçalho do email):**
   - Cria gratuitamente uma conta Google dedicada para a secretaria, por exemplo: `formacao.iademo@gmail.com` (ou usa um email institucional `@iademo.org` quando existir).
   - Na tua conta `lazarjeremias@gmail.com`, abre **Gmail → Definições (⚙️) → Ver todas as definições → Contas e importação → "Enviar correio como:" → Adicionar outro endereço de email**.
   - Introduz Nome: `IADEMO | Formação Teológica` e o endereço `formacao.iademo@gmail.com`, clicando no código de verificação recebido.
   - Vai ao teu **Painel do Administrador → Configurações do Ciclo → Alias Verificado no Gmail (Send As)** e escreve `formacao.iademo@gmail.com`.
   - O módulo `backend/Email.gs` detecta automaticamente o alias via `GmailApp.getAliases()` e passa a enviar com `from: formacao.iademo@gmail.com`!
2. **Modo "Enviar Apenas se Alias Estiver Activo" (`SOMENTE_COM_ALIAS`):**
   - Enquanto ainda não criares o alias acima, podes seleccionar **`ENVIAR APENAS SE ALIAS ESTIVER ACTIVO`** no Painel Admin. Assim, todos os candidatos inscrevem-se normalmente, descarregam o PDF na hora e confirmam pelo WhatsApp `+258 84 360 8914`, e nenhum email sai com `lazarjeremias@gmail.com`! Quando configurares o alias, reenvias com 1 clique no Admin.
3. **Modo Directo Padrão (`SIM`):**
   - Envia imediatamente usando o nome `IADEMO | Formação Teológica` através da conta autorizada.

---

## 2. O que precisas criar no Google (Leva ~5 minutos)

Não precisas criar manualmente as folhas nem as colunas da Google Sheet! A função `setupProject()` em `Database.gs` cria tudo sozinha:
1. Acede a [https://script.google.com](https://script.google.com) autenticado com **`lazarjeremias@gmail.com`**.
2. Clica em **Novo projecto** e dá o nome **`Plataforma Inscrições IADEMO`**.
3. Copia os ficheiros gerados em `dist/gas/` (ou usa `clasp push` — ver `docs/DEPLOYMENT.md`).
4. No topo do editor Apps Script, escolhe a função **`setupProject`** e clica em **Executar (Run)**.
5. Clica em **Rever permissões → escolhe `lazarjeremias@gmail.com` → Avançadas → Ir para Plataforma Inscrições IADEMO → Permitir**.
6. Olha para o **Registo de Execução (Execution Log)** em baixo: ele mostrará:
   - O link privado da tua nova Google Sheet **`BD_FORMACAO_TEOLOGICA`**;
   - O link privado da pasta **`COMPROVATIVOS_FORMACAO_TEOLOGICA_IADEMO`** no teu Google Drive;
   - O teu **`PIN Inicial do Painel Admin`** (ex.: `IADEMO-482910`), que podes personalizar quando quiseres em *Definições do Projecto (⚙️) → Propriedades do Script → `ADMIN_ACCESS_PIN`*.

---

## 3. O que precisas autenticar no GitHub (`Lazar-Jeremias/project-inscricoes-iademo`)

O repositório Git local já foi inicializado na branch `main` e ligado ao remoto `https://github.com/Lazar-Jeremias/project-inscricoes-iademo.git`.
Para enviares (`git push`), garante que:
1. O repositório `project-inscricoes-iademo` está criado na tua conta GitHub `Lazar-Jeremias` ([https://github.com/new](https://github.com/new), sem marcar "Add README" se ainda estiver vazio).
2. No teu terminal PowerShell ejecutas `git push -u origin main` e confirmas o login na janela do Git Credential Manager do Windows.
