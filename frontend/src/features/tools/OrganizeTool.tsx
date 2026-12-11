import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Download, Loader2, RotateCcw, RotateCw, Trash2 } from 'lucide-react';
import { loadPdfDocument, renderPageToCanvas, type PdfDoc } from '../../lib/pdf';
import { api, triggerDownload, type ApiError } from '../../services/api';
import { Dropzone } from '../../components/ui/Dropzone';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../components/ui/Toast';
import { EmptyState, ErrorState } from '../../components/ui/Feedback';
import './OrganizeTool.css';

interface PageState {
  index: number; // índice original 0-based
  rotation: number; // graus acumulados
  deleted: boolean;
}

export function OrganizeTool() {
  const toast = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [doc, setDoc] = useState<PdfDoc | null>(null);
  const [pages, setPages] = useState<PageState[]>([]);
  const [order, setOrder] = useState<number[]>([]); // posições na lista = ordem atual; valores = índice em pages
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const canvasRefs = useRef<Map<number, HTMLCanvasElement>>(new Map());

  const load = useCallback(async (f: File) => {
    setLoading(true);
    setError(null);
    setFile(f);
    try {
      const d = await loadPdfDocument(f);
      setDoc(d);
      const count = d.numPages;
      const states: PageState[] = Array.from({ length: count }, (_, i) => ({ index: i, rotation: 0, deleted: false }));
      setPages(states);
      setOrder(states.map((_, i) => i));
    } catch {
      setError('Não foi possível abrir este PDF. Verifique se o arquivo não está corrompido ou protegido por senha.');
      setFile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  // Renderiza miniaturas uma vez quando o documento carrega
  useEffect(() => {
    if (!doc) return;
    let cancelled = false;
    (async () => {
      for (const pos of order) {
        if (cancelled) return;
        const canvas = canvasRefs.current.get(pos);
        if (!canvas) continue;
        try {
          await renderPageToCanvas(doc, pages[pos].index + 1, canvas, 0.35);
        } catch { /* página individual falhou */ }
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc]);

  const move = (pos: number, dir: -1 | 1) => {
    setOrder((prev) => {
      const t = pos + dir;
      if (t < 0 || t >= prev.length) return prev;
      const next = [...prev];
      [next[pos], next[t]] = [next[t], next[pos]];
      return next;
    });
  };

  const rotate = (pos: number, deg: number) => {
    setPages((prev) => {
      const next = [...prev];
      const p = next[pos];
      next[pos] = { ...p, rotation: (p.rotation + deg + 360) % 360 };
      return next;
    });
  };

  const toggleDelete = (pos: number) => {
    setPages((prev) => {
      const next = [...prev];
      next[pos] = { ...next[pos], deleted: !next[pos].deleted };
      return next;
    });
  };

  const onDrop = (target: number) => {
    if (dragIdx === null || dragIdx === target) { setDragIdx(null); return; }
    setOrder((prev) => {
      const next = [...prev];
      const [item] = next.splice(dragIdx, 1);
      next.splice(target, 0, item);
      return next;
    });
    setDragIdx(null);
  };

  const keptCount = order.filter((pos) => !pages[pos].deleted).length;

  const submit = async () => {
    if (!file || !doc) return;
    const keptPositions = order.filter((pos) => !pages[pos].deleted);
    if (!keptPositions.length) {
      toast.error('O documento precisa manter ao menos uma página.');
      return;
    }
    const pageOrder = keptPositions.map((pos) => pages[pos].index);
    const operations = keptPositions
      .filter((pos) => pages[pos].rotation !== 0)
      .map((pos) => ({ pageIndex: pages[pos].index, rotate: pages[pos].rotation as 90 | 180 | 270 }));

    setProcessing(true);
    try {
      const { blob, filename } = await api.process({
        endpoint: '/pdf/organize',
        files: [file],
        fields: {
          pageOrder: JSON.stringify(pageOrder),
          operations: JSON.stringify(operations),
        },
      });
      triggerDownload(blob, filename);
      toast.success('PDF reorganizado. Download iniciado.');
    } catch (err) {
      toast.error((err as ApiError).message ?? 'Falha ao reorganizar.');
    } finally {
      setProcessing(false);
    }
  };

  const reset = () => {
    setFile(null);
    setDoc(null);
    setPages([]);
    setOrder([]);
    setError(null);
    canvasRefs.current.clear();
  };

  if (!file) {
    return (
      <div className="organize-tool">
        <Dropzone
          accept="application/pdf,.pdf"
          multiple={false}
          title="Arraste o PDF para organizar"
          hint="PDF — visualize, reordene, gire e remova páginas"
          onFiles={(fs) => fs[0] && load(fs[0])}
        />
        {loading && <EmptyState icon={<Loader2 className="spinner-anim" size={28} />} title="Abrindo documento…" />}
        {error && <ErrorState title="Não foi possível abrir" description={error} />}
      </div>
    );
  }

  return (
    <div className="organize-tool">
      <div className="organize-toolbar">
        <div className="organize-file">
          <strong>{file.name}</strong>
          <span className="faint small">{doc?.numPages ?? '…'} páginas</span>
        </div>
        <div className="organize-actions">
          <Button variant="ghost" size="sm" onClick={reset}>
            <ArrowLeft size={14} /> Trocar arquivo
          </Button>
          <Button size="lg" onClick={submit} loading={processing} disabled={keptCount === 0}>
            <Download size={16} /> Baixar PDF ({keptCount} pág.)
          </Button>
        </div>
      </div>

      <p className="faint small organize-hint">
        Arraste as páginas para reordenar. Use os botões para girar ou remover.
      </p>

      <div className="page-grid">
        {order.map((pos, displayIdx) => {
          const p = pages[pos];
          return (
            <article
              key={pos}
              className={`page-card ${p.deleted ? 'page-card--deleted' : ''} ${dragIdx === displayIdx ? 'page-card--dragging' : ''}`}
              draggable
              onDragStart={() => setDragIdx(displayIdx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => onDrop(displayIdx)}
            >
              <div className="page-card__thumb">
                <canvas
                  ref={(el) => { if (el) canvasRefs.current.set(pos, el); }}
                  style={{ transform: `rotate(${p.rotation}deg)` }}
                  aria-label={`Página ${p.index + 1}`}
                />
                <span className="page-card__num">{p.index + 1}</span>
              </div>
              <div className="page-card__controls">
                <button onClick={() => move(displayIdx, -1)} disabled={displayIdx === 0} aria-label="Mover para esquerda"><ArrowLeft size={14} /></button>
                <button onClick={() => move(displayIdx, 1)} disabled={displayIdx === order.length - 1} aria-label="Mover para direita"><ArrowRight size={14} /></button>
                <button onClick={() => rotate(displayIdx, 90)} aria-label="Girar 90°"><RotateCw size={14} /></button>
                <button onClick={() => rotate(displayIdx, -90)} aria-label="Girar -90°"><RotateCcw size={14} /></button>
                <button className="page-card__delete" onClick={() => toggleDelete(displayIdx)} aria-label={p.deleted ? 'Restaurar página' : 'Remover página'}>
                  {p.deleted ? <RotateCcw size={14} /> : <Trash2 size={14} />}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
