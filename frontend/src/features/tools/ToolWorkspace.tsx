import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import { Download, RotateCcw, FileCheck2, Copy, Check } from 'lucide-react';
import type { ToolDefinition } from './tools';
import { api, triggerDownload, type ApiError } from '../../services/api';
import { Dropzone } from '../../components/ui/Dropzone';
import { FileList, type FileItem } from '../../components/ui/FileList';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Feedback';
import { useToast } from '../../components/ui/Toast';
import { formatBytes } from '../../lib/pdf';
import './ToolWorkspace.css';

export interface ToolState {
  fields: Record<string, string>;
  setField: (key: string, value: string) => void;
}

export type ProcessResult =
  | { kind: 'file'; blob: Blob; filename: string; headers: Headers }
  | { kind: 'json'; data: { text?: string; pages?: number; [k: string]: unknown } };

interface ToolWorkspaceProps {
  tool: ToolDefinition;
  /** Painel de opções da ferramenta — recebe estado de campos */
  renderOptions?: (state: ToolState) => ReactNode;
  /** Validação extra antes de processar; retorna mensagem de erro ou null */
  validate?: (files: FileItem[], fields: Record<string, string>) => string | null;
  /** Transforma os campos do formulário antes de enviar à API */
  transformFields?: (fields: Record<string, string>) => Record<string, string>;
  /** Rótulo customizado do botão */
  submitLabel?: string;
}

let idSeq = 0;
const nextId = () => `f${++idSeq}-${Date.now()}`;

type FileEntry = FileItem & { file: File };

function toFileItem(f: File): FileEntry {
  return { id: nextId(), name: f.name, size: f.size, type: f.type, file: f };
}

