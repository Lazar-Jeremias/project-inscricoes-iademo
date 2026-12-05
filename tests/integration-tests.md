# Caderno de Testes — Integração Ponta-a-Ponta

## 1. Testes Executados Automaticamente no Ambiente Local (`.venv`)
- **Suite:** `tests/run_tests.py`
- **Resultado:** `25 APROVADOS | 0 FALHADOS` (Exit Code `0`)
- **Cobertura:** Skills Antigravity, Validadores, Concorrência, Sanitizadores, WhatsApp `+258843608914`, Privacidade de Email, Painel Admin e Compilação `dist/gas/`.

## 2. Checklist de Teste de Fumo Pós-Deploy na Conta Google (`lazarjeremias@gmail.com`)
Estes 5 passos dependem da publicação real no Google Apps Script do utilizador (descrita passo a passo em `docs/DEPLOYMENT.md`):
1. [ ] Executar `setupProject()` no Google Apps Script e confirmar criação da folha `BD_FORMACAO_TEOLOGICA` e da pasta privada `COMPROVATIVOS_FORMACAO_TEOLOGICA_IADEMO` no Google Drive.
2. [ ] Abrir o link público `/exec` num smartphone e submeter 1 inscrição real de teste.
3. [ ] Confirmar recepção imediata do `Comprovativo_TEO-2026-0001.pdf` no navegador e arquivo da cópia na pasta privada do Google Drive.
4. [ ] Confirmar recepção do email HTML com anexo PDF (se email foi preenchido) e funcionamento do botão WhatsApp (`+258 84 360 8914`).
5. [ ] Abrir `?page=admin`, entrar com o `ADMIN_ACCESS_PIN`, alterar estado para `ADMITIDO`, exportar CSV e eliminar a linha de teste antes de divulgar o link oficial aos membros.
