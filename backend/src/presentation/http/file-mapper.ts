import type { Request } from 'express';
import type { UploadedFile } from '../../domain/types.js';

export function toUploadedFiles(req: Request): UploadedFile[] {
  const files = req.files as Express.Multer.File[] | undefined;
  if (!files?.length) return [];
  return files.map((f) => ({
    buffer: f.buffer,
    originalname: f.originalname,
    mimetype: f.mimetype,
    size: f.size,
  }));
}

export function toSingleFile(req: Request): UploadedFile | undefined {
  const files = toUploadedFiles(req);
  return files[0];
}

/** Campos de multipart chegam como string; faz parse de JSON quando necessário. */
export function parseJsonField<T>(value: unknown): T | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value !== 'string') return value as T;
  try {
    return JSON.parse(value) as T;
  } catch {
    return value as T;
  }
}
