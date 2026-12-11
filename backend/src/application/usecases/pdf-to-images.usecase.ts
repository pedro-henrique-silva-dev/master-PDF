import type { IPdfToImages } from '../../domain/ports/pdf-ports.js';
import type { PdfToImagesOptions, ProcessedFile, UploadedFile } from '../../domain/types.js';
import { AppError } from '../../shared/errors.js';

export class PdfToImagesUseCase {
  constructor(private readonly converter: IPdfToImages) {}

  async execute(pdf: UploadedFile | undefined, options: PdfToImagesOptions): Promise<ProcessedFile[]> {
    if (!pdf) throw AppError.validation('Envie um arquivo PDF.');
    return this.converter.convert(pdf, options);
  }
}
