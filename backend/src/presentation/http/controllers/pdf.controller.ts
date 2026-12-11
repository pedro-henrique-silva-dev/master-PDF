import { zipSync } from 'fflate';
import type { Request, Response } from 'express';
import type { Container } from '../../container.js';
import { sendJson } from '../../../shared/api-response.js';
import { AppError } from '../../../shared/errors.js';
import type { PageOperation, ProcessedFile, Rotation, SplitMode } from '../../../domain/types.js';
import { parseJsonField, toSingleFile, toUploadedFiles } from '../file-mapper.js';
import {
  compressSchema,
  imagesToPdfSchema,
  ocrSchema,
  organizeSchema,
  parseBody,
  pdfToImagesSchema,
  protectSchema,
  rotateSchema,
  splitSchema,
  unlockSchema,
  watermarkSchema,
} from '../validators/schemas.js';

const MAX_PDF_TO_IMAGES_PAGES = 50;

function contentDisposition(filename: string) {
  return `attachment; filename="download"; filename*=UTF-8''${encodeURIComponent(filename)}`;
}

function sendFile(res: Response, file: ProcessedFile, extraHeaders: Record<string, string> = {}) {
  res.setHeader('Content-Type', file.mimeType);
  res.setHeader('Content-Disposition', contentDisposition(file.filename));
  res.setHeader('Content-Length', file.buffer.length);
  for (const [k, v] of Object.entries(extraHeaders)) res.setHeader(k, v);
  return res.send(file.buffer);
}

function sendZip(res: Response, files: ProcessedFile[], zipName: string) {
  const entries: Record<string, Uint8Array> = {};
  const used = new Set<string>();
  for (const f of files) {
    let name = f.filename;
    let i = 1;
    while (used.has(name)) name = f.filename.replace(/(\.[^.]+)$/, `-${i++}$1`);
    used.add(name);
    entries[name] = new Uint8Array(f.buffer);
  }
  const zipped = zipSync(entries, { level: 6 });
  return sendFile(res, {
    buffer: Buffer.from(zipped),
    filename: zipName,
    mimeType: 'application/zip',
  });
}

/** Índices de página 0-based (organize) */
function parseIndexArray(value: unknown): number[] | undefined {
  const parsed = parseJsonField<unknown>(value);
  if (parsed === undefined) return undefined;
  const arr = Array.isArray(parsed) ? parsed : String(parsed).split(',').map((s) => Number(s.trim()));
  const nums = arr.map(Number).filter((n) => Number.isInteger(n) && n >= 0);
  if (!nums.length) throw AppError.validation('Lista de páginas inválida.');
  return nums;
}

function parsePagesField(value: unknown): number[] | undefined {
  const parsed = parseJsonField<unknown>(value);
  if (parsed === undefined) return undefined;
  const arr = Array.isArray(parsed) ? parsed : String(parsed).split(',').map((s) => Number(s.trim()));
  const nums = arr.map(Number).filter((n) => Number.isInteger(n) && n > 0);
  if (!nums.length) throw AppError.validation('Lista de páginas inválida.');
  return nums;
}

export class PdfController {
  constructor(private readonly container: Container) {}

  async merge(req: Request, res: Response) {
    const files = toUploadedFiles(req);
    const result = await this.container.mergePdfs.execute(files);
    return sendFile(res, result);
  }

  async split(req: Request, res: Response) {
    const body = parseBody(splitSchema, req.body);
    const pdf = toSingleFile(req);
    let mode: SplitMode;
    if (body.mode === 'every') {
      if (!body.pagesPerFile) throw AppError.validation('Informe quantas páginas por arquivo.');
      mode = { type: 'every', pagesPerFile: body.pagesPerFile };
    } else if (body.mode === 'ranges') {
      const raw = parseJsonField<unknown>(body.ranges) ?? body.ranges;
      const ranges = typeof raw === 'string'
        ? raw.split(',').map((r) => {
            const [a, b] = r.trim().split('-').map(Number);
            return { start: a, end: b ?? a };
          })
        : (raw as Array<{ start: number; end: number }>);
      mode = { type: 'ranges', ranges };
    } else {
      mode = { type: 'single', pages: parsePagesField(body.pages) };
    }
    const files = await this.container.splitPdf.execute(pdf, mode);
    if (files.length === 1) return sendFile(res, files[0]);
    return sendZip(res, files, 'pdfmaster-dividido.zip');
  }

