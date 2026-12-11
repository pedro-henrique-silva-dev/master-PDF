# PDFMaster

**🔗 Produção**: Frontend — https://frontend-pedro-henrique-silva-dev.vercel.app
API — https://pdfmaster-api-he3q.onrender.com

Plataforma web de manipulação de documentos PDF e imagens — juntar, dividir,
comprimir, converter, organizar, aplicar marca-d'água, extrair texto (OCR) e
proteger com senha. Processamento real no backend, interface premium no
frontend.

## Tecnologias

| Camada | Stack |
|---|---|
| Frontend | React 18 · TypeScript · Vite · React Router · pdfjs-dist · CSS Tokens |
| Backend | Node.js · TypeScript · Express · Zod · Multer · Helmet · Pino |
| PDF | pdf-lib · pdfjs-dist · node-canvas · sharp |
| OCR | tesseract.js |
| Segurança | @neslinesli93/qpdf-wasm (AES-256) |
| Testes | Vitest · Supertest · Testing Library |
| Deploy | Vercel (frontend) · Render/Railway (backend) |

## Funcionalidades

- **Conversão**: Imagem→PDF, PDF→imagem, OCR (texto de PDFs/imagens)
- **Organização**: Juntar, Dividir, Organizar (arrastar páginas), Girar
- **Otimização**: Comprimir, Marca-d'água
- **Segurança**: Proteger (AES-256), Desbloquear

## Arquitetura

Clean/hexagonal em camadas — ver `docs/ARCHITECTURE.md`.

```
backend/src/
├── domain/          # tipos + portas (interfaces) — zero dependências externas
├── application/     # use cases — injeção de dependência via construtor
├── infrastructure/  # serviços concretos (pdf-lib, pdfjs, qpdf, sharp, tesseract)
├── presentation/    # Express: routes, controllers, middlewares, validators
│   └── container.ts # composition root (DI)
└── shared/          # config, erros, logger, respostas
```

**POO/SOLID**: cada operação é uma classe com responsabilidade única
(`PdfMerger`, `PdfSplitter`, `PdfCompressor`…), implementando portas do
domínio. Use cases dependem de abstrações; o container resolve as dependências.

## Estrutura de diretórios

```
├── frontend/
│   └── src/
│       ├── components/   # ui/ (Button, Modal, Toast…) + layout/ + ToolCard
│       ├── features/tools/ # registry + ToolWorkspace + OrganizeTool + opções
│       ├── hooks/ services/ lib/ pages/ styles/ types/
├── backend/src/         # camadas (ver acima)
├── docs/                # PROJECT_PLAN, DESIGN_SYSTEM, ARCHITECTURE, API
└── package.json         # workspaces
```

## Instalação e execução

```bash
npm install
cp .env.example .env       # ajuste se necessário

npm run dev:backend        # API em http://localhost:4000
npm run dev:frontend       # app em http://localhost:5173 (proxy /api → :4000)
```

## Build e produção

```bash
npm run build              # build backend (tsc) + frontend (vite)
npm start -w backend       # node dist/main.js
npm run preview -w frontend
```

## Testes

```bash
npm test                   # backend (16 testes) + frontend (7 testes)
npm run lint               # typecheck dos dois pacotes
```

## Configuração (.env)

| Var | Default | Descrição |
|---|---|---|
| `PORT` | 4000 | porta da API |
| `CORS_ORIGIN` | http://localhost:5173 | origens permitidas (vírgula) |
| `MAX_FILE_SIZE_MB` | 50 | limite por arquivo |
| `MAX_FILES` | 20 | arquivos por requisição |
| `RATE_LIMIT_WINDOW_MS` / `RATE_LIMIT_MAX` | 60000 / 60 | rate limit |
| `VITE_API_URL` | /api | URL da API no frontend (build) |

## Deploy

- **Frontend → Vercel**: importe o repo, root directory `frontend`,
  build `npm run build`, output `dist`. Variável `VITE_API_URL` = URL da API.
- **Backend → Render/Railway**: root `backend`, build `npm run build`,
  start `npm start`, envs conforme `.env.example`.

## Limitações conhecidas

- Compressão PDF: re-serialização sem reamostragem de imagens raster;
  sem ganho → arquivo original retornado.
- OCR: PDFs escaneados limitados a 15 páginas/operação.
- PDF→imagem: máx. 50 páginas/operação.
- Uploads em memória (sem streaming) — adequado para os limites configurados.

## Documentação

- `docs/PROJECT_PLAN.md` — escopo, stack, limitações
- `docs/DESIGN_SYSTEM.md` — identidade visual e componentes
- `docs/ARCHITECTURE.md` — camadas, SOLID, padrões
- `docs/API.md` — referência completa dos endpoints
- `docs/DEPLOY_REPORT.md` — relatório de publicação
- `docs/FINAL_REPORT.md` — relatório final
