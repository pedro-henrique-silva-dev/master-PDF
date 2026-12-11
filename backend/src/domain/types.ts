export type Rotation = 0 | 90 | 180 | 270;

export type ImageFormat = 'png' | 'jpeg' | 'webp';

export interface UploadedFile {
  buffer: Buffer;
  originalname: string;
  mimetype: string;
  size: number;
}

export interface ProcessedFile {
  buffer: Buffer;
  filename: string;
  mimeType: string;
}

export type SplitMode =
  | { type: 'every'; pagesPerFile: number }
  | { type: 'ranges'; ranges: Array<{ start: number; end: number }> }
  | { type: 'single'; pages?: number[] };

export interface CompressProfile {
  /** 0 (max) .. 1 (min) — maps to image DPI/quality targets */
  level: 'low' | 'medium' | 'high';
}

export interface WatermarkOptions {
  text: string;
  fontSize?: number;
  opacity?: number;
  position?: 'center' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'diagonal';
  color?: string;
}

export interface PageOperation {
  pageIndex: number;
  rotate?: Rotation;
  delete?: boolean;
}

export interface PdfToImagesOptions {
  pages?: number[];
  format: ImageFormat;
  quality?: number;
  scale?: number;
}

export interface OcrOptions {
  language?: string;
  pages?: number[];
}

export interface SecurityOptions {
  userPassword?: string;
  ownerPassword?: string;
}
