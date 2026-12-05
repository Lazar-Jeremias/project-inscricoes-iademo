# Estratégia de MVP e Evolução Modular — Plataforma de Inscrições IADEMO

## 1. Visão do Produto
Disponibilizar ao **Departamento de Formação Teológica da IADEMO** uma plataforma digital própria, institucional, gratuita em infraestrutura base, segura e adaptada à realidade móvel de Moçambique (`+258`), eliminando fichas em papel dispersas, erros de transcrição e falta de comprovativo imediato para os candidatos.

## 2. Princípio do MVP Completo (v1.0 — Entrega Actual)
Ao contrário de um protótipo meramente visual, o **MVP v1.0** entregue neste repositório é **operacional de ponta a ponta**:

| Módulo | Escopo no MVP v1.0 (Implementado) | Valor Institucional Imediato |
|---|---|---|
| **Portal Público (`frontend/`)** | 8 secções institucionais, cursos dinâmicos, cards de horário, validação em tempo real e modo "Inscrições Encerradas". | Candidato inscreve-se em < 2 minutos pelo telemóvel. |
| **Motor de Validação (`utils/` + `backend/`)** | Nome completo, idade `12-99`, telefone MZ (`+258 82..87`), regra telefone OU email, consentimento, anti-duplicado e honeypot. | Base de dados limpa e padronizada desde o primeiro registo. |
| **Backend & BD (`backend/` + `db/`)** | Google Apps Script + `LockService` + ID `TEO-YYYY-NNNN` + `BD_FORMACAO_TEOLOGICA` (`INSCRICOES`, `CONFIGURACOES`, `LOGS`, `AUDITORIA_ADMIN`). | Zero custo de servidor, zero colisão de IDs em acessos simultâneos. |
| **Manage PDF (`manage_pdf/` + `PDF.gs`)** | Download imediato no browser (`jsPDF` com logotipo oficial IADEMO em Base64), botão imprimir e cópia privada no Google Drive. | Candidato recebe recibo oficial na hora; secretaria tem arquivo seguro. |
| **Notificações (`Email.gs` + `WhatsApp`)** | Email HTML com PDF anexo + suporte a alias institucional (ocultando `lazarjeremias@gmail.com`) + WhatsApp `wa.me` (`+258 84 360 8914`). | Funciona tanto para quem tem email como para quem usa apenas WhatsApp/telefone. |
| **Página do Administrador (`admin/`)** | Login seguro por PIN/Sessão, KPIs, pesquisa, filtros, mudança de estado (`REGISTADA` -> `ADMITIDO`), exportação CSV/Excel, WhatsApp 1-clique e editor visual de `CONFIGURACOES`. | A coordenação gere turmas, cursos e admissões sem tocar em código. |
| **Ambiente Local de Simulação (`scripts/dev_server.py`)** | Servidor Python local (`.venv`) que emula 100% dos endpoints do Apps Script usando `db/local_dev_db.json`. | Permite testar tudo localmente antes e depois de publicar na nuvem Google. |

## 3. Evolução Modular Pós-MVP (Sem Reconstruir a Base)
Graças à Arquitectura Limpa implementada, futuras fases acoplam-se sem alterar o núcleo:
- **Fase v1.1 (Identidade de Email Dedicada):** Configurar alias verificado (`formacao.iademo@gmail.com` ou `@iademo.org`) em `CONFIGURACOES -> SEND_AS_ALIAS` — já suportado nativamente em `Email.gs`!
- **Fase v1.2 (Gestão de Vagas por Turma/Horário):** Adicionar limite numérico opcional por curso/horário na folha `CONFIGURACOES` para passagem automática a `LISTA DE ESPERA`.
- **Fase v2.0 (Transferência para Google Workspace Institucional & WhatsApp Cloud API):** Migrar propriedade da Spreadsheet/Script para conta oficial da IADEMO e activar `WHATSAPP_CLOUD_API_ENABLED = true` em `backend/WhatsApp.gs` caso a Igreja registe conta Meta Business verificada.
