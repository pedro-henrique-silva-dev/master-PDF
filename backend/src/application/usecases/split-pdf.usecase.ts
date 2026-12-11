import type { ISplitPdf } from '../../domain/ports/pdf-ports.js';
import type { ProcessedFile, SplitMode, UploadedFile } from '../../domain/types.js';
import { AppError } from '../../shared/errors.js';

export class SplitPdfUseCase {
  constructor(private readonly splitter: ISplitPdf) {}

  async execute(pdf: UploadedFile | undefined, mode: SplitMode): Promise<ProcessedFile[]> {
    if (!pdf) throw AppError.validation('Envie um arquivo PDF.');
    return this.splitter.split(pdf, mode);
  }
}
