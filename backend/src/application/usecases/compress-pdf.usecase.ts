import type { ICompressPdf } from '../../domain/ports/pdf-ports.js';
import type { CompressProfile, ProcessedFile, UploadedFile } from '../../domain/types.js';
import { AppError } from '../../shared/errors.js';

export class CompressPdfUseCase {
  constructor(private readonly compressor: ICompressPdf) {}

  async execute(pdf: UploadedFile | undefined, profile: CompressProfile): Promise<ProcessedFile & { originalSize: number }> {
    if (!pdf) throw AppError.validation('Envie um arquivo PDF.');
    return this.compressor.compress(pdf, profile);
  }
}
