import type { IWatermarkPdf } from '../../domain/ports/pdf-ports.js';
import type { ProcessedFile, UploadedFile, WatermarkOptions } from '../../domain/types.js';
import { AppError } from '../../shared/errors.js';

export class WatermarkPdfUseCase {
  constructor(private readonly watermarker: IWatermarkPdf) {}

  async execute(pdf: UploadedFile | undefined, options: WatermarkOptions): Promise<ProcessedFile> {
    if (!pdf) throw AppError.validation('Envie um arquivo PDF.');
    return this.watermarker.watermark(pdf, options);
  }
}
