import type { IMergePdfs } from '../../domain/ports/pdf-ports.js';
import type { ProcessedFile, UploadedFile } from '../../domain/types.js';
import { AppError } from '../../shared/errors.js';

export class MergePdfsUseCase {
  constructor(private readonly merger: IMergePdfs) {}

  async execute(files: UploadedFile[]): Promise<ProcessedFile> {
    if (!files?.length) throw AppError.validation('Nenhum arquivo enviado.');
    return this.merger.merge(files);
  }
}
