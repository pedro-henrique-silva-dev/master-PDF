# PDFMaster — API REST

Base URL: `{API}/api` — todas as respostas de erro seguem
`{ "success": false, "message": "…", "code": "…" }`.
Uploads são `multipart/form-data`. Arquivos processados em memória —
nada é persistido.

## GET /api/health

```json
{ "success": true, "message": "API operacional." }
```

## POST /api/pdf/merge

Junta 2–20 PDFs em um só.

| Campo | Tipo | Descrição |
|---|---|---|
| `files` | file[] | PDFs (mín. 2) |

Resposta: `application/pdf` — `documento-unido.pdf`

## POST /api/pdf/split

| Campo | Tipo | Descrição |
|---|---|---|
| `file` | file | PDF |
| `mode` | string | `every` \| `ranges` \| `single` |
| `pagesPerFile` | number | (mode=every) páginas por arquivo |
| `ranges` | string | (mode=ranges) JSON `[{"start":1,"end":3}]` ou `1-3,5-8` |
| `pages` | string | (mode=single) JSON `[1,3,5]` ou `1,3,5` |

Resposta: 1 arquivo → `application/pdf`; vários → `application/zip`.

## POST /api/pdf/organize

Reordena, remove e gira páginas.

| Campo | Tipo | Descrição |
|---|---|---|
| `file` | file | PDF |
| `pageOrder` | string | JSON de índices 0-based na nova ordem |
| `operations` | string | JSON `[{"pageIndex":0,"rotate":90,"delete":true}]` |

Resposta: `application/pdf`

## POST /api/pdf/compress

| Campo | Tipo | Descrição |
|---|---|---|
| `file` | file | PDF |
| `level` | string | `low` \| `medium` \| `high` |

Headers extras: `X-Original-Size`, `X-Compressed-Size`, `X-Reduction-Percent`.

## POST /api/pdf/rotate

| Campo | Tipo | Descrição |
|---|---|---|
| `file` | file | PDF |
| `degrees` | number | `90` \| `180` \| `270` (todas as páginas) |
| `rotations` | string | JSON `{"1":90,"3":270}` (página → graus, 1-based) |

## POST /api/pdf/watermark

| Campo | Tipo | Descrição |
|---|---|---|
| `file` | file | PDF |
| `text` | string | **obrigatório**, máx. 200 |
| `fontSize` | number | 8–200 (default 48) |
| `opacity` | number | 0.05–0.9 (default 0.25) |
| `position` | string | `center` `top-left` `top-right` `bottom-left` `bottom-right` `diagonal` |
| `color` | string | hex `#RRGGBB` |

## POST /api/pdf/images-to-pdf

| Campo | Tipo | Descrição |
|---|---|---|
| `files` | file[] | PNG/JPEG/WebP (1–20) |
| `orientation` | string | `auto` \| `portrait` \| `landscape` |

## POST /api/pdf/pdf-to-images

| Campo | Tipo | Descrição |
|---|---|---|
| `file` | file | PDF |
| `format` | string | `png` \| `jpeg` \| `webp` |
| `quality` | number | 10–100 (default 90) |
| `scale` | number | 0.5–4 (default 2) |
| `pages` | string | JSON `[1,3]` ou `1,3` — máx. 50 |

Resposta: 1 imagem → imagem; várias → `application/zip`.

## POST /api/pdf/ocr

| Campo | Tipo | Descrição |
|---|---|---|
| `file` | file | PDF ou imagem |
| `language` | string | `por` \| `eng` |
| `pages` | string | JSON/CSV de páginas (PDF) |

```json
{ "success": true, "message": "Texto reconhecido em 3 página(s).",
  "data": { "text": "…", "pages": 3 } }
```

## POST /api/pdf/protect

| Campo | Tipo | Descrição |
|---|---|---|
| `file` | file | PDF |
| `userPassword` | string | **obrigatório**, 4–128 |
| `ownerPassword` | string | opcional, 4–128 |

Criptografia AES-256 (qpdf).

## POST /api/pdf/unlock

| Campo | Tipo | Descrição |
|---|---|---|
| `file` | file | PDF protegido |
| `password` | string | **obrigatório** |

## Códigos de erro

`VALIDATION_ERROR` 400 · `FILE_REQUIRED` 400 · `UNSUPPORTED_FILE_TYPE` 400 ·
`FILE_TOO_LARGE` 413 · `TOO_MANY_FILES` 400 · `INVALID_PDF` 400 ·
`ENCRYPTED_PDF` 400 · `PDF_PASSWORD_REQUIRED` 400 · `PDF_PASSWORD_INCORRECT` 400 ·
`PDF_CORRUPTED` 400 · `IMAGE_PROCESSING_ERROR` 400 · `OCR_ERROR` 422 ·
`PROCESSING_ERROR` 422/500 · `NOT_FOUND` 404 · `RATE_LIMITED` 429

## Limites

- `MAX_FILE_SIZE_MB` (default 50) por arquivo
- `MAX_FILES` (default 20) por requisição
- Rate limit: `RATE_LIMIT_MAX` req / `RATE_LIMIT_WINDOW_MS` por IP
