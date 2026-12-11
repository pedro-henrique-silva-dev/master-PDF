import type { IOrganizePdf } from '../../domain/ports/pdf-ports.js';
import type { PageOperation, ProcessedFile, UploadedFile } from '../../domain/types.js';
import { AppError } from '../../shared/errors.js';

export class OrganizePdfUseCase {
  constructor(private readonly organizer: IOrganizePdf) {}

  async execute(
    pdf: UploadedFile | undefined,
    pageOrder: number[],
    operations: PageOperation[],
  ): Promise<ProcessedFile> {
    if (!pdf) throw AppError.validation('Envie um arquivo PDF.');
    return this.organizer.organize(pdf, pageOrder, operations);
  }
}
