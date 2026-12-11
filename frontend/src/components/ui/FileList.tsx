import { ArrowDown, ArrowUp, FileText, Image as ImageIcon, Trash2, FileArchive, FileType } from 'lucide-react';
import { FileTypeBadge } from './Feedback';
import './FileList.css';

export interface FileItem {
  id: string;
  name: string;
  size?: number;
  type?: string;
}

function formatSize(bytes?: number) {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function iconFor(name: string, type?: string) {
  if (type?.startsWith('image/')) return <ImageIcon size={16} />;
  if (/\.(zip|rar)$/i.test(name)) return <FileArchive size={16} />;
  if (/\.(pdf)$/i.test(name)) return <FileText size={16} />;
  return <FileType size={16} />;
}

interface FileListProps {
  files: FileItem[];
  onRemove?: (id: string) => void;
  onMove?: (id: string, dir: -1 | 1) => void;
  reorderable?: boolean;
}

export function FileList({ files, onRemove, onMove, reorderable }: FileListProps) {
  if (!files.length) return null;
  return (
    <ul className="file-list">
      {files.map((f, i) => (
        <li key={f.id} className="file-list__item">
          <span className="file-list__icon" aria-hidden="true">{iconFor(f.name, f.type)}</span>
          <div className="file-list__meta">
            <span className="file-list__name" title={f.name}>{f.name}</span>
            <span className="file-list__size faint small">{formatSize(f.size)}</span>
          </div>
          <FileTypeBadge name={f.name} />
          {reorderable && onMove && (
            <div className="file-list__actions">
              <button onClick={() => onMove(f.id, -1)} disabled={i === 0} aria-label={`Mover ${f.name} para cima`}>
                <ArrowUp size={15} />
              </button>
              <button onClick={() => onMove(f.id, 1)} disabled={i === files.length - 1} aria-label={`Mover ${f.name} para baixo`}>
                <ArrowDown size={15} />
              </button>
            </div>
          )}
          {onRemove && (
            <button className="file-list__remove" onClick={() => onRemove(f.id)} aria-label={`Remover ${f.name}`}>
              <Trash2 size={15} />
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}
