import { PDFDocument, degrees } from 'pdf-lib';
import type { IRotatePdf } from '../../domain/ports/pdf-ports.js';
import type { ProcessedFile, Rotation, UploadedFile } from '../../domain/types.js';
import { loadPdf, withExtension } from './pdf-utils.js';
import { AppError } from '../../shared/errors.js';

export class PdfRotator implements IRotatePdf {
  async rotate(pdf: UploadedFile, rotation: Rotation | Record<number, Rotation>): Promise<ProcessedFile> {
    const doc = await loadPdf(pdf.buffer, pdf.originalname);
    const total = doc.getPageCount();

    if (typeof rotation === 'number') {
      for (const page of doc.getPages()) {
        page.setRotation(degrees((page.getRotation().angle + rotation) % 360));
      }
    } else {
      for (const [key, deg] of Object.entries(rotation)) {
        const idx = Number(key);
        if (!Number.isInteger(idx) || idx < 0 || idx >= total) {
          throw AppError.validation(`Página ${idx + 1} fora do intervalo.`);
        }
        const page = doc.getPage(idx);
        page.setRotation(degrees((page.getRotation().angle + deg) % 360));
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
