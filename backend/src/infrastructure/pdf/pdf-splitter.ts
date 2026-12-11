import { PDFDocument } from 'pdf-lib';
import type { ISplitPdf } from '../../domain/ports/pdf-ports.js';
import type { ProcessedFile, SplitMode, UploadedFile } from '../../domain/types.js';
import { loadPdf, sanitizeFilename } from './pdf-utils.js';
import { AppError } from '../../shared/errors.js';

function resolveRanges(total: number, mode: SplitMode): number[][] {
  if (mode.type === 'every') {
    if (mode.pagesPerFile < 1 || mode.pagesPerFile > total) {
      throw AppError.validation(`Páginas por arquivo deve estar entre 1 e ${total}.`);
    }
    const ranges: number[][] = [];
    for (let i = 0; i < total; i += mode.pagesPerFile) {
      ranges.push(Array.from({ length: Math.min(mode.pagesPerFile, total - i) }, (_, j) => i + j));
    }
    return ranges;
  }
  if (mode.type === 'ranges') {
    if (!mode.ranges.length) throw AppError.validation('Informe ao menos um intervalo.');
    return mode.ranges.map((r) => {
      if (r.start < 1 || r.end < r.start || r.end > total) {
        throw AppError.validation(`Intervalo inválido: ${r.start}-${r.end} (documento tem ${total} páginas).`);
      }
      return Array.from({ length: r.end - r.start + 1 }, (_, j) => r.start - 1 + j);
    });
  }
  const pages = mode.pages ?? [];
  if (!pages.length) throw AppError.validation('Selecione ao menos uma página.');
  return [pages.map((p) => {
    if (p < 1 || p > total) throw AppError.validation(`Página ${p} fora do intervalo 1-${total}.`);
    return p - 1;
  })];
}

export class PdfSplitter implements ISplitPdf {
  async split(pdf: UploadedFile, mode: SplitMode): Promise<ProcessedFile[]> {
    const src = await loadPdf(pdf.buffer, pdf.originalname);
    const total = src.getPageCount();
    const ranges = resolveRanges(total, mode);
    const base = sanitizeFilename(pdf.originalname.replace(/\.pdf$/i, ''));
    const results: ProcessedFile[] = [];

    for (let i = 0; i < ranges.length; i++) {
      const out = await PDFDocument.create();
      const copied = await out.copyPages(src, ranges[i]);
      for (const p of copied) out.addPage(p);
      const bytes = await out.save();
      results.push({
        buffer: Buffer.from(bytes),
        filename: `${base}-parte-${i + 1}.pdf`,
        mimeType: 'application/pdf',
      });
    }
    return results;
  }
}