export function ToolWorkspace({ tool, renderOptions, validate, transformFields, submitLabel }: ToolWorkspaceProps) {
  const toast = useToast();
  const [files, setFiles] = useState<FileEntry[]>([]);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<ProcessResult | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const setField = useCallback((key: string, value: string) => {
    setFields((prev) => ({ ...prev, [key]: value }));
  }, []);

  const addFiles = useCallback((incoming: File[]) => {
    setResult(null);
    setFiles((prev) => {
      const existing = new Set(prev.map((f) => f.name));
      const fresh = incoming.filter((f) => !existing.has(f.name)).map(toFileItem);
      const merged = tool.multiple ? [...prev, ...fresh] : fresh.slice(-1);
      if (tool.maxFiles && merged.length > tool.maxFiles) {
        toast.warning(`Máximo de ${tool.maxFiles} arquivos por vez.`);
        return merged.slice(0, tool.maxFiles);
      }
      return merged;
    });
  }, [tool.multiple, tool.maxFiles, toast]);

  const removeFile = useCallback((id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
    setResult(null);
  }, []);

  const moveFile = useCallback((id: string, dir: -1 | 1) => {
    setFiles((prev) => {
      const idx = prev.findIndex((f) => f.id === id);
      const target = idx + dir;
      if (idx < 0 || target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setFiles([]);
    setFields({});
    setResult(null);
    setProcessing(false);
  }, []);

  const process = useCallback(async () => {
    if (!files.length) {
      toast.error('Selecione ao menos um arquivo.');
      return;
    }
    const invalid = validate?.(files, fields);
    if (invalid) {
      toast.error(invalid);
      return;
    }

    setProcessing(true);
    setResult(null);
    abortRef.current = new AbortController();
    try {
      const transformed = transformFields ? transformFields(fields) : fields;
      const cleanFields = Object.fromEntries(
        Object.entries(transformed).filter(([, v]) => v !== undefined && v !== ''),
      );
      const req = {
        endpoint: tool.endpoint,
        files: files.map((f) => f.file),
        fields: cleanFields,
        multiple: tool.multiple,
        signal: abortRef.current.signal,
      };
      if (tool.jsonResponse) {
        const data = await api.processJson<{ text?: string; pages?: number }>(req);
        setResult({ kind: 'json', data });
        toast.success('Texto extraído com sucesso.');
      } else {
        const { blob, filename, headers } = await api.process(req);
        setResult({ kind: 'file', blob, filename, headers });
        toast.success('Documento processado com sucesso.');
      }
    } catch (err) {
      const e = err as ApiError;
      if (e.name !== 'AbortError') {
        toast.error(e.message ?? 'Falha ao processar o documento.');
      }
    } finally {
      setProcessing(false);
    }
  }, [files, fields, tool, validate, transformFields, toast]);

  const state = useMemo<ToolState>(() => ({ fields, setField }), [fields, setField]);

  return (
    <div className="tool-workspace">
      <section className="tool-step" aria-label="1. Arquivos">
        <header className="tool-step__head">
          <span className="tool-step__num">1</span>
          <h2>Arquivos</h2>
        </header>
        {files.length === 0 ? (
          <Dropzone
            accept={tool.accept}
            multiple={tool.multiple}
            disabled={processing}
            title={tool.multiple ? 'Arraste seus arquivos' : 'Arraste seu arquivo'}
            hint={acceptHint(tool.accept)}
            onFiles={addFiles}
          />
        ) : (
          <>
            <FileList files={files} onRemove={removeFile} onMove={moveFile} reorderable={tool.multiple} />
            <Button variant="ghost" size="sm" onClick={() => setFiles([])} disabled={processing}>
              Limpar seleção
            </Button>
          </>
        )}
      </section>

      {renderOptions && (
        <section className="tool-step" aria-label="2. Opções">
          <header className="tool-step__head">
            <span className="tool-step__num">2</span>
            <h2>Opções</h2>
          </header>
          <div className="tool-options">{renderOptions(state)}</div>
        </section>
      )}

      <section className="tool-step" aria-label="3. Processar">
        <header className="tool-step__head">
          <span className="tool-step__num">{renderOptions ? '3' : '2'}</span>
          <h2>Processar</h2>
        </header>
        <div className="tool-actions">
          <Button size="lg" onClick={process} loading={processing} disabled={!files.length}>
            {submitLabel ?? `Processar ${tool.title.toLowerCase()}`}
          </Button>
          {(files.length > 0 || result) && !processing && (
            <Button variant="ghost" onClick={reset}>
              <RotateCcw size={15} /> Recomeçar
            </Button>
          )}
          {processing && (
            <Button variant="ghost" onClick={() => abortRef.current?.abort()}>
              Cancelar
            </Button>
          )}
        </div>
        {tool.hint && <p className="faint small tool-hint">{tool.hint}</p>}
      </section>

      {result && (
        <section className="tool-step tool-step--result" aria-label="Resultado">
          <header className="tool-step__head">
            <span className="tool-step__num tool-step__num--done"><FileCheck2 size={14} /></span>
            <h2>Resultado</h2>
          </header>
          <ResultPanel result={result} />
        </section>
      )}
    </div>
  );
}

function acceptHint(accept: string) {
  const map: Record<string, string> = {
    'application/pdf,.pdf': 'PDF até o limite do servidor',
    'image/png,image/jpeg,image/webp': 'PNG, JPG ou WebP',
  };
  return map[accept] ?? 'Formato aceito pela ferramenta';
}

function ResultPanel({ result }: { result: ProcessResult }) {
  const toast = useToast();
  const [copied, setCopied] = useState(false);

  if (result.kind === 'json') {
    const text = result.data.text ?? JSON.stringify(result.data, null, 2);
    const copy = async () => {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success('Texto copiado.');
      setTimeout(() => setCopied(false), 2000);
    };
    const downloadTxt = () => {
      triggerDownload(new Blob([text], { type: 'text/plain;charset=utf-8' }), 'texto-extraido.txt');
    };
    return (
      <div className="result-panel">
        <div className="result-panel__meta">
          <Badge tone="success">{result.data.pages ? `${result.data.pages} página(s)` : 'Concluído'}</Badge>
          <span className="faint small">{formatBytes(new Blob([text]).size)}</span>
        </div>
        <pre className="result-text" tabIndex={0}>{text || '(nenhum texto reconhecido)'}</pre>
        <div className="result-panel__actions">
          <Button variant="secondary" size="sm" onClick={copy}>
            {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copiado' : 'Copiar'}
          </Button>
          <Button variant="primary" size="sm" onClick={downloadTxt}>
            <Download size={14} /> Baixar .txt
          </Button>
        </div>
      </div>
    );
  }

  const orig = result.headers.get('x-original-size');
  const comp = result.headers.get('x-compressed-size');
  const red = result.headers.get('x-reduction-percent');

  return (
    <div className="result-panel">
      <div className="result-panel__meta">
        <Badge tone="success">Pronto</Badge>
        <span className="faint small">{formatBytes(result.blob.size)}</span>
        {orig && comp && (
          <span className="faint small mono">
            {formatBytes(Number(orig))} → {formatBytes(Number(comp))}
            {red !== null && Number(red) > 0 && ` (${red}% menor)`}
            {red !== null && Number(red) <= 0 && ' (sem redução — arquivo já otimizado)'}
          </span>
        )}
      </div>
      <div className="result-panel__actions">
        <Button size="lg" onClick={() => triggerDownload(result.blob, result.filename)}>
          <Download size={16} /> Baixar {result.filename}
        </Button>
      </div>
    </div>
  );
}
