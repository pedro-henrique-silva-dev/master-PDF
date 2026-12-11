export interface UploadedFilePayload {
  buffer: Blob | File;
  filename: string;
}

export interface ProcessRequest {
  endpoint: string;
  files: File[];
  fields?: Record<string, string>;
  /** Chave do campo de arquivo único (padrão: 'file'; múltiplos: 'files') */
  fileField?: string;
  /** Quando true, anexa todos os arquivos no mesmo campo 'files' */
  multiple?: boolean;
  signal?: AbortSignal;
  onProgress?: (pct: number) => void;
}

export interface ApiError extends Error {
  code?: string;
  status?: number;
}

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? '/api';

function apiUrl(path: string) {
  if (API_BASE.startsWith('http')) return `${API_BASE}${path}`;
  return `${API_BASE}${path}`; // proxy em dev / same-origin em prod
}

export class PdfMasterApi {
  async process(req: ProcessRequest): Promise<{ blob: Blob; filename: string; headers: Headers }> {
    const form = new FormData();
    const field = req.fileField ?? (req.multiple ? 'files' : 'file');
    for (const f of req.files) form.append(field, f, f.name);
    for (const [k, v] of Object.entries(req.fields ?? {})) {
      if (v !== undefined && v !== '') form.append(k, String(v));
    }

    const res = await fetch(apiUrl(req.endpoint), {
      method: 'POST',
      body: form,
      signal: req.signal,
    });

    if (!res.ok) {
      let message = 'Não foi possível processar o documento.';
      let code: string | undefined;
      try {
        const body = await res.json();
        message = body.message ?? message;
        code = body.code;
      } catch { /* resposta não-JSON */ }
      const err = new Error(message) as ApiError;
      err.code = code;
      err.status = res.status;
      throw err;
    }

    const blob = await res.blob();
    const disposition = res.headers.get('content-disposition') ?? '';
    const utf8 = /filename\*=UTF-8''([^;]+)/i.exec(disposition);
    const plain = /filename="?([^";]+)"?/i.exec(disposition);
    const filename = utf8
      ? decodeURIComponent(utf8[1])
      : plain && plain[1] !== 'download' ? plain[1] : 'download';
    return { blob, filename, headers: res.headers };
  }

  /** Operações que retornam JSON (ex.: OCR) */
  async processJson<T = unknown>(req: ProcessRequest): Promise<T> {
    const form = new FormData();
    const field = req.fileField ?? (req.multiple ? 'files' : 'file');
    for (const f of req.files) form.append(field, f, f.name);
    for (const [k, v] of Object.entries(req.fields ?? {})) {
      if (v !== undefined && v !== '') form.append(k, String(v));
    }
    const res = await fetch(apiUrl(req.endpoint), { method: 'POST', body: form, signal: req.signal });
    const body = await res.json().catch(() => null);
    if (!res.ok || !body?.success) {
      const err = new Error(body?.message ?? 'Não foi possível processar.') as ApiError;
      err.code = body?.code;
      err.status = res.status;
      throw err;
    }
    return body.data as T;
  }

  async health(): Promise<boolean> {
    try {
      const res = await fetch(apiUrl('/health'));
      return res.ok;
    } catch {
      return false;
    }
  }
}

export const api = new PdfMasterApi();

export function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
