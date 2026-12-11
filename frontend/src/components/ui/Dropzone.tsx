import { useCallback, useRef, useState, type DragEvent } from 'react';
import { UploadCloud } from 'lucide-react';
import './Dropzone.css';

interface DropzoneProps {
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  title?: string;
  hint?: string;
  onFiles: (files: File[]) => void;
  compact?: boolean;
}

export function Dropzone({ accept, multiple = true, disabled, title = 'Arraste arquivos aqui', hint = 'ou clique para selecionar', onFiles, compact }: DropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = useCallback((list: FileList | null) => {
    if (!list?.length) return;
    onFiles(Array.from(list));
  }, [onFiles]);

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (!disabled) handleFiles(e.dataTransfer.files);
  };

  return (
    <button
      type="button"
      className={`dropzone ${dragging ? 'dropzone--active' : ''} ${compact ? 'dropzone--compact' : ''}`}
      onClick={() => !disabled && inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); if (!disabled) setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      disabled={disabled}
      aria-label={title}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        hidden
        onChange={(e) => { handleFiles(e.target.files); e.target.value = ''; }}
      />
      <UploadCloud size={compact ? 22 : 36} className="dropzone__icon" aria-hidden="true" />
      <span className="dropzone__title">{title}</span>
      <span className="dropzone__hint">{hint}</span>
    </button>
  );
}
