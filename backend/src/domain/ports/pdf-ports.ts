import type {
  CompressProfile,
  ImageFormat,
  OcrOptions,
  PageOperation,
  PdfToImagesOptions,
  ProcessedFile,
  Rotation,
  SecurityOptions,
  SplitMode,
  UploadedFile,
  WatermarkOptions,
} from '../types.js';

/** Abstrações do domínio — implementadas pela camada de infraestrutura. */
export interface IMergePdfs {
  merge(files: UploadedFile[]): Promise<ProcessedFile>;
}

export interface ISplitPdf {
  split(pdf: UploadedFile, mode: SplitMode): Promise<ProcessedFile[]>;
}

export interface IOrganizePdf {
  organize(pdf: UploadedFile, pageOrder: number[], operations: PageOperation[]): Promise<ProcessedFile>;
}

export interface ICompressPdf {
  compress(pdf: UploadedFile, profile: CompressProfile): Promise<ProcessedFile & { originalSize: number }>;
}

export interface IRotatePdf {
  rotate(pdf: UploadedFile, degrees: Rotation | Record<number, Rotation>): Promise<ProcessedFile>;
}

export interface IWatermarkPdf {
  watermark(pdf: UploadedFile, options: WatermarkOptions): Promise<ProcessedFile>;
}

export interface IImagesToPdf {
  convert(images: UploadedFile[], orientation?: 'portrait' | 'landscape' | 'auto'): Promise<ProcessedFile>;
}

export interface IPdfToImages {
  convert(pdf: UploadedFile, options: PdfToImagesOptions): Promise<ProcessedFile[]>;
}

export interface IOcrEngine {
  recognize(input: UploadedFile, options: OcrOptions): Promise<{ text: string; pages: number }>;
}

export interface ISecurityService {
  protect(pdf: UploadedFile, options: SecurityOptions): Promise<ProcessedFile>;
  unlock(pdf: UploadedFile, password: string): Promise<ProcessedFile>;
}

export interface IFileInspector {
  /** Verifica assinatura real do conteúdo (magic bytes), não a extensão. */
  isPdf(buffer: Buffer): boolean;
  isImage(buffer: Buffer, mimetype?: string): boolean;
}
