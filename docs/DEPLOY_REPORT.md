# PDFMaster — Relatório de Deploy

Data: 10–11/12/2026

## URLs públicas

| Serviço | URL | Status |
|---|---|---|
| Frontend | https://frontend-pedro-henrique-silva-dev.vercel.app | ✅ LIVE |
| Backend API | https://pdfmaster-api-he3q.onrender.com | ✅ LIVE |
| Health check | https://pdfmaster-api-he3q.onrender.com/api/health | ✅ `{"success":true}` |
| Repositório | https://github.com/pedro-henrique-silva-dev/master-PDF | ✅ branch `main` |

## Hospedagem utilizada

- **Frontend**: Vercel — projeto `frontend`, root directory `frontend/`,
  framework Vite, build `npm run build`, output `dist`.
  Deploys automáticos a cada push na `main` (GitHub integration).
- **Backend**: Render — Web Service `pdfmaster-api`
  (`srv-dcdkehlg1s2s738s4u00`), plano **Free** (0.1 CPU / 512 MB),
  região Oregon, root directory `backend/`,
  build `npm install && npm run build`, start `npm start` (Node 24).

## Variáveis configuradas

### Vercel (frontend)
- `VITE_API_URL` = `https://pdfmaster-api-he3q.onrender.com/api` (Production)

### Render (backend)
- `NODE_ENV` = `production`
- `CORS_ORIGIN` = `https://frontend-pedro-henrique-silva-dev.vercel.app`
- `PORT` = injetado pelo Render

Nenhum segredo foi publicado. Senhas de PDF são processadas em memória
e nunca logadas.

## Testes em produção executados

| Teste | Resultado |
|---|---|
| GET /api/health | ✅ 200 |
| POST /pdf/merge (2 PDFs) | ✅ 200 — PDF válido gerado |
| POST /pdf/split | ✅ 200 — ZIP com partes |
| POST /pdf/compress | ✅ 200 |
| POST /pdf/watermark | ✅ 200 |
| POST /pdf/rotate | ✅ 200 |
| POST /pdf/protect (AES-256) | ✅ 200 |
| POST /pdf/unlock (senha correta) | ✅ 200 |
| POST /pdf/unlock (senha errada) | ✅ 400 `PDF_PASSWORD_INCORRECT` |
| POST /pdf/pdf-to-images | ✅ 200 — ZIP de PNGs |
| POST /pdf/ocr (PDF digital) | ✅ 200 — texto extraído |
| CORS preflight | ✅ origin permitido, headers corretos |
| Frontend (bundle) | ✅ contém URL da API; SPA carrega |
| Upload → download E2E | ✅ verificado via API e UI local |

## Incidentes resolvidos durante o deploy

1. **Vercel root directory**: projeto criado na raiz do monorepo falhou;
   configurado `rootDirectory=frontend` via API → builds via git OK.
2. **Vercel Authentication**: `ssoProtection` exigia login para *.vercel.app;
   desabilitado para URL pública.
3. **Render devDependencies**: `NODE_ENV=production` pulava devDeps no
   build (`@types/*`, `typescript`); movidos para `dependencies`.
4. **VITE_API_URL**: primeira versão apontava para URL presumida;
   corrigida para a URL real `pdfmaster-api-he3q.onrender.com`.

## Limitações do plano gratuito

- **Render Free**: a instância hiberna após ~15 min sem tráfego;
  a primeira requisição pode levar 30–60s (cold start).
  Limite de 512 MB RAM — PDFs muito grandes podem falhar.
- **Vercel Hobby**: bandwidth/requests dentro do free tier.
- OCR com Tesseract baixa dados de idioma sob demanda (cache em /tmp).

## Custos

- Vercel Hobby: **$0**
- Render Free: **$0** (upgrade para $7/mês elimina cold start)

## Pendências

- Nenhuma funcionalidade pendente de deploy.
- Melhorias futuras possíveis: custom domain, plano pago do Render,
  cache de traineddata do Tesseract, streaming de uploads.
