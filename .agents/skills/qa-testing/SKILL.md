---
name: qa-testing
description: >-
  Use this skill when writing, running, or verifying unit, validation, security, concurrency, responsiveness, and end-to-end integration tests for the platform.
---

# 14. Quality Assurance & Testing (`qa-testing`)

## Nome
`qa-testing`

## Descrição
Governa os testes automatizados (`tests/run_tests.py` + função `runBackendSelfTests()` em `backend/`) e os cadernos de teste (`tests/frontend-tests.md`, `tests/backend-tests.md`, `tests/integration-tests.md`) cobrindo os 20+ cenários obrigatórios.

## Responsabilidade
Impedir regressões e exigir evidência real de execução antes de declarar qualquer fase ou módulo aprovado.

## Objectivos
Validar com testes executáveis todos os 20 cenários exigidos mais os cenários de Admin e WhatsApp:
1. Inscrição válida completa (telefone + email);
2. Nome incompleto (1 palavra ou caracteres inválidos);
3. Idade inferior a 12 anos;
4. Idade superior a 99 anos;
5. Telefone inválido (prefixo inválido ex. `81`, tamanho errado);
6. Email inválido;
7. Ausência simultânea de telefone e email (e sucesso quando só um está presente);
8. Curso não seleccionado / inexistente;
9. Horário não seleccionado / inválido;
10. Submissão repetida (duplicado bloqueado);
11. Geração sequencial de identificadores `TEO-YYYY-NNNN`;
12. Gravação correcta das 15 colunas e sanitização de fórmulas (`=`, `+`, `-`, `@`);
13. Geração de estrutura de dados e template de PDF;
14. Isolamento de arquivo privado no Drive (não exposição pública do link);
15. Formatação e fluxo de envio de email;
16. Resiliência perante falha no envio de email (inscrição preservada);
17. Resiliência perante falha na geração de PDF no Drive (inscrição preservada);
18. Acessibilidade (`labels`, `aria`, contraste, navegação por teclado);
19. Responsividade mobile-first;
20. Submissões simultâneas / concorrência sem colisão de IDs;
21. Autenticação e autorização do Painel do Administrador + exportação CSV;
22. Formatação de links WhatsApp (`+258843608914` e candidatos) e privacidade de `lazarjeremias@gmail.com`.

## Instruções de Execução
1. Executar `.\.venv\Scripts\python.exe tests\run_tests.py` para testar automaticamente validadores, sanitizadores, servidor local de API, concorrência multi-thread, segurança anti-vazamento de email e integridade do bundle `dist/gas/`.
2. Registar os resultados reais nos ficheiros em `tests/` e em `PROJECT_STATUS.md`.

## Regras Técnicas
- Proibido marcar testes como aprovados sem executar o comando e confirmar `exit code 0`.
- Testar explicitamente que nenhum ficheiro público contém `lazarjeremias@gmail.com`.

## Critérios de Qualidade
- 100% dos testes automatizados a passar (`PASS`).
- Relatório claro separando testes executados localmente dos testes de fumo pós-deploy na conta Google do utilizador.

## Checklist de Validação
- [ ] `tests/run_tests.py` executa e passa todos os cenários com código `0`?
- [ ] Concorrência simulada (ex.: 10 pedidos paralelos) gera 10 IDs únicos `TEO-YYYY-0001..0010`?
- [ ] Teste automatizado confirma zero ocorrências de `lazarjeremias@gmail.com` no frontend/PDF público?

## Condições para Activar o Skill
Activar após qualquer implementação ou alteração funcional, antes de commits importantes e antes de qualquer entrega.
