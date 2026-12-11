import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../../../shared/errors.js';
import type { Logger } from '../../../shared/logger.js';
import { sendError } from '../../../shared/api-response.js';

export function errorHandler(logger: Logger) {
  return (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof AppError) {
      return sendError(res, err.statusCode, {
        success: false,
        message: err.message,
        code: err.code,
      });
    }

    if (err instanceof ZodError) {
      return sendError(res, 400, {
        success: false,
        message: 'Dados de entrada inválidos.',
        code: 'VALIDATION_ERROR',
      });
    }

    const multerCode = (err as { code?: string })?.code;
    if (multerCode === 'LIMIT_FILE_SIZE') {
      return sendError(res, 413, {
        success: false,
        message: 'Arquivo excede o tamanho máximo permitido.',
        code: 'FILE_TOO_LARGE',
      });
    }
    if (multerCode === 'LIMIT_FILE_COUNT' || multerCode === 'LIMIT_UNEXPECTED_FILE') {
      return sendError(res, 400, {
        success: false,
        message: 'Quantidade de arquivos excede o limite.',
        code: 'TOO_MANY_FILES',
      });
    }

    logger.error({ err }, 'Erro não tratado');
    return sendError(res, 500, {
      success: false,
      message: 'Erro interno do servidor.',
      code: 'PROCESSING_ERROR',
    });
  };
}
