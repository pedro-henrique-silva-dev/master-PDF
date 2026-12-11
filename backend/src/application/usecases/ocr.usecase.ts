import type { IOcrEngine } from '../../domain/ports/pdf-ports.js';
import type { OcrOptions, UploadedFile } from '../../domain/types.js';
import { AppError } from '../../shared/errors.js';

export class OcrUseCase {
  constructor(private readonly engine: IOcrEngine) {}

  async execute(input: UploadedFile | undefined, options: OcrOptions): Promise<{ text: string; pages: number }> {
    if (!input) throw AppError.validation('Envie um PDF ou uma imagem.');
    return this.engine.recognize(input, options);
  }
}
