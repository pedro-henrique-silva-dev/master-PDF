# PDFMaster

[![Frontend](https://img.shields.io/badge/frontend-Vercel-000000?logo=vercel&logoColor=white)](https://frontend-pedro-henrique-silva-dev.vercel.app)
[![Backend](https://img.shields.io/badge/backend-Render-46E3B7?logo=render&logoColor=black)](https://pdfmaster-api-he3q.onrender.com)
[![Tests](https://img.shields.io/badge/tests-23%20passing-brightgreen)]()
[![License](https://img.shields.io/badge/license-MIT-blue)]()

**Plataforma web de manipulação de documentos PDF e imagens** — juntar, dividir,
comprimir, converter, organizar páginas, aplicar marca-d'água, extrair texto via
OCR e proteger com senha AES-256. Processamento real no backend, interface
premium no frontend, sem cadastro e sem banco de dados.

🔗 **Produção**: [frontend-pedro-henrique-silva-dev.vercel.app](https://frontend-pedro-henrique-silva-dev.vercel.app) · API: [pdfmaster-api-he3q.onrender.com](https://pdfmaster-api-he3q.onrender.com)

---

## Capturas de tela

### Página inicial

![Página inicial do PDFMaster](docs/screenshots/home.png)

### Modo escuro

![PDFMaster em modo escuro](docs/screenshots/home-dark.png)

### Catálogo de ferramentas

![Página de ferramentas](docs/screenshots/tools.png)

### Ferramenta em uso — Juntar PDFs

Arquivos selecionados e resultado pronto para download:

![Juntar PDFs com arquivos selecionados](docs/screenshots/tool-merge-files.png)
![Resultado do merge com botão de download](docs/screenshots/tool-merge-result.png)

### Compressão com comparação de tamanho

![Resultado da compressão mostrando tamanho original e final](docs/screenshots/tool-compress-result.png)

### Organização de páginas

![Organizar PDF com miniaturas de páginas](docs/screenshots/tool-organize.png)

### Responsividade

![PDFMaster no mobile](docs/screenshots/home-mobile.png)

---

## Funcionalidades

| Categoria | Ferramentas |
|---|---|
| **Conversão** | Imagem → PDF · PDF → imagem · OCR (extração de texto) |
| **Organização** | Juntar PDFs · Dividir · Organizar páginas · Girar |
| **Otimização** | Comprimir · Marca-d'água |
| **Segurança** | Proteger com senha (AES-256) · Desbloquear |

Cada ferramenta tem pipeline completo: drag & drop, validação, opções,
processamento com progresso, resultado e download — sem telas quebradas ou
botões falsos.

## Stack

| Camada | Tecnologia |
|---|---|
| Frontend | React 18 · TypeScript · Vite · React Router · pdfjs-dist |
| Backend | Node.js · TypeScript · Express · Zod · Multer · Helmet · Pino |
| PDF | pdf-lib · pdfjs-dist · node-canvas |
| OCR | tesseract.js |
| Criptografia | @neslinesli93/qpdf-wasm (AES-256) |
| Imagens | sharp |
| Testes | Vitest · Supertest · Testing Library |
| Deploy | Vercel (frontend) · Render (backend) |

## Arquitetura

Arquitetura em camadas com portas & adaptadores (hexagonal) — detalhes em
[`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md):

```
backend/src/
├── domain/          # tipos + portas (interfaces) — zero dependências externas
├── application/     # use cases — injeção de dependência via construtor
├── infrastructure/  # serviços concretos (pdf-lib, pdfjs, qpdf, sharp, tesseract)
├── presentation/    # Express: routes, controllers, middlewares, validators
│   └── container.ts # composition root (DI)
└── shared/          # config, erros, logger, respostas
```

**POO/SOLID na prática**: cada operação é uma classe com responsabilidade única
(`PdfMerger`, `PdfSplitter`, `PdfCompressor`, `PdfRotator`…), implementando
portas do domínio. Use cases dependem de abstrações — o container resolve as
dependências concretas. Detalhes em [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Estrutura de diretórios

```
├── frontend/
│   └── src/
│       ├── components/      # ui/ (Button, Modal, Toast…) + layout/ + ToolCard
│       ├── features/tools/  # registry + ToolWorkspace + OrganizeTool + opções
│       ├── hooks/ services/ lib/ pages/ styles/ types/
├── backend/src/             # camadas (ver acima)
├── docs/                    # PROJECT_PLAN, DESIGN_SYSTEM, ARCHITECTURE, API,
│                            # DEPLOY_REPORT, FINAL_REPORT, screenshots/
└── package.json             # workspaces
```

## Instalação e execução local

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

## Segurança e privacidade

- Uploads processados **em memória** — nenhum documento é persistido em disco
  ou banco de dados.
- Validação por **magic bytes** (não confia na extensão do arquivo).
- Helmet, CORS restritivo, rate limiting, sanitização de nomes de arquivo.
- Senhas de PDF nunca são logadas; logs estruturados (Pino) sem conteúdo de documentos.
- Arquivos protegidos usam criptografia **AES-256** real via qpdf.

> **Nenhuma chave ou segredo é commitado neste repositório.** Todas as
> variáveis de ambiente vivem nos dashboards da Vercel e do Render.
> `VITE_API_URL` é pública por design (URL da API, não credencial).
> `.env`, `.env.local` e artefatos de build estão no `.gitignore`.

## Deploy

- **Frontend → Vercel**: projeto `frontend`, root directory `frontend/`,
  build `npm run build`, output `dist`. Variável `VITE_API_URL` = URL da API.
  Detalhes em [`docs/DEPLOY_REPORT.md`](docs/DEPLOY_REPORT.md).
- **Backend → Render**: Web Service `pdfmaster-api`, root `backend/`,
  plano Free, envs conforme `.env.example`.

## Limitações conhecidas

- Compressão PDF: re-serialização sem reamostragem de imagens raster;
  se não houver ganho, o arquivo original é retornado (sem promessas irreais).
- OCR: PDFs escaneados limitados a 15 páginas/operação; qualidade depende
  da resolução e legibilidade do documento.
- PDF→imagem: máx. 50 páginas/operação.
- Render Free hiberna após ~15min de inatividade — a primeira request pode
  demorar ~1min (cold start).
- Uploads em memória (sem streaming) — adequado para os limites configurados.

## Documentação

- [`docs/PROJECT_PLAN.md`](docs/PROJECT_PLAN.md) — escopo, stack, limitações
- [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) — identidade visual e componentes
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — camadas, SOLID, padrões
- [`docs/API.md`](docs/API.md) — referência completa dos endpoints
- [`docs/DEPLOY_REPORT.md`](docs/DEPLOY_REPORT.md) — relatório de publicação
- [`docs/FINAL_REPORT.md`](docs/FINAL_REPORT.md) — relatório final
