import { z } from 'zod';
import { AppError } from '../../../shared/errors.js';

export const mergeSchema = z.object({}).strict();

export const splitSchema = z.object({
  mode: z.enum(['every', 'ranges', 'single']).default('every'),
  pagesPerFile: z.coerce.number().int().min(1).max(500).optional(),
  ranges: z.string().optional(),
  pages: z.string().optional(),
}).strict();

export const organizeSchema = z.object({
  pageOrder: z.string().optional(),
  operations: z.string().optional(),
}).strict();

export const compressSchema = z.object({
  level: z.enum(['low', 'medium', 'high']).default('medium'),
}).strict();

export const rotateSchema = z.object({
  degrees: z.coerce.number().refine((d) => [0, 90, 180, 270].includes(d), 'Ângulo deve ser 0, 90, 180 ou 270.').optional(),
  rotations: z.string().optional(),
}).strict();

export const watermarkSchema = z.object({
  text: z.string().min(1).max(200),
  fontSize: z.coerce.number().min(8).max(200).optional(),
  opacity: z.coerce.number().min(0.05).max(0.9).optional(),
  position: z.enum(['center', 'top-left', 'top-right', 'bottom-left', 'bottom-right', 'diagonal']).optional(),
  color: z.string().regex(/^#?[0-9a-fA-F]{6}$/, 'Cor inválida. Use formato hexadecimal.').optional(),
}).strict();

export const imagesToPdfSchema = z.object({
  orientation: z.enum(['portrait', 'landscape', 'auto']).default('auto'),
}).strict();

export const pdfToImagesSchema = z.object({
  format: z.enum(['png', 'jpeg', 'webp']).default('png'),
  quality: z.coerce.number().int().min(10).max(100).default(90),
  scale: z.coerce.number().min(0.5).max(4).default(2),
  pages: z.string().optional(),
}).strict();

export const ocrSchema = z.object({
  language: z.enum(['por', 'eng']).default('por'),
  pages: z.string().optional(),
}).strict();

export const protectSchema = z.object({
  userPassword: z.string().min(4).max(128),
  ownerPassword: z.string().min(4).max(128).optional(),
}).strict();

export const unlockSchema = z.object({
  password: z.string().min(1).max(128),
}).strict();

export function parseBody<T extends z.ZodTypeAny>(schema: T, body: unknown): z.infer<T> {
  const result = schema.safeParse(body);
  if (!result.success) {
    const issues = result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw AppError.validation(`Dados inválidos: ${issues}`, result.error.issues);
  }
  return result.data;
}
