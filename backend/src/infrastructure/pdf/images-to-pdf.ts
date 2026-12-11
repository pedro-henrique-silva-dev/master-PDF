import { PDFDocument } from 'pdf-lib';
import sharp from 'sharp';
import type { IImagesToPdf } from '../../domain/ports/pdf-ports.js';
import type { ProcessedFile, UploadedFile } from '../../domain/types.js';
import { assertImageBuffer, sanitizeFilename, withExtension } from './pdf-utils.js';
import { AppError } from '../../shared/errors.js';

const MAX_DIMENSION_PT = 2000; // ~70cm — evita páginas gigantes

export class ImagesToPdfConverter implements IImagesToPdf {
  async convert(images: UploadedFile[], orientation: 'portrait' | 'landscape' | 'auto' = 'auto'): Promise<ProcessedFile> {
    if (!images.length) throw AppError.validation('Selecione ao menos uma imagem.');

    const doc = await PDFDocument.create();

    for (const img of images) {
      assertImageBuffer(img.buffer, img.originalname);
      const meta = await sharp(img.buffer).metadata();
      if (!meta.width || !meta.height) {
        throw AppError.badRequest('IMAGE_PROCESSING_ERROR', `Não foi possível ler a imagem "${img.originalname}".`);
      }

      // pdf-lib não embute WebP — converte para PNG quando necessário.
      const pngLike = meta.format === 'png' || meta.format === 'webp';
      const bytes = pngLike
        ? await sharp(img.buffer).png().toBuffer()
        : img.buffer;
      const embedded = meta.format === 'jpeg' && !pngLike
        ? await doc.embedJpg(bytes)
        : await doc.embedPng(bytes);

      // Convertido via sharp pode ter dimensões diferentes; relê metadados finais.
      const finalMeta = pngLike ? await sharp(bytes).metadata() : meta;
      let w = (finalMeta.width ?? meta.width) * 0.75;
      let h = (finalMeta.height ?? meta.height) * 0.75;

      const scale = Math.min(1, MAX_DIMENSION_PT / Math.max(w, h));
      w *= scale;
      h *= scale;

      if (orientation !== 'auto') {
        const isLandscape = w > h;
        if (orientation === 'landscape' && !isLandscape) [w, h] = [h, w];
        if (orientation === 'portrait' && isLandscape) [w, h] = [h, w];
      }

      const page = doc.addPage([w, h]);
      page.drawImage(embedded, { x: 0, y: 0, width: w, height: h });
    }

    const out = await doc.save();
    return {
      buffer: Buffer.from(out),
      filename: withExtension('documento', 'pdf'),
      mimeType: 'application/pdf',
    };
  }
}