  async organize(req: Request, res: Response) {
    const body = parseBody(organizeSchema, req.body);
    const pdf = toSingleFile(req);
    const pageOrder = parseIndexArray(body.pageOrder) ?? [];
    const operations = (parseJsonField<PageOperation[]>(body.operations) ?? []) as PageOperation[];
    const result = await this.container.organizePdf.execute(pdf, pageOrder, operations);
    return sendFile(res, result);
  }

  async compress(req: Request, res: Response) {
    const body = parseBody(compressSchema, req.body);
    const pdf = toSingleFile(req);
    const result = await this.container.compressPdf.execute(pdf, { level: body.level });
    const reduction = result.originalSize > 0
      ? Math.round((1 - result.buffer.length / result.originalSize) * 100)
      : 0;
    res.setHeader('X-Original-Size', String(result.originalSize));
    res.setHeader('X-Compressed-Size', String(result.buffer.length));
    res.setHeader('X-Reduction-Percent', String(reduction));
    return sendFile(res, result);
  }

  async rotate(req: Request, res: Response) {
    const body = parseBody(rotateSchema, req.body);
    const pdf = toSingleFile(req);
    let rotation: Rotation | Record<number, Rotation>;
    if (body.rotations) {
      const parsed = parseJsonField<Record<string, number>>(body.rotations);
      rotation = Object.fromEntries(
        Object.entries(parsed ?? {}).map(([k, v]) => [Number(k) - 1, v as Rotation]),
      );
    } else {
      rotation = (body.degrees ?? 90) as Rotation;
    }
    const result = await this.container.rotatePdf.execute(pdf, rotation);
    return sendFile(res, result);
  }

  async watermark(req: Request, res: Response) {
    const body = parseBody(watermarkSchema, req.body);
    const pdf = toSingleFile(req);
    const result = await this.container.watermarkPdf.execute(pdf, {
      text: body.text,
      fontSize: body.fontSize,
      opacity: body.opacity,
      position: body.position,
      color: body.color,
    });
    return sendFile(res, result);
  }

  async imagesToPdf(req: Request, res: Response) {
    const body = parseBody(imagesToPdfSchema, req.body);
    const images = toUploadedFiles(req);
    const result = await this.container.imagesToPdf.execute(images, body.orientation);
    return sendFile(res, result);
  }

  async pdfToImages(req: Request, res: Response) {
    const body = parseBody(pdfToImagesSchema, req.body);
    const pdf = toSingleFile(req);
    const pages = parsePagesField(body.pages);
    if (pages && pages.length > MAX_PDF_TO_IMAGES_PAGES) {
      throw AppError.validation(`Selecione no máximo ${MAX_PDF_TO_IMAGES_PAGES} páginas por vez.`);
    }
    const files = await this.container.pdfToImages.execute(pdf, {
      pages,
      format: body.format,
      quality: body.quality,
      scale: body.scale,
    });
    if (files.length === 1) return sendFile(res, files[0]);
    return sendZip(res, files, 'pdfmaster-imagens.zip');
  }

  async ocr(req: Request, res: Response) {
    const body = parseBody(ocrSchema, req.body);
    const input = toSingleFile(req);
    const result = await this.container.ocr.execute(input, {
      language: body.language,
      pages: parsePagesField(body.pages),
    });
    return sendJson(res, 200, {
      success: true,
      message: `Texto reconhecido em ${result.pages} página(s).`,
      data: { text: result.text, pages: result.pages },
    });
  }

  async protect(req: Request, res: Response) {
    const body = parseBody(protectSchema, req.body);
    const pdf = toSingleFile(req);
    const result = await this.container.protectPdf.execute(pdf, {
      userPassword: body.userPassword,
      ownerPassword: body.ownerPassword,
    });
    return sendFile(res, result);
  }

  async unlock(req: Request, res: Response) {
    const body = parseBody(unlockSchema, req.body);
    const pdf = toSingleFile(req);
    const result = await this.container.unlockPdf.execute(pdf, body.password);
    return sendFile(res, result);
  }
}
