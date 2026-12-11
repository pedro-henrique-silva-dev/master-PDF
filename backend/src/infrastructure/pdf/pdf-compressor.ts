import { PDFDocument } from 'pdf-lib';
import type { ICompressPdf } from '../../domain/ports/pdf-ports.js';
import type { CompressProfile, ProcessedFile, UploadedFile } from '../../domain/types.js';
import { loadPdf, withExtension } from './pdf-utils.js';

/**
 * Re-serializa o PDF com streams comprimidos (FlateDecode) e remove
 * estrutura redundante. pdf-lib não reamostra imagens raster — por isso o
 * resultado reporta o tamanho real antes/depois sem promessas irreais.
 * Se a regravação não reduzir o tamanho, o arquivo original é devolvido.
 */
export class PdfCompressor implements ICompressPdf {
  async compress(pdf: UploadedFile, _profile: CompressProfile): Promise<ProcessedFile & { originalSize: number }> {
    const originalSize = pdf.buffer.length;
    const doc = await loadPdf(pdf.buffer, pdf.originalname);

    const out = await PDFDocument.create();
    const pages = await out.copyPages(doc, doc.getPageIndices());
    for (const page of pages) out.addPage(page);

    const bytes = await out.save({ useObjectStreams: true });
    const buffer = Buffer.from(bytes);

    return {
      buffer: buffer.length < originalSize ? buffer : pdf.buffer,
      filename: withExtension(pdf.originalname.replace(/\.pdf$/i, ''), 'pdf'),
      mimeType: 'application/pdf',
      originalSize,
    };
  }
}
