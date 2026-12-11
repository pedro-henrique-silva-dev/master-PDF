import { PDFDocument, rgb, degrees } from 'pdf-lib';
import type { IOrganizePdf } from '../../domain/ports/pdf-ports.js';
import type { PageOperation, ProcessedFile, UploadedFile } from '../../domain/types.js';
import { loadPdf, withExtension } from './pdf-utils.js';
import { AppError } from '../../shared/errors.js';

/**
 * Organiza páginas: nova ordem, remoção e rotação em uma única operação.
 */
export class PdfOrganizer implements IOrganizePdf {
  async organize(pdf: UploadedFile, pageOrder: number[], operations: PageOperation[]): Promise<ProcessedFile> {
    const src = await loadPdf(pdf.buffer, pdf.originalname);
    const total = src.getPageCount();

    const order = pageOrder.length ? pageOrder : src.getPageIndices();
    for (const idx of order) {
      if (idx < 0 || idx >= total) {
        throw AppError.validation(`Índice de página ${idx} inválido para documento de ${total} páginas.`);
      }
    }
    const seen = new Set<number>();
    for (const idx of order) {
      if (seen.has(idx)) throw AppError.validation('A ordem das páginas contém duplicatas.');
      seen.add(idx);
    }

    const deleted = new Set(operations.filter((o) => o.delete).map((o) => o.pageIndex));
    const rotations = new Map<number, number>();
    for (const op of operations) {
      if (op.rotate !== undefined) rotations.set(op.pageIndex, op.rotate);
    }

    const out = await PDFDocument.create();
    const kept = order.filter((i) => !deleted.has(i));
    if (!kept.length) throw AppError.validation('O documento precisa manter ao menos uma página.');

    const copied = await out.copyPages(src, kept);
    for (const page of copied) {
      out.addPage(page);
    }

    // Aplica rotações na nova posição das páginas.
    kept.forEach((origIdx, newIdx) => {
      const rot = rotations.get(origIdx);
      if (rot) {
        const page = out.getPage(newIdx);
        page.setRotation(degrees((page.getRotation().angle + rot) % 360));
      }
    });

    const bytes = await out.save();
    return {
      buffer: Buffer.from(bytes),
      filename: withExtension(pdf.originalname, 'pdf'),
      mimeType: 'application/pdf',
    };
  }
}
