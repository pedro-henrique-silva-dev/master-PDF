import { createCanvas, DOMMatrix, ImageData } from 'canvas';
import sharp from 'sharp';
import type { IPdfToImages } from '../../domain/ports/pdf-ports.js';
import type { ProcessedFile, PdfToImagesOptions, UploadedFile } from '../../domain/types.js';
import { assertPdfBuffer, sanitizeFilename } from './pdf-utils.js';
import { AppError } from '../../shared/errors.js';
import { getDocument, type PDFDocumentProxy } from 'pdfjs-dist/legacy/build/pdf.mjs';

// Polyfills de DOM exigidos pelo pdf.js em Node.js.
const g = globalThis as Record<string, unknown>;
g.DOMMatrix ??= DOMMatrix;
g.ImageData ??= ImageData;

type CanvasContext = ReturnType<ReturnType<typeof createCanvas>['getContext']>;

class NodeCanvasFactory {
  create(width: number, height: number) {
    const canvas = createCanvas(Math.ceil(width), Math.ceil(height));
    return { canvas, context: canvas.getContext('2d') as CanvasContext };
  }
  reset(pair: { canvas: ReturnType<typeof createCanvas>; context: CanvasContext }, w: number, h: number) {
    pair.canvas.width = Math.ceil(w);
    pair.canvas.height = Math.ceil(h);
  }
  destroy(pair: { canvas: ReturnType<typeof createCanvas>; context: CanvasContext }) {
    pair.canvas.width = 0;
    pair.canvas.height = 0;
    (pair as { canvas: unknown }).canvas = null;
    (pair as { context: unknown }).context = null;
  }
}

async function openPdf(buffer: Buffer): Promise<PDFDocumentProxy> {
  assertPdfBuffer(buffer);
  try {
    return await getDocument({
      data: new Uint8Array(buffer),
      isEvalSupported: false,
      disableFontFace: true,
      useSystemFonts: true,
    }).promise;
  } catch {
    throw AppError.badRequest('PDF_CORRUPTED', 'Não foi possível abrir o PDF.');
  }
}

const FORMAT_MIME: Record<string, string> = {
  png: 'image/png',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
};

export class PdfToImagesConverter implements IPdfToImages {
  async convert(pdf: UploadedFile, options: PdfToImagesOptions): Promise<ProcessedFile[]> {
    const doc = await openPdf(pdf.buffer);
    const total = doc.numPages;
    const pages = options.pages?.length ? options.pages : Array.from({ length: total }, (_, i) => i + 1);

    for (const p of pages) {
      if (p < 1 || p > total) throw AppError.validation(`Página ${p} fora do intervalo 1-${total}.`);
    }

    const scale = Math.min(Math.max(options.scale ?? 2, 0.5), 4);
    const quality = Math.min(Math.max(options.quality ?? 90, 10), 100);
    const base = sanitizeFilename(pdf.originalname.replace(/\.pdf$/i, ''));
    const factory = new NodeCanvasFactory();
    const results: ProcessedFile[] = [];

    try {
      for (const pageNum of pages) {
        const page = await doc.getPage(pageNum);
        const viewport = page.getViewport({ scale });
        const { canvas, context } = factory.create(viewport.width, viewport.height);

        await page.render({
          canvasContext: context,
          viewport,
          canvasFactory: factory,
        } as Parameters<typeof page.render>[0]).promise;

        const pngBuffer = canvas.toBuffer('image/png');
        let out: Buffer;
        let ext: string;
        if (options.format === 'png') {
          out = pngBuffer;
          ext = 'png';
        } else {
          out = await sharp(pngBuffer)
            .toFormat(options.format, { quality })
            .toBuffer();
          ext = options.format === 'jpeg' ? 'jpg' : options.format;
        }

        results.push({
          buffer: out,
          filename: `${base}-pagina-${pageNum}.${ext}`,
          mimeType: FORMAT_MIME[options.format] ?? 'image/png',
        });
        page.cleanup();
      }
    } finally {
      await doc.destroy();
    }

    return results;
  }
}
