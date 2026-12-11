import multer from 'multer';
import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../../../shared/errors.js';
import type { Env } from '../../../shared/config.js';
import type { IFileInspector } from '../../../domain/ports/pdf-ports.js';
import type { UploadedFile } from '../../../domain/types.js';

export function createUpload(env: Env, inspector: IFileInspector) {
  const storage = multer.memoryStorage();

  const uploadAny = multer({
    storage,
    limits: { fileSize: env.MAX_FILE_SIZE_MB * 1024 * 1024, files: env.MAX_FILES },
  }).any();

  function validateFiles(kind: 'pdf' | 'image' | 'mixed') {
    return (req: Request, _res: Response, next: NextFunction) => {
      const files = (req.files as Express.Multer.File[] | undefined) ?? [];
      if (!files.length) {
        return next(AppError.validation('Nenhum arquivo enviado.'));
      }
      for (const f of files) {
        const uploaded: UploadedFile = {
          buffer: f.buffer,
          originalname: f.originalname,
          mimetype: f.mimetype,
          size: f.size,
        };
        const ok =
          kind === 'image'
            ? inspector.isImage(f.buffer, f.mimetype)
            : kind === 'pdf'
              ? inspector.isPdf(f.buffer)
              : inspector.isPdf(f.buffer) || inspector.isImage(f.buffer, f.mimetype);
        if (!ok) {
          return next(
            AppError.badRequest(
              'UNSUPPORTED_FILE_TYPE',
              `O arquivo "${f.originalname}" tem conteúdo inválido ou tipo não suportado.`,
            ),
          );
        }
      }
      next();
    };
  }

  return { uploadAny, validateFiles };
}
