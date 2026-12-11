import { Router, type Request, type Response, type NextFunction } from 'express';

const ah =
  (fn: (req: Request, res: Response) => Promise<unknown>) =>
  (req: Request, res: Response, next: NextFunction) => {
    fn(req, res).catch(next);
  };
import rateLimit from 'express-rate-limit';
import type { Env } from '../../../shared/config.js';
import type { Container } from '../../container.js';
import { PdfController } from '../controllers/pdf.controller.js';
import { createUpload } from '../middlewares/upload.js';
import { sendJson } from '../../../shared/api-response.js';

export function createRouter(env: Env, container: Container): Router {
  const router = Router();
  const controller = new PdfController(container);
  const { uploadAny, validateFiles } = createUpload(env, container.inspector);

  const apiLimiter = rateLimit({
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    max: env.RATE_LIMIT_MAX,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Muitas requisições. Tente novamente em instantes.', code: 'RATE_LIMITED' },
  });
  router.use(apiLimiter);

  router.get('/health', (_req, res) =>
    sendJson(res, 200, { success: true, message: 'API operacional.' }),
  );

  const pdf = Router();
  pdf.post('/merge', uploadAny, validateFiles('pdf'), ah((req, res) => controller.merge(req, res)));
  pdf.post('/split', uploadAny, validateFiles('pdf'), ah((req, res) => controller.split(req, res)));
  pdf.post('/organize', uploadAny, validateFiles('pdf'), ah((req, res) => controller.organize(req, res)));
  pdf.post('/compress', uploadAny, validateFiles('pdf'), ah((req, res) => controller.compress(req, res)));
  pdf.post('/rotate', uploadAny, validateFiles('pdf'), ah((req, res) => controller.rotate(req, res)));
  pdf.post('/watermark', uploadAny, validateFiles('pdf'), ah((req, res) => controller.watermark(req, res)));
  pdf.post('/images-to-pdf', uploadAny, validateFiles('image'), ah((req, res) => controller.imagesToPdf(req, res)));
  pdf.post('/pdf-to-images', uploadAny, validateFiles('pdf'), ah((req, res) => controller.pdfToImages(req, res)));
  pdf.post('/ocr', uploadAny, validateFiles('mixed'), ah((req, res) => controller.ocr(req, res)));
  pdf.post('/protect', uploadAny, validateFiles('pdf'), ah((req, res) => controller.protect(req, res)));
  pdf.post('/unlock', uploadAny, validateFiles('pdf'), ah((req, res) => controller.unlock(req, res)));

  router.use('/pdf', pdf);
  return router;
}
