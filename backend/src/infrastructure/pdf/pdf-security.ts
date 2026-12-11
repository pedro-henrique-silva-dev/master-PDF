import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';
import type { ISecurityService } from '../../domain/ports/pdf-ports.js';
import type { ProcessedFile, SecurityOptions, UploadedFile } from '../../domain/types.js';
import { assertPdfBuffer, withExtension } from './pdf-utils.js';
import { AppError } from '../../shared/errors.js';

const require = createRequire(import.meta.url);

interface QpdfModule {
  FS: {
    writeFile(path: string, data: Uint8Array): void;
    readFile(path: string): Uint8Array;
  };
  callMain(args: string[]): number;
}

type QpdfFactory = (opts: { locateFile: (f: string) => string }) => Promise<QpdfModule>;

let qpdfPromise: Promise<QpdfModule> | null = null;

async function getQpdf(): Promise<QpdfModule> {
  if (!qpdfPromise) {
    qpdfPromise = (async () => {
      const pkgJson = require.resolve('@neslinesli93/qpdf-wasm/package.json');
      const wasmPath = join(dirname(pkgJson), 'dist', 'qpdf.wasm');
      const { default: factory } = await import('@neslinesli93/qpdf-wasm');
      return (factory as unknown as QpdfFactory)({ locateFile: () => wasmPath });
    })();
    qpdfPromise.catch(() => {
      qpdfPromise = null;
    });
  }
  return qpdfPromise;
}

function runQpdf(qpdf: QpdfModule, args: string[]): Uint8Array {
  const code = qpdf.callMain(args);
  if (code !== 0) {
    throw AppError.processing('O qpdf não conseguiu processar o documento. Verifique a senha e a integridade do arquivo.');
  }
  const out = qpdf.FS.readFile('/out.pdf');
  qpdf.FS.writeFile('/out.pdf', new Uint8Array(0)); // libera buffer virtual
  return out;
}

export class QpdfSecurityService implements ISecurityService {
  async protect(pdf: UploadedFile, options: SecurityOptions): Promise<ProcessedFile> {
    assertPdfBuffer(pdf.buffer, pdf.originalname);
    const userPassword = options.userPassword?.trim();
    if (!userPassword) throw AppError.validation('Informe uma senha para proteger o PDF.');
    const ownerPassword = options.ownerPassword?.trim() || userPassword;

    const qpdf = await getQpdf();
    qpdf.FS.writeFile('/in.pdf', new Uint8Array(pdf.buffer));
    const out = runQpdf(qpdf, [
      '--encrypt', userPassword, ownerPassword, '256',
      '--', '/in.pdf', '/out.pdf',
    ]);

    return {
      buffer: Buffer.from(out),
      filename: withExtension(pdf.originalname.replace(/\.pdf$/i, ''), 'pdf'),
      mimeType: 'application/pdf',
    };
  }

  async unlock(pdf: UploadedFile, password: string): Promise<ProcessedFile> {
    assertPdfBuffer(pdf.buffer, pdf.originalname);
    if (!password) throw AppError.validation('Informe a senha do documento.');

    const qpdf = await getQpdf();
    qpdf.FS.writeFile('/in.pdf', new Uint8Array(pdf.buffer));
    let out: Uint8Array;
    try {
      out = runQpdf(qpdf, ['--decrypt', '--password=' + password, '--', '/in.pdf', '/out.pdf']);
    } catch (err) {
      if (err instanceof AppError && err.code === 'PROCESSING_ERROR') {
        throw new AppError('PDF_PASSWORD_INCORRECT', 'Senha incorreta ou documento não protegido por senha.', 400);
      }
      throw err;
    }

    return {
      buffer: Buffer.from(out),
      filename: withExtension(pdf.originalname.replace(/\.pdf$/i, ''), 'pdf'),
      mimeType: 'application/pdf',
    };
  }
}
