# PDFMaster — Plano do Projeto

## Objetivo

Plataforma web de manipulação de documentos PDF e imagens, inspirada na categoria
de ferramentas do iLovePDF, com identidade visual, arquitetura e experiência
próprias. Objetivo duplo: produto funcional para uso real e portfólio
full stack demonstrando POO, SOLID, arquitetura em camadas, segurança e testes.

## Escopo

### Dentro do escopo (v1)
- Conversão: imagem → PDF, PDF → imagem, OCR (extração de texto)
- Organização: juntar, dividir, organizar (reordenar/girar/remover), girar
- Otimização: compressão, marca-d'água
- Segurança: proteger com senha (AES-256), desbloquear com senha

### Fora do escopo (v1)
- Contas de usuário, login, histórico, cobrança
- Edição de conteúdo PDF (texto, imagens, anotações)
- Assinatura digital, formulários
- Banco de dados (não há persistência — decisão consciente)

## Funcionalidades

| Ferramenta | Endpoint | Bibliotecas |
|---|---|---|
| Imagem → PDF | POST /api/pdf/images-to-pdf | pdf-lib, sharp |
| PDF → imagem | POST /api/pdf/pdf-to-images | pdfjs-dist, canvas, sharp |
| OCR | POST /api/pdf/ocr | pdfjs-dist, tesseract.js |
| Juntar | POST /api/pdf/merge | pdf-lib |
| Dividir | POST /api/pdf/split | pdf-lib |
| Organizar | POST /api/pdf/organize | pdf-lib |
| Girar | POST /api/pdf/rotate | pdf-lib |
| Comprimir | POST /api/pdf/compress | pdf-lib |
| Marca-d'água | POST /api/pdf/watermark | pdf-lib |
| Proteger | POST /api/pdf/protect | qpdf (WASM) |
| Desbloquear | POST /api/pdf/unlock | qpdf (WASM) |

## Stack tecnológica

- **Frontend**: React 18, TypeScript, Vite 5, React Router 6, Lucide React,
  pdfjs-dist (visualização), CSS com design tokens (sem framework de UI)
- **Backend**: Node.js, TypeScript, Express 4, Zod, Multer 2, Helmet, CORS,
  express-rate-limit, Pino
- **Processamento**: pdf-lib, pdfjs-dist, canvas (node-canvas), sharp,
  tesseract.js, @neslinesli93/qpdf-wasm, fflate (ZIP)
- **Testes**: Vitest, Supertest, React Testing Library, jsdom
- **Hospedagem**: Vercel (frontend), Render/Railway (backend)

## Arquitetura

Monorepo com `frontend/` e `backend/` independentes.

Backend em camadas (ver ARCHITECTURE.md):
`domain` (tipos + portas) → `application` (use cases) →
`infrastructure` (serviços pdf-lib/pdfjs/qpdf) → `presentation` (Express).

Frontend: páginas + features; componente `ToolWorkspace` reutilizável para
todas as ferramentas; registro declarativo de ferramentas (`tools.ts`).

## Estrutura de diretórios

Ver README.md — seção "Estrutura de diretórios".

## Estratégia de testes

- Backend: Vitest — testes unitários dos serviços de PDF (PDFs gerados em
  memória) e testes de API com Supertest (endpoints, validações, erros).
- Frontend: Vitest + Testing Library — utilitários e registro de ferramentas.
- Critério: funcionalidade só é "concluída" com teste passando e verificação
  manual do fluxo upload → processamento → download.

## Estratégia de segurança

- Verificação de conteúdo real (magic bytes), não só extensão/MIME
- Limites de tamanho (50 MB/arquivo) e quantidade (20 arquivos)
- Rate limiting por IP, Helmet, CORS restritivo a origens configuradas
- Validação Zod de todos os campos; erros padronizados sem stack traces
- Senhas nunca logadas (redact do Pino); uploads apenas em memória
- Nada é persistido: buffers descartados após a resposta

## Hospedagem

- Frontend: Vercel (SPA, build estático)
- Backend: serviço Node compatível com processos longos (Render ou Railway)
- Sem banco de dados — v1 não requer persistência

## Limitações técnicas

- Compressão PDF: pdf-lib não reamostra imagens raster; a compressão é
  re-serialização com object streams. Se não houver ganho, o original volta.
- OCR: PDFs escaneados limitados a 15 páginas/operação; qualidade depende
  da resolução do documento. Treinamento do Tesseract baixado sob demanda.
- PDF → imagem: máximo 50 páginas por operação.
- Multer em memória: arquivos grandes consomem RAM do servidor.
- qpdf-wasm: criptografia AES-256 funciona, mas é a build WASM (mais lenta
  que binário nativo).
