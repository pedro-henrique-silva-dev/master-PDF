import type { ISecurityService } from '../../domain/ports/pdf-ports.js';
import type { ProcessedFile, SecurityOptions, UploadedFile } from '../../domain/types.js';
import { AppError } from '../../shared/errors.js';

export class ProtectPdfUseCase {
  constructor(private readonly security: ISecurityService) {}

  async execute(pdf: UploadedFile | undefined, options: SecurityOptions): Promise<ProcessedFile> {
    if (!pdf) throw AppError.validation('Envie um arquivo PDF.');
    return this.security.protect(pdf, options);
  }
}

export class UnlockPdfUseCase {
  constructor(private readonly security: ISecurityService) {}

  async execute(pdf: UploadedFile | undefined, password: string): Promise<ProcessedFile> {
    if (!pdf) throw AppError.validation('Envie um arquivo PDF.');
    return this.security.unlock(pdf, password);
  }
}
