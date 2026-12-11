import type { IFileInspector } from '../../domain/ports/pdf-ports.js';
import { assertImageBuffer, assertPdfBuffer } from './pdf-utils.js';

export class FileInspector implements IFileInspector {
  isPdf(buffer: Buffer): boolean {
    try {
      assertPdfBuffer(buffer);
      return true;
    } catch {
      return false;
    }
  }

  isImage(buffer: Buffer, mimetype?: string): boolean {
    try {
      assertImageBuffer(buffer);
      return true;
    } catch {
      return false;
    }
  }
}
