import { createCanvas, DOMMatrix, ImageData } from 'canvas';
import { createWorker } from 'tesseract.js';
import type { IOcrEngine } from '../../domain/ports/pdf-ports.js';
import type { OcrOptions, UploadedFile } from '../../domain/types.js';
import { assertImageBuffer, assertPdfBuffer } from './pdf-utils.js';
import { AppError } from '../../shared/errors.js';
import { getDocument, type PDFDocumentProxy } from 'pdfjs-dist/legacy/build/pdf.mjs';

const g = globalThis as Record<string, unknown>;
g.DOMMatrix ??= DOMMatrix;
g.ImageData ??= ImageData;

const MIN_TOTAL_TEXT_CHARS = 20;
const MAX_OCR_PAGES = 15;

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

async function extractText(doc: PDFDocumentProxy, pages?: number[]): Promise<string[]> {
  const total = doc.numPages;
  const targets = pages?.length ? pages : Array.from({ length: total }, (_, i) => i + 1);
  const out: string[] = [];
  for (const n of targets) {
    if (n < 1 || n > total) throw AppError.validation(`Página ${n} fora do intervalo 1-${total}.`);
    const page = await doc.getPage(n);
    const content = await page.getTextContent();
    const text = content.items
      .map((it) => ('str' in it ? it.str : ''))
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    out.push(text);
    page.cleanup();
  }
  return out;
}

export class TesseractOcrEngine implements IOcrEngine {
  async recognize(input: UploadedFile, options: OcrOptions): Promise<{ text: string; pages: number }> {
    const lang = options.language === 'eng' ? 'eng' : 'por';

    if (input.mimetype.startsWith('image/') || this.looksLikeImage(input.buffer)) {
      return this.ocrImage(input.buffer, lang);
    }

    assertPdfBuffer(input.buffer);
    let doc: PDFDocumentProxy;
    try {
      doc = await getDocument({
        data: new Uint8Array(input.buffer),
        isEvalSupported: false,
        disableFontFace: true,
        useSystemFonts: true,
      }).promise;
    } catch {
      throw AppError.badRequest('PDF_CORRUPTED', 'Não foi possível abrir o PDF para OCR.');
    }

    try {
      const texts = await extractText(doc, options.pages);
      const totalChars = texts.reduce((a, t) => a + t.length, 0);

      // PDF digital: texto extraído diretamente.
      if (totalChars >= MIN_TOTAL_TEXT_CHARS) {
        return { text: texts.join('\n\n'), pages: texts.length };
      }

      // PDF escaneado: renderiza e envia ao Tesseract (limite de páginas).
      const targets = options.pages?.length
        ? options.pages
        : Array.from({ length: doc.numPages }, (_, i) => i + 1);
      const toOcr = targets.slice(0, MAX_OCR_PAGES);
      const ocrTexts: string[] = [];
      const factory = new NodeCanvasFactory();
      for (const n of toOcr) {
        const page = await doc.getPage(n);
        const viewport = page.getViewport({ scale: 2 });
        const { canvas, context } = factory.create(viewport.width, viewport.height);
        await page.render({
          canvasContext: context,
          viewport,
          canvasFactory: factory,
        } as Parameters<typeof page.render>[0]).promise;
        const { text } = await this.tesseract(canvas.toBuffer('image/png'), lang);
        ocrTexts.push(text.trim());
        page.cleanup();
      }
      const suffix = targets.length > MAX_OCR_PAGES ? `\n\n[OCR aplicado às primeiras ${MAX_OCR_PAGES} páginas.]` : '';
      return { text: ocrTexts.join('\n\n') + suffix, pages: toOcr.length };
    } finally {
      await doc.destroy();
    }
  }

  private looksLikeImage(buffer: Buffer): boolean {
    try {
      assertImageBuffer(buffer);
      return true;
    } catch {
      return false;
    }
  }

  private async ocrImage(buffer: Buffer, lang: string) {
    assertImageBuffer(buffer);
    try {
      const { text } = await this.tesseract(buffer, lang);
      return { text: text.trim(), pages: 1 };
    } catch {
      throw AppError.processing('Falha ao reconhecer texto na imagem. Verifique a resolução e a legibilidade.');
    }
  }

  private async tesseract(image: Buffer | Uint8Array, lang: string) {
    const worker = await createWorker(lang, 1, {
      logger: () => {},
    });
    try {
      const { data } = await worker.recognize(image);
      return { text: data.text };
    } finally {
      await worker.terminate();
    }
  }
}
