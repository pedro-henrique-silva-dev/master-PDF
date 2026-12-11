import { describe, it, expect } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { PdfMerger } from '../infrastructure/pdf/pdf-merger';
import { PdfSplitter } from '../infrastructure/pdf/pdf-splitter';
import { PdfRotator } from '../infrastructure/pdf/pdf-rotator';
import { PdfOrganizer } from '../infrastructure/pdf/pdf-organizer';
import { PdfWatermarker } from '../infrastructure/pdf/pdf-watermarker';
import { PdfCompressor } from '../infrastructure/pdf/pdf-compressor';
import { ImagesToPdfConverter } from '../infrastructure/pdf/images-to-pdf';
import { QpdfSecurityService } from '../infrastructure/pdf/pdf-security';
import { createPdf, createImage, toFile } from '../test-utils';

describe('PdfMerger', () => {
  it('junta dois PDFs', async () => {
    const a = toFile(await createPdf(2), 'a.pdf');
    const b = toFile(await createPdf(3), 'b.pdf');
    const out = await new PdfMerger().merge([a, b]);
    const doc = await PDFDocument.load(out.buffer);
    expect(doc.getPageCount()).toBe(5);
    expect(out.mimeType).toBe('application/pdf');
  });

  it('rejeita menos de 2 arquivos', async () => {
    const a = toFile(await createPdf(1), 'a.pdf');
    await expect(new PdfMerger().merge([a])).rejects.toThrow();
  });
});

describe('PdfSplitter', () => {
  it('divide a cada N páginas', async () => {
    const pdf = toFile(await createPdf(5), 'doc.pdf');
    const files = await new PdfSplitter().split(pdf, { type: 'every', pagesPerFile: 2 });
    expect(files.length).toBe(3);
    const counts = await Promise.all(files.map(async (f) => (await PDFDocument.load(f.buffer)).getPageCount()));
    expect(counts).toEqual([2, 2, 1]);
  });

  it('separa páginas individuais', async () => {
    const pdf = toFile(await createPdf(4), 'doc.pdf');
    const files = await new PdfSplitter().split(pdf, { type: 'single', pages: [1, 3] });
    expect(files.length).toBe(1);
    expect((await PDFDocument.load(files[0].buffer)).getPageCount()).toBe(2);
  });
});

describe('PdfRotator', () => {
  it('rotaciona todas as páginas', async () => {
    const pdf = toFile(await createPdf(2), 'doc.pdf');
    const out = await new PdfRotator().rotate(pdf, 90);
    const doc = await PDFDocument.load(out.buffer);
    expect(doc.getPage(0).getRotation().angle).toBe(90);
  });
});

describe('PdfOrganizer', () => {
  it('reordena e remove páginas', async () => {
    const pdf = toFile(await createPdf(4), 'doc.pdf');
    const out = await new PdfOrganizer().organize(pdf, [2, 0, 3], [
      { pageIndex: 2, delete: true },
    ]);
    const doc = await PDFDocument.load(out.buffer);
    expect(doc.getPageCount()).toBe(2);
  });
});

describe('PdfWatermarker', () => {
  it('aplica marca-d\'água sem erro', async () => {
    const pdf = toFile(await createPdf(1), 'doc.pdf');
    const out = await new PdfWatermarker().watermark(pdf, { text: 'TESTE', opacity: 0.3 });
    expect((await PDFDocument.load(out.buffer)).getPageCount()).toBe(1);
  });
});

describe('PdfCompressor', () => {
  it('retorna PDF válido', async () => {
    const pdf = toFile(await createPdf(2), 'doc.pdf');
    const out = await new PdfCompressor().compress(pdf, { level: 'medium' });
    expect(out.originalSize).toBe(pdf.buffer.length);
    expect((await PDFDocument.load(out.buffer)).getPageCount()).toBe(2);
  });
});

describe('ImagesToPdfConverter', () => {
  it('converte PNG e JPEG em PDF', async () => {
    const png = toFile(await createImage('png'), 'a.png', 'image/png');
    const jpg = toFile(await createImage('jpeg'), 'b.jpg', 'image/jpeg');
    const out = await new ImagesToPdfConverter().convert([png, jpg]);
    expect((await PDFDocument.load(out.buffer)).getPageCount()).toBe(2);
  });
});

describe('QpdfSecurityService', () => {
  it('protege e desbloqueia PDF', async () => {
    const pdf = toFile(await createPdf(1), 'doc.pdf');
    const protectedPdf = await new QpdfSecurityService().protect(pdf, { userPassword: 'senha123' });
    const out = await new QpdfSecurityService().unlock(
      { buffer: protectedPdf.buffer, originalname: 'doc.pdf', mimetype: 'application/pdf', size: protectedPdf.buffer.length },
      'senha123',
    );
    expect((await PDFDocument.load(out.buffer)).getPageCount()).toBe(1);
  });
});
