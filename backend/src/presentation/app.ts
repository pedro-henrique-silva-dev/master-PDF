import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { pinoHttp } from 'pino-http';
import type { Env } from '../shared/config.js';
import type { Logger } from '../shared/logger.js';
import { createContainer } from './container.js';
import { createRouter } from './http/routes/index.js';
import { errorHandler } from './http/middlewares/error-handler.js';
import { sendJson, sendError } from '../shared/api-response.js';

export function createApp(env: Env, logger: Logger) {
  const app = express();
  const container = createContainer();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        imgSrc: ["'self'", 'data:', 'blob:'],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        connectSrc: ["'self'", ...corsOrigins(env)],
        workerSrc: ["'self'", 'blob:'],
      },
    },
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }));

  app.use(cors({
    origin: corsOrigins(env),
    credentials: false,
    methods: ['GET', 'POST', 'OPTIONS'],
  }));

  app.use(pinoHttp({
    logger,
    serializers: {
      req(req) {
        return { id: req.id, method: req.method, url: req.url?.split('?')[0] };
      },
      res(res) {
        return { statusCode: res.statusCode };
      },
    },
  }));

  app.use('/api', createRouter(env, container));

  app.use((_req, res) => sendError(res, 404, { success: false, message: 'Rota não encontrada.', code: 'NOT_FOUND' }));
  app.use(errorHandler(logger));

  return app;
}

function corsOrigins(env: Env): string[] {
  return env.CORS_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean);
}
