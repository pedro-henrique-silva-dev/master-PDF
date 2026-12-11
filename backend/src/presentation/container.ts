import { FileInspector } from '../infrastructure/pdf/file-inspector.js';
import { ImagesToPdfConverter } from '../infrastructure/pdf/images-to-pdf.js';
import { OcrUseCase } from '../application/usecases/ocr.usecase.js';
import { OrganizePdfUseCase } from '../application/usecases/organize-pdf.usecase.js';
import { PdfOrganizer } from '../infrastructure/pdf/pdf-organizer.js';
import { PdfSplitter } from '../infrastructure/pdf/pdf-splitter.js';
import { PdfToImagesConverter } from '../infrastructure/pdf/pdf-to-images.js';
import { PdfToImagesUseCase } from '../application/usecases/pdf-to-images.usecase.js';
import { SplitPdfUseCase } from '../application/usecases/split-pdf.usecase.js';
import { CompressPdfUseCase } from '../application/usecases/compress-pdf.usecase.js';
import { PdfCompressor } from '../infrastructure/pdf/pdf-compressor.js';
import { PdfMerger } from '../infrastructure/pdf/pdf-merger.js';
import { MergePdfsUseCase } from '../application/usecases/merge-pdfs.usecase.js';
import { PdfRotator } from '../infrastructure/pdf/pdf-rotator.js';
import { PdfWatermarker } from '../infrastructure/pdf/pdf-watermarker.js';
import { RotatePdfUseCase } from '../application/usecases/rotate-pdf.usecase.js';
import { WatermarkPdfUseCase } from '../application/usecases/watermark-pdf.usecase.js';
import { TesseractOcrEngine } from '../infrastructure/pdf/pdf-ocr.js';
import { QpdfSecurityService } from '../infrastructure/pdf/pdf-security.js';
import { ProtectPdfUseCase, UnlockPdfUseCase } from '../application/usecases/security.usecases.js';
import { ImagesToPdfUseCase } from '../application/usecases/images-to-pdf.usecase.js';

/** Composition root — único lugar que conhece implementações concretas. */
export function createContainer() {
  const inspector = new FileInspector();

  const merger = new PdfMerger();
  const splitter = new PdfSplitter();
  const organizer = new PdfOrganizer();
  const rotator = new PdfRotator();
  const watermarker = new PdfWatermarker();
  const compressor = new PdfCompressor();
  const imagesToPdf = new ImagesToPdfConverter();
  const pdfToImages = new PdfToImagesConverter();
  const ocrEngine = new TesseractOcrEngine();
  const security = new QpdfSecurityService();

  return {
    inspector,
    mergePdfs: new MergePdfsUseCase(merger),
    splitPdf: new SplitPdfUseCase(splitter),
    organizePdf: new OrganizePdfUseCase(organizer),
    compressPdf: new CompressPdfUseCase(compressor),
    rotatePdf: new RotatePdfUseCase(rotator),
    watermarkPdf: new WatermarkPdfUseCase(watermarker),
    imagesToPdf: new ImagesToPdfUseCase(imagesToPdf),
    pdfToImages: new PdfToImagesUseCase(pdfToImages),
    ocr: new OcrUseCase(ocrEngine),
    protectPdf: new ProtectPdfUseCase(security),
    unlockPdf: new UnlockPdfUseCase(security),
  };
}

export type Container = ReturnType<typeof createContainer>;
