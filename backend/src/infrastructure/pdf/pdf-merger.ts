import { PDFDocument } from 'pdf-lib';
import type { IMergePdfs } from '../../domain/ports/pdf-ports.js';
import type { ProcessedFile, UploadedFile } from '../../domain/types.js';
import { loadPdf, sanitizeFilename, withExtension } from './pdf-utils.js';
import { AppError } from '../../shared/errors.js';

export class PdfMerger implements IMergePdfs {
  async merge(files: UploadedFile[]): Promise<ProcessedFile> {
    if (files.length < 2) {
      throw AppError.validation('Selecione pelo menos 2 arquivos PDF para juntar.');
    }
    const merged = await PDFDocument.create();
    for (const file of files) {
      const src = await loadPdf(file.buffer, file.originalname);
      const pages = await merged.copyPages(src, src.getPageIndices());
      for (const page of pages) merged.addPage(page);
    }
    const bytes = await merged.save();
    return {
      buffer: Buffer.from(bytes),
      filename: withExtension('documento-unido', 'pdf'),
      mimeType: 'application/pdf',
    };
  }
}
