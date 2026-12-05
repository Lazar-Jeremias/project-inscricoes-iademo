# Caderno de Testes — Backend & Segurança

**Comando de Verificação Automatizada:** `.\.venv\Scripts\python.exe tests\run_tests.py`

| ID | Cenário | Resultado | Evidência Técnica |
|---|---|---|---|
| BE-01 | Geração atómica de ID `TEO-2026-0001` | APROVADO | `TC-01` + `LockService` em `Registration.gs` |
| BE-02 | Submissões simultâneas sem colisão de IDs | APROVADO | `TC-13` (10 threads simultâneas -> 10 IDs únicos) |
| BE-03 | Bloqueio de submissão repetida | APROVADO | `TC-12` (`hasExistingDuplicate_`) |
| BE-04 | Protecção contra Formula Injection (`=`, `+`, `-`, `@`) | APROVADO | `TC-14` (`sanitizeForSheet_`) |
| BE-05 | Bloqueio de bots via Honeypot oculto | APROVADO | `TC-15` (`checkHoneypot_`) |
| BE-06 | Não exposição de `pdfLinkPrivado` ao público | APROVADO | `TC-18` em `Registration.gs` |
| BE-07 | Protecção por PIN/Sessão no Painel do Administrador | APROVADO | `TC-20`, `TC-21`, `TC-22` em `Security.gs` / `Admin.gs` |
| BE-08 | Encerramento dinâmico de inscrições via `CONFIGURACOES` | APROVADO | `TC-23` |
