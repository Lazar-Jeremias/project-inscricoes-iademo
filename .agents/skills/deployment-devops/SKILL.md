---
name: deployment-devops
description: >-
  Use this skill when packaging the Google Apps Script bundle (dist/gas/), configuring clasp or manual Apps Script deployment, setting up Git/GitHub (Lazar-Jeremias/project-inscricoes-iademo), or configuring static hosting on GitHub Pages or Netlify.
---

# 15. Deployment & DevOps (`deployment-devops`)

## Nome
`deployment-devops`

## Descrição
Automatiza o empacotamento para Google Apps Script (`scripts/build_gas.py` -> `dist/gas/`), o servidor local de pré-visualização (`scripts/dev_server.py`), o controlo de versões Git (`https://github.com/Lazar-Jeremias/project-inscricoes-iademo.git`) e os procedimentos de publicação em Google Apps Script Web App, GitHub Pages e Netlify.

## Responsabilidade
Tornar o deployment simples, reproduzível, seguro e documentado passo a passo, indicando com exactidão o que o administrador humano precisa de criar/autorizar na sua conta Google e GitHub.

## Objectivos
1. Gerar automaticamente em `dist/gas/` todos os ficheiros prontos para Google Apps Script (`appsscript.json`, `.gs` e `Index.html` + `Admin.html` auto-contidos com CSS, JS e logotipo Base64 embutidos para zero dependências quebradas no `HtmlService`).
2. Configurar o repositório Git local apontando para `https://github.com/Lazar-Jeremias/project-inscricoes-iademo.git` (`branch main`) com `.gitignore` rigoroso.
3. Documentar em `docs/DEPLOYMENT.md` os dois modos de publicação:
   - **Modo A (Recomendado Principal):** Google Apps Script Web App (`Execute as: Me (lazarjeremias@gmail.com)`, `Who has access: Anyone`), usando `google.script.run` nativo, link público de inscrição e `?page=admin` para administração.
   - **Modo B (Híbrido Frontend Estático):** Frontend no GitHub Pages / Netlify comunicando via `POST text/plain;charset=utf-8` com a URL `/exec` do Apps Script Web App.
4. Documentar transferência futura de propriedade de `lazarjeremias@gmail.com` para conta institucional própria da IADEMO.

## Instruções de Execução
1. Correr `.\.venv\Scripts\python.exe scripts\build_gas.py` e validar que todos os ficheiros em `dist/gas/` foram gerados.
2. Verificar `git status` para garantir que `.venv/`, `db/local_dev_db.json` e `.env` nunca entram num commit.
3. Explicar claramente ao utilizador cada permissão OAuth solicitada pelo Google na primeira execução de `setupProject()`.

## Regras Técnicas
- Ao actualizar código no Google Apps Script, lembrar sempre de criar **Nova Versão / Gerir Implementações -> Editar -> Nova Versão** para manter ou publicar as alterações no URL `/exec`.
- Nunca guardar tokens pessoais do GitHub ou senhas em ficheiros do repositório.

## Critérios de Qualidade
- O utilizador consegue testar localmente em 5 segundos (`python scripts/dev_server.py`) e publicar no Google Apps Script em menos de 10 minutos seguindo `docs/DEPLOYMENT.md`.

## Checklist de Validação
- [ ] `dist/gas/` contém todos os `.gs`, `Index.html`, `Admin.html` e `appsscript.json` actualizados?
- [ ] `.gitignore` protege `.venv/`, segredos e base de dados local de testes?
- [ ] O remoto `origin` aponta para `https://github.com/Lazar-Jeremias/project-inscricoes-iademo.git`?
- [ ] `docs/DEPLOYMENT.md` explica criação de acessos, `setupProject()`, aliases de email e actualização de versões?

## Condições para Activar o Skill
Activar ao preparar builds, configurar Git/GitHub, gerar `dist/gas/` ou instruir o utilizador sobre publicação e manutenção em produção.
