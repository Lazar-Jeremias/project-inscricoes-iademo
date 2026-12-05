---
name: pdf-receipt-generator
description: >-
  Use this skill when creating or modifying client-side jsPDF receipt generation, embedded IADEMO logo rendering, receipt printing, or server-side HTML-to-PDF archiving in Google Drive.
---

# 09. PDF Receipt Generator (`pdf-receipt-generator`)

## Nome
`pdf-receipt-generator`

## Descrição
Governa todo o módulo `manage_pdf/` e `backend/PDF.gs`, assegurando geração instantânea do comprovativo PDF no navegador via `jsPDF` (download automático, novo download e impressão) e arquivo privado da cópia oficial no Google Drive.

## Responsabilidade
Garantir que todo comprovativo emitido (`Comprovativo_TEO-YYYY-NNNN.pdf`) tenha layout institucional solene da IADEMO, inclua o logotipo oficial sem falhas de CORS, apresente os dados exactos registados no servidor e exiba o estado `INSCRIÇÃO REGISTADA`.

## Objectivos
1. Gerar no cliente (`manage_pdf/pdf-receipt-client.js`) um documento A4 vertical elegante com:
   - Cabeçalho institucional azul-marinho e filete dourado, logotipo oficial `IADEMO` em Base64 (`manage_pdf/logo-data.js`), Nome da Igreja, Departamento de Formação Teológica e título **`COMPROVATIVO DE INSCRIÇÃO`**;
   - Destaque para `Número de Inscrição` (`TEO-YYYY-NNNN`), `Data e Hora` e selo **`ESTADO: INSCRIÇÃO REGISTADA`**;
   - Tabela/grelha estruturada com `Nome Completo`, `Sexo`, `Idade`, `Classe`, `Telefone`, `Email` (`Não informado` se vazio), `Curso` e `Horário`;
   - Rodapé oficial obrigatório:
     > "A sua inscrição foi registada com sucesso.
     > Aguarde informações adicionais da secretaria sobre o início das aulas.
     > Apresente este comprovativo na secretaria da Igreja sempre que solicitado."
   - Contacto institucional da Secretaria (`WhatsApp: +258 84 360 8914`) — **sem nunca mostrar `lazarjeremias@gmail.com`**.
2. Gerar no servidor (`backend/PDF.gs`) um Blob PDF equivalente via `HtmlService` -> `.getAs(MimeType.PDF)` e guardar na pasta privada do Google Drive (`DriveApp.getFolderById`), gravando `PDF_ID` e `PDF_LINK_PRIVADO` na folha `INSCRICOES` sem activar partilha pública (`ANYONE_WITH_LINK` proibido).

## Instruções de Execução
1. Carregar sempre o logotipo a partir da constante Base64 gerada de `logotipo/logo_iademo.png` para evitar erros de imagem cruzada no `jsPDF`.
2. Nomear estritamente o ficheiro como `Comprovativo_${idInscricao}.pdf` (ex.: `Comprovativo_TEO-2026-0001.pdf`).
3. Disponibilizar três acções no ecrã de sucesso:
   - Download automático após confirmação (com fallback caso o browser bloqueie downloads automáticos);
   - Botão **Descarregar Comprovativo (PDF)**;
   - Botão **Imprimir Comprovativo** (abre janela/blob PDF pronta para impressão).

## Regras Técnicas
- Nunca gerar comprovativo oficial antes de receber o `idInscricao` confirmado pelo backend.
- Ficheiros PDF arquivados no Google Drive permanecem privados à conta proprietária e equipa autorizada.
- Nunca incluir `lazarjeremias@gmail.com` no PDF.

## Critérios de Qualidade
- Acentos da língua portuguesa (`ç`, `ã`, `õ`, `é`, `ê`, `á`, `í`, `ó`, `ú`, `ª`) renderizados perfeitamente tanto no `jsPDF` quanto no PDF do Drive.
- Documento cabe integralmente numa única página A4 sem cortes.

## Checklist de Validação
- [ ] O ficheiro descarregado chama-se `Comprovativo_TEO-YYYY-NNNN.pdf`?
- [ ] O logotipo oficial da IADEMO aparece nítido no cabeçalho?
- [ ] O estado indica `INSCRIÇÃO REGISTADA` (e nunca `ADMITIDO`)?
- [ ] Nenhum link público é criado no Google Drive nem exposto ao público?
- [ ] O email pessoal do administrador não consta em nenhuma parte do PDF?

## Condições para Activar o Skill
Activar ao modificar `manage_pdf/`, `backend/PDF.gs`, layout do comprovativo, logotipo ou fluxo de impressão/download.
