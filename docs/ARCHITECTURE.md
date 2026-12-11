# PDFMaster — Arquitetura

## Visão geral

Monorepo npm workspaces:

- `frontend/` — SPA React + TypeScript (Vite)
- `backend/` — API REST Node + TypeScript (Express)

O backend é organizado em **camadas** com dependências apontando para
inward (domain não conhece ninguém; presentation conhece todos).

```
┌─────────────────────────────────────────────────────┐
│ Presentation  controllers · routes · middlewares    │
├─────────────────────────────────────────────────────┤
│ Application   use cases (orquestração)              │
├─────────────────────────────────────────────────────┤
│ Domain        tipos, portas (interfaces), erros     │
├─────────────────────────────────────────────────────┤
│ Infrastructure serviços concretos (pdf-lib, qpdf…)  │
└─────────────────────────────────────────────────────┘
```

`presentation/container.ts` é o **composition root**: único ponto que
instancia classes concretas e injeta dependências nos use cases.

## Camadas

### Domain (`src/domain/`)

- `types.ts` — DTOs e enums compartilhados (`UploadedFile`, `ProcessedFile`,
  `SplitMode`, `WatermarkOptions`, `Rotation`…)
- `ports/pdf-ports.ts` — interfaces dos serviços (`IMergePdfs`,
  `ISplitPdf`, `ICompressPdf`, `IOcrEngine`, `ISecurityService`,
  `IFileInspector`…). Interfaces pequenas e específicas (ISP).

### Application (`src/application/usecases/`)

Um use case por operação. Recebe dependências via construtor
(**inversão de dependência**) e aplica regras de negócio mínimas
(ex.: "merge exige ≥2 arquivos"). Não conhece Express nem pdf-lib.

### Infrastructure (`src/infrastructure/pdf/`)

Implementações das portas:

| Classe | Responsabilidade |
|---|---|
| `PdfMerger` | junta PDFs via pdf-lib `copyPages` |
| `PdfSplitter` | divide por intervalo/blocos/páginas |
| `PdfOrganizer` | reordena, remove e gira páginas |
| `PdfRotator` | rotação global ou por página |
| `PdfWatermarker` | texto em todas as páginas |
| `PdfCompressor` | re-serialização com object streams |
| `ImagesToPdfConverter` | sharp + pdf-lib embed |
| `PdfToImagesConverter` | pdfjs + node-canvas render + sharp |
| `TesseractOcrEngine` | pdfjs text extraction + OCR fallback |
| `QpdfSecurityService` | criptografia/descriptografia via qpdf WASM |
| `FileInspector` | validação por magic bytes |
| `pdf-utils.ts` | helpers: assertPdfBuffer, loadPdf, sanitização |

### Presentation (`src/presentation/`)

- `app.ts` — bootstrap do Express (helmet, CORS, pino-http)
- `container.ts` — composition root / DI
- `http/routes/index.ts` — rotas + rate limit + asyncHandler
- `http/controllers/pdf.controller.ts` — traduz HTTP ↔ use cases,
  envia arquivo ou ZIP (fflate)
- `http/middlewares/` — upload (multer memory), error handler centralizado
- `http/validators/schemas.ts` — schemas Zod por endpoint
- `http/file-mapper.ts` — mapeia `req.files`/`req.body` para DTOs

## SOLID na prática

- **S** — cada serviço tem uma responsabilidade (merger não comprime).
- **O** — nova ferramenta = nova porta + implementação + use case + rota,
  sem alterar as existentes.
- **L** — toda implementação respeita sua interface de porta.
- **I** — portas segregadas por capacidade (`IMergePdfs`, `IRotatePdf`…)
  em vez de uma interface "PdfProcessor" gigante.
- **D** — use cases e controller dependem de abstrações (portas),
  nunca de pdf-lib/qpdf diretamente; o container resolve as dependências.

## Padrões aplicados

- **Dependency Injection** — via construtores + composition root
- **Ports & Adapters (Hexagonal)** — domain define portas; infrastructure adapta
- **Strategy** — `SplitMode` (every/ranges/single) e perfis de compressão
  são resolvidos por estratégia dentro do serviço
- **DTO** — `UploadedFile`, `ProcessedFile`, `SplitMode` etc. isolam
  HTTP/multer do domínio
- **Centralized Error Handling** — `AppError` + error-handler middleware;
  exceções de domínio não viram stack trace na resposta

## Frontend

- `features/tools/tools.ts` — registro declarativo das ferramentas
  (metadados + endpoint + accept) — adicionar ferramenta não exige
  mexer no roteador
- `ToolWorkspace` — pipeline reutilizável (upload → opções → processar →
  resultado) usado por 10 das 11 ferramentas
- `OrganizeTool` — componente dedicado com thumbnails via pdfjs
- `services/api.ts` — cliente HTTP com download de blob e parsing de
  `Content-Disposition`
- `lib/pdf.ts` — wrapper pdfjs (worker, render de página)

## Fluxo de uma requisição

```
multipart POST /api/pdf/merge
  → helmet/cors/pino
  → rate limit
  → multer (memória, limites)
  → validateFiles (magic bytes via FileInspector)
  → controller.merge
  → MergePdfsUseCase.execute
  → PdfMerger.merge (pdf-lib)
  → ProcessedFile → sendFile (Content-Disposition)
```

Erros: `AppError` → JSON `{success:false,message,code}`; ZodError → 400;
Multer limits → 413; desconhecido → 500 genérico + log Pino.
