# Guia Completo de Deployment e Publicação — IADEMO

Este guia cobre:
1. **Teste Local Imediato** (no teu PC com `.venv`);
2. **Publicação Principal (Recomendada): Google Apps Script Web App**;
3. **Publicação via CLI `clasp` (Opcional para actualizações rápidas)**;
4. **Publicação Alternativa Híbrida: GitHub Pages ou Netlify**;
5. **Transferência Futura para Conta Institucional da IADEMO**.

---

## 1. Testar Tudo Localmente Agora (Ambiente `.venv`)

Com o teu ambiente virtual activado na pasta do projecto:

```powershell
# 1. Regenerar o pacote Google Apps Script (sempre que alterares código)
python scripts\build_gas.py

# 2. Executar os 25 testes automatizados de qualidade e segurança
python tests\run_tests.py

# 3. Iniciar o servidor local completo (Portal Público + Admin + API simulada)
python scripts\dev_server.py
```

Depois abre no navegador:
- **Portal Público de Inscrições:** `http://localhost:8000/`
- **Página do Administrador:** `http://localhost:8000/admin/` (PIN local padrão: `IADEMO2026`)

---

## 2. Publicação Principal (Recomendada): Google Apps Script Web App

Esta é a arquitectura mais estável porque aloja Frontend, Admin e Backend no mesmo domínio seguro da Google, utilizando `google.script.run` sem barreiras de CORS.

### Passo 2.1 — Carregar os Ficheiros de `dist/gas/`
Todos os ficheiros já estão prontos e compilados na pasta [`dist/gas/`](../dist/gas):

1. Abre [https://script.google.com](https://script.google.com) com a conta **`lazarjeremias@gmail.com`** e cria um **Novo projecto** chamado `Inscricoes Formacao Teologica IADEMO`.
2. Clica em **Definições do Projecto (⚙️)** à esquerda e marca a caixa **"Mostrar ficheiro de manifesto 'appsscript.json' no editor"**.
3. Volta ao **Editor (`< >`)**:
   - Abre `appsscript.json` e substitui pelo conteúdo de `dist/gas/appsscript.json`.
   - Substitui o conteúdo de `Code.gs` por `dist/gas/Code.gs`.
   - Cria os restantes ficheiros de script (`+` → **Script**) copiando de `dist/gas/`:
     - `Config` (`Config.gs`)
     - `Utils` (`Utils.gs`)
     - `Security` (`Security.gs`)
     - `Database` (`Database.gs`)
     - `LogoData` (`LogoData.gs`)
     - `PDF` (`PDF.gs`)
     - `Email` (`Email.gs`)
     - `WhatsApp` (`WhatsApp.gs`)
     - `Registration` (`Registration.gs`)
     - `Admin` (`Admin.gs`)
   - Cria os 2 ficheiros HTML (`+` → **HTML**) com os nomes **exactos** (respeitando maiúscula inicial):
     - `Index` (colar conteúdo de `dist/gas/Index.html`)
     - `Admin` (colar conteúdo de `dist/gas/Admin.html`)

### Passo 2.2 — Inicializar Base de Dados e Drive (`setupProject`)
1. Na barra superior do editor Apps Script, selecciona o ficheiro `Database.gs`, escolhe a função **`setupProject`** no menu suspenso e clica em **Executar**.
2. Autoriza as permissões da conta `lazarjeremias@gmail.com`.
3. Copia e guarda em local seguro o **PIN Inicial do Painel Admin** apresentado no Registo de Execução.

### Passo 2.3 — Publicar o Link Público (Deploy)
1. Clica no botão azul **Implementar (Deploy) → Nova implementação (New deployment)**.
2. Clica na engrenagem ao lado de "Seleccionar tipo" e escolhe **Aplicação Web (Web app)**.
3. Preenche exactamente assim:
   - **Descrição:** `MVP v1.0 - Plataforma Inscrições IADEMO`
   - **Executar como (Execute as):** `Eu (lazarjeremias@gmail.com)`
   - **Quem tem acesso (Who has access):** `Qualquer pessoa (Anyone)`
4. Clica em **Implementar** e copia o **URL da Aplicação Web** (`https://script.google.com/macros/s/.../exec`):
   - **Link Público para divulgar aos candidatos:** `https://script.google.com/macros/s/.../exec`
   - **Link do Painel do Administrador (Secretaria):** `https://script.google.com/macros/s/.../exec?page=admin`

> **IMPORTANTE AO ACTUALIZAR CÓDIGO NO FUTURO:** Sempre que alterares código no Apps Script, vai a **Implementar → Gerir implementações → Editar (ícone lápis) → Versão: "Nova versão" → Implementar**. Assim o link público `/exec` mantém-se exactamente o mesmo!

---

## 3. Alternativa Rápida via Linha de Comandos (`clasp`)

Se tiveres Node.js instalado e preferires enviar `dist/gas/` pelo terminal sem copiar ficheiros manualmente:

```powershell
npm install -g @google/clasp
clasp login
# Copiar config/clasp.example.json para .clasp.json e colar o Script ID do projecto
Copy-Item config\clasp.example.json .clasp.json
python scripts\build_gas.py
clasp push
```

---

## 4. Alojamento Estático Opcional (GitHub Pages ou Netlify)

Se desejar um URL mais curto (ex.: `https://lazar-jeremias.github.io/project-inscricoes-iademo/`):
1. Publica primeiro o backend no Google Apps Script (Passo 2.3) para obter o URL `https://script.google.com/macros/s/SEU_ID/exec`.
2. Em `config/app.config.js`, preenche `apiEndpoint: 'https://script.google.com/macros/s/SEU_ID/exec'`.
3. No **Netlify** ou **GitHub Pages**, publica a raiz do repositório:
   - O módulo `controls/api.client.js` comunicará automaticamente via `POST text/plain;charset=utf-8` com confirmação JSON real do servidor.

---

## 5. Como Transferir no Futuro para Conta Institucional da IADEMO

1. Criar conta institucional da Igreja (ex.: `formacao@iademo.org` ou conta Google dedicada).
2. Partilhar a folha `BD_FORMACAO_TEOLOGICA`, a pasta `COMPROVATIVOS_FORMACAO_TEOLOGICA_IADEMO` e o projecto Apps Script com a nova conta e definir **Transferir propriedade**.
3. Na nova conta, alterar `ADMIN_OWNER_EMAIL` em `Config.gs` e criar uma **Nova implementação** executando como a nova conta institucional.
