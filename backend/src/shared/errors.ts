export type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'FILE_REQUIRED'
  | 'UNSUPPORTED_FILE_TYPE'
  | 'FILE_TOO_LARGE'
  | 'TOO_MANY_FILES'
  | 'INVALID_PDF'
  | 'ENCRYPTED_PDF'
  | 'PDF_PASSWORD_REQUIRED'
  | 'PDF_PASSWORD_INCORRECT'
  | 'PDF_CORRUPTED'
  | 'IMAGE_PROCESSING_ERROR'
  | 'OCR_ERROR'
  | 'PROCESSING_ERROR'
  | 'NOT_FOUND'
  | 'RATE_LIMITED';

export class AppError extends Error {
  constructor(
    public readonly code: ErrorCode,
    message: string,
    public readonly statusCode = 400,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = 'AppError';
  }

  static validation(message: string, details?: unknown) {
    return new AppError('VALIDATION_ERROR', message, 400, details);
  }

  static badRequest(code: ErrorCode, message: string) {
    return new AppError(code, message, 400);
  }

  static notFound(message = 'Recurso não encontrado.') {
    return new AppError('NOT_FOUND', message, 404);
  }

  static processing(message = 'Não foi possível processar o documento.') {
    return new AppError('PROCESSING_ERROR', message, 422);
  }
}
