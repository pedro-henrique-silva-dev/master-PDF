import type { IImagesToPdf } from '../../domain/ports/pdf-ports.js';
import type { ProcessedFile, UploadedFile } from '../../domain/types.js';
import { AppError } from '../../shared/errors.js';

export class ImagesToPdfUseCase {
  constructor(private readonly converter: IImagesToPdf) {}

  async execute(images: UploadedFile[], orientation?: 'portrait' | 'landscape' | 'auto'): Promise<ProcessedFile> {
    if (!images?.length) throw AppError.validation('Nenhuma imagem enviada.');
    return this.converter.convert(images, orientation);
  }
}
