import type { IRotatePdf } from '../../domain/ports/pdf-ports.js';
import type { ProcessedFile, Rotation, UploadedFile } from '../../domain/types.js';
import { AppError } from '../../shared/errors.js';

export class RotatePdfUseCase {
  constructor(private readonly rotator: IRotatePdf) {}

  async execute(
    pdf: UploadedFile | undefined,
    rotation: Rotation | Record<number, Rotation>,
  ): Promise<ProcessedFile> {
    if (!pdf) throw AppError.validation('Envie um arquivo PDF.');
    return this.rotator.rotate(pdf, rotation);
  }
}
