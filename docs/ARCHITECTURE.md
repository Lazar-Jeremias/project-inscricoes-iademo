# Arquitectura Técnica — Plataforma de Inscrições IADEMO

## 1. Visão Geral em Arquitectura Limpa

```mermaid
flowchart TD
    subgraph Client["Camada de Apresentação (Browser / Mobile)"]
        PUB["Portal Público (frontend/index.html)"]
        ADM["Página do Administrador (admin/index.html)"]
    end

    subgraph CleanCore["Núcleo Modular Cliente (Clean Architecture)"]
        CTRL["controls/ (registration, admin, api.client)"]
        UTIL["utils/ (validators +258, sanitizers, whatsapp)"]
        PDFC["manage_pdf/ (jsPDF + Logotipo IADEMO Base64)"]
        CFG["config/ (app.config.js defaults públicos)"]
    end

    subgraph GAS["Camada Backend — Google Apps Script (backend/*.gs)"]
        CODE["Code.gs (doGet / doPost / google.script.run)"]
        SEC["Security.gs (Honeypot, Rate Limit, PIN Auth, Brute-Force Lock)"]
        REG["Registration.gs (LockService + Fluxo Transaccional)"]
        ADMS["Admin.gs (KPIs, Estados, Configs, Reenvios)"]
        PDFS["PDF.gs (HTML -> Blob PDF Privado)"]
        MAIL["Email.gs (Gmail HTML + Anexo + Suporte Alias Send-As)"]
        WAS["WhatsApp.gs (wa.me +258843608914 + Cloud API Hook)"]
    end

    subgraph Storage["Persistência Privada Google Workspace (lazarjeremias@gmail.com)"]
        SHEETS[("Google Sheets: BD_FORMACAO_TEOLOGICA")]
        DRIVE[("Google Drive Privado: Comprovativos PDF")]
        GMAIL["Gmail / Alias Institucional"]
    end

    PUB --> CTRL
    ADM --> CTRL
    CTRL --> UTIL
    CTRL --> PDFC
    CTRL --> CFG
    CTRL -->|"google.script.run OU POST JSON CORS-Safe"| CODE
    CODE --> SEC
    CODE --> REG
    CODE --> ADMS
    REG --> SHEETS
    REG --> PDFS --> DRIVE
    REG --> MAIL --> GMAIL
    REG --> WAS
    ADMS --> SHEETS
```

## 2. Fluxo Sequencial de Submissão de Inscrição

```mermaid
sequenceDiagram
    actor C as Candidato (Telemóvel/PC)
    participant UI as Portal Público + Controls
    participant GAS as Apps Script (Registration.gs)
    participant S as Google Sheets (LockService)
    participant D as Google Drive (Privado)
    participant M as Gmail (Email.gs)

    C->>UI: Clica em "CONFIRMAR INSCRIÇÃO"
    UI->>UI: Valida campos (+258, idade 12-99, contacto, consentimento)
    UI->>GAS: Envia dados normalizados (com spinner activo)
    GAS->>GAS: Verifica Honeypot, janela aberta, validações e Rate Limit
    GAS->>S: Adquire LockService (20s) + verifica duplicado
    GAS->>S: Gera TEO-2026-NNNN e grava as 15 colunas em INSCRICOES
    GAS->>S: Liberta LockService
    GAS->>D: Gera PDF oficial e arquiva em pasta PRIVADA (try/catch isolado)
    GAS->>M: Envia email HTML + PDF anexo se email informado (try/catch isolado)
    GAS->>S: Actualiza PDF_ID, PDF_LINK_PRIVADO e ESTADO_EMAIL
    GAS-->>UI: Retorna confirmação segura (ID oficial, sem expor link do Drive)
    UI->>C: Exibe Ecrã de Sucesso + Download Automático PDF + Botão WhatsApp Secretaria
```

## 3. Decisões Técnicas Críticas
1. **Comunicação Sem Alucinações de CORS:** Quando alojado no Google Apps Script Web App, `controls/api.client.js` utiliza `google.script.run`. Quando alojado externamente (GitHub Pages / Netlify), utiliza `fetch` `POST` com `Content-Type: text/plain;charset=utf-8` (evitando bloqueio de preflight `OPTIONS` no Apps Script) e lê o JSON real retornado por `ContentService`. Nunca se utiliza `mode: 'no-cors'`.
2. **Isolamento de Falhas Secundárias:** A inscrição é gravada primeiro no Google Sheets dentro de `LockService`. Se a quota diária do Gmail esgotar ou o Drive falhar momentaneamente, o registo **não é perdido**; o erro fica registado na folha `LOGS` e o candidato descarrega imediatamente o seu PDF gerado no navegador.
3. **Empacotamento Duplo (`scripts/build_gas.py`):** Mantém o código-fonte limpo e separado por pastas no repositório e gera automaticamente `dist/gas/` com HTML auto-contido para o `HtmlService` do Google Apps Script.
