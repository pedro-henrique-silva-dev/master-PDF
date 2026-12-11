import { PDFDocument } from 'pdf-lib';
import { AppError } from '../../shared/errors.js';
import type { UploadedFile } from '../../domain/types.js';

const PDF_MAGIC = Buffer.from('%PDF-');

export function assertPdfBuffer(buffer: Buffer, filename = 'arquivo') {
  if (buffer.length < 5 || !buffer.subarray(0, 5).equals(PDF_MAGIC)) {
    throw AppError.badRequest('INVALID_PDF', `O arquivo "${filename}" não é um PDF válido.`);
  }
}

export function assertImageBuffer(buffer: Buffer, filename = 'arquivo') {
  const signatures: Array<[Buffer, number]> = [
    [Buffer.from([0x89, 0x50, 0x4e, 0x47]), 4], // PNG
    [Buffer.from([0xff, 0xd8, 0xff]), 3], // JPEG
    [Buffer.from('RIFF'), 4], // WEBP (RIFF....WEBP)
  ];
  const ok = signatures.some(([sig, len]) => buffer.subarray(0, len).equals(sig.subarray(0, len)))
    || (buffer.subarray(0, 4).toString('latin1') === 'RIFF' && buffer.subarray(8, 12).toString('latin1') === 'WEBP');
  if (!ok) {
    throw AppError.badRequest('UNSUPPORTED_FILE_TYPE', `O arquivo "${filename}" não é uma imagem suportada (PNG, JPEG ou WebP).`);
  }
}

export async function loadPdf(buffer: Buffer, filename?: string): Promise<PDFDocument> {
  assertPdfBuffer(buffer, filename);
  try {
    return await PDFDocument.load(buffer, { ignoreEncryption: false });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (/encrypt/i.test(msg)) {
      throw new AppError('ENCRYPTED_PDF', 'O PDF está protegido por senha. Remova a proteção antes de processar.', 400);
    }
    throw AppError.badRequest('PDF_CORRUPTED', `O PDF${filename ? ` "${filename}"` : ''} está corrompido ou inválido.`);
  }
}

export function sanitizeFilename(name: string): string {
  const base = name.replace(/[/\\?%*:|"<>]/g, '_').trim() || 'documento';
  return base.slice(0, 120);
}

export function withExtension(name: string, ext: string): string {
  const clean = sanitizeFilename(name.replace(/\.[^.]+$/, ''));
  return `${clean}.${ext}`;
}
