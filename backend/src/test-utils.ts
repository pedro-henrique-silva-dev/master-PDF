import { describe, it, expect } from 'vitest';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import sharp from 'sharp';

export async function createPdf(pageCount = 3): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 0; i < pageCount; i++) {
    const page = doc.addPage([595, 842]);
    page.drawText(`Pagina ${i + 1}`, { x: 50, y: 700, size: 24, font });
  }
  return Buffer.from(await doc.save());
}

export async function createImage(format: 'png' | 'jpeg' | 'webp' = 'png'): Promise<Buffer> {
  const img = sharp({
    create: { width: 200, height: 100, channels: 3, background: { r: 200, g: 30, b: 30 } },
  });
  if (format === 'png') return img.png().toBuffer();
  if (format === 'jpeg') return img.jpeg().toBuffer();
  return img.webp().toBuffer();
}

export function toFile(buffer: Buffer, name: string, mimetype = 'application/pdf') {
  return { buffer, originalname: name, mimetype, size: buffer.length };
}
