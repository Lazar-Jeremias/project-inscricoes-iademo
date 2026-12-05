# Caderno de Testes — Frontend & Acessibilidade

**Comando de Verificação Automatizada:** `.\.venv\Scripts\python.exe tests\run_tests.py`

| ID | Cenário | Resultado | Evidência Técnica |
|---|---|---|---|
| FE-01 | Renderização das 8 secções institucionais | APROVADO | `frontend/index.html` + `frontend/js/public-app.js` |
| FE-02 | Validação de nome incompleto (< 2 palavras) | APROVADO | `TC-02` em `tests/run_tests.py` |
| FE-03 | Validação de idade < 12 e > 99 | APROVADO | `TC-03` e `TC-04` em `tests/run_tests.py` |
| FE-04 | Validação e normalização telefone MZ (`82..87`) | APROVADO | `TC-05` e `TC-06` em `tests/run_tests.py` |
| FE-05 | Validação de email e regra Telefone OU Email | APROVADO | `TC-07` e `TC-08` em `tests/run_tests.py` |
| FE-06 | Selecção única por cards de horário (clique + teclado) | APROVADO | `role="radiogroup"`, `aria-checked`, `Enter`/`Space` |
| FE-07 | Geração de PDF A4 com logotipo IADEMO em Base64 | APROVADO | `manage_pdf/pdf-receipt-client.js` + `logo-data.js` |
| FE-08 | Privacidade absoluta de `lazarjeremias@gmail.com` no código cliente | APROVADO | `TC-16` confirma 0 ocorrências em HTML/CSS/JS/PDF |
| FE-09 | Responsividade Mobile-First (`320px` a `1920px`) | APROVADO | Grelhas Tailwind `sm:`, `md:`, `lg:` sem overflow |
