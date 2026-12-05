# Guia de Utilização — Candidatos e Secretaria (Administrador)

## Parte 1 — Fluxo do Candidato (Página Pública)
1. O candidato acede ao link público no telemóvel, tablet ou computador.
2. Consulta os **Cursos Disponíveis** e os **Horários** (Opção A: Meio da semana 18h00–20h00; Opção B: Sábados a partir das 08h00).
3. Preenche o formulário:
   - **Dados Pessoais:** Nome completo, Sexo, Idade (12–99), Classe/Nível e pelo menos um contacto (Telefone moçambicano `+258` ou Email).
   - **Dados da Formação:** Curso pretendido, card do Horário e caixa de Consentimento.
4. Clica em **CONFIRMAR INSCRIÇÃO**.
5. Recebe imediatamente no ecrã o seu número oficial (`TEO-2026-0001`), o **download automático do comprovativo `Comprovativo_TEO-2026-0001.pdf`**, opção de **Imprimir** e botão para **Confirmar no WhatsApp da Secretaria (`+258 84 360 8914`)**.

---

## Parte 2 — Gestão pela Secretaria (Página do Administrador)

Aceder a `?page=admin` (no Apps Script) ou `/admin/` (em servidor local/estático) e introduzir o **PIN de Administração**.

### A. Gerir Inscrições e Admissões (Aba *Inscrições & Pautas*)
- **Pesquisar e Filtrar:** Filtre por Curso (ex.: *Teologia Básica*), Horário (ex.: *Final de semana*) ou Estado para ver apenas uma turma específica.
- **Alterar Estado:** Clique em **Gerir** numa inscrição para mudar de `INSCRIÇÃO REGISTADA` para `EM ANÁLISE`, `ADMITIDO`, `LISTA DE ESPERA` ou `CANCELADO`, adicionando observações internas.
- **Contactar Candidato via WhatsApp (1-Clique):** Clique no botão verde **WhatsApp** na tabela ou escolha um dos 4 modelos prontos na janela de gestão (*Confirmar Recepção*, *Notificar Admissão*, *Aviso Início das Aulas*, *Pedir Regularização*).
- **2.ª Via de PDF e Email:** Gere imediatamente a 2.ª via do PDF, abra a cópia arquivada no Google Drive ou clique em **Reenviar Email de Confirmação**.
- **Exportar Pauta para Excel:** Seleccione o Curso e Horário desejados nos filtros e clique em **Exportar Pauta CSV (Excel)** para obter a lista de presença pronta a abrir no Microsoft Excel.

### B. Abrir/Fechar Inscrições e Alterar Cursos (Aba *Configurações do Ciclo*)
Sem precisar de programador:
- Mude **Estado das Inscrições Públicas** para `ENCERRADAS` no fim do prazo (ou defina datas automáticas de abertura e fecho).
- Adicione ou remova cursos na caixa **Cursos Disponíveis (1 por linha)** e clique em **Guardar Configurações**. A página pública actualiza-se automaticamente.
