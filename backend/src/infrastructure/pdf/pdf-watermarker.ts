import { PDFDocument, rgb, degrees } from 'pdf-lib';
import type { IWatermarkPdf } from '../../domain/ports/pdf-ports.js';
import type { ProcessedFile, UploadedFile, WatermarkOptions } from '../../domain/types.js';
import { loadPdf, withExtension } from './pdf-utils.js';
import { AppError } from '../../shared/errors.js';

const POSITIONS: Record<NonNullable<WatermarkOptions['position']>, (w: number, h: number, tw: number, th: number) => [number, number]> = {
  center: (w, h, tw, th) => [(w - tw) / 2, (h - th) / 2],
  'top-left': (w, h, tw, th) => [40, h - th - 40],
  'top-right': (w, h, tw, th) => [w - tw - 40, h - th - 40],
  'bottom-left': (w, h, tw, th) => [40, th + 40],
  'bottom-right': (w, h, tw, th) => [w - tw - 40, th + 40],
  diagonal: (w, h) => [w / 2, h / 2],
};

export class PdfWatermarker implements IWatermarkPdf {
  async watermark(pdf: UploadedFile, options: WatermarkOptions): Promise<ProcessedFile> {
    if (!options.text?.trim()) throw AppError.validation('Informe o texto da marca-d\'água.');
    const doc = await loadPdf(pdf.buffer, pdf.originalname);
    const font = await doc.embedFont('Helvetica');

    const fontSize = Math.min(Math.max(options.fontSize ?? 48, 8), 200);
    const opacity = Math.min(Math.max(options.opacity ?? 0.25, 0.05), 0.9);
    const position = options.position ?? 'diagonal';
    const color = options.color ?? '#888888';
    const rgbColor = parseHexColor(color);

    for (const page of doc.getPages()) {
      const { width, height } = page.getSize();
      const tw = font.widthOfTextAtSize(options.text, fontSize);
      const th = fontSize;

      if (position === 'diagonal') {
        page.drawText(options.text, {
          x: width / 2 - tw / 2,
          y: height / 2,
          size: fontSize,
          font,
          color: rgbColor,
          opacity,
          rotate: degrees(-30),
        });
      } else {
        const [x, y] = POSITIONS[position](width, height, tw, th);
        page.drawText(options.text, { x, y, size: fontSize, font, color: rgbColor, opacity });
      }
    }

    const bytes = await doc.save();
    return {
      buffer: Buffer.from(bytes),
      filename: withExtension(pdf.originalname, 'pdf'),
      mimeType: 'application/pdf',
    };
  }
}

function parseHexColor(hex: string) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return rgb(0.53, 0.53, 0.53);
  const n = parseInt(m[1], 16);
  return rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}
