import './Feedback.css';
import type { ReactNode } from 'react';
import { AlertTriangle, Loader2, Inbox } from 'lucide-react';

export function Spinner({ size = 20, label }: { size?: number; label?: string }) {
  return (
    <span className="spinner-wrap" role="status" aria-label={label ?? 'Carregando'}>
      <Loader2 size={size} className="spinner-anim" aria-hidden="true" />
      {label && <span className="small muted">{label}</span>}
    </span>
  );
}

export function ProgressBar({ value, label }: { value: number; label?: string }) {
  return (
    <div className="progress" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div className="progress__bar" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
      {label && <span className="progress__label">{label}</span>}
    </div>
  );
}

export function EmptyState({ icon, title, description, action }: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <div className="empty-state__icon">{icon ?? <Inbox size={28} />}</div>
      <h3>{title}</h3>
      {description && <p className="muted small">{description}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ title = 'Algo deu errado', description, onRetry }: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="empty-state empty-state--error">
      <div className="empty-state__icon"><AlertTriangle size={28} /></div>
      <h3>{title}</h3>
      {description && <p className="muted small">{description}</p>}
      {onRetry && <button className="btn-link" onClick={onRetry}>Tentar novamente</button>}
    </div>
  );
}

export function Badge({ tone = 'neutral', children }: { tone?: 'neutral' | 'success' | 'danger' | 'warning' | 'info' | 'accent'; children: ReactNode }) {
  return <span className={`badge badge--${tone}`}>{children}</span>;
}

export function FileTypeBadge({ name }: { name: string }) {
  const ext = name.split('.').pop()?.toUpperCase() ?? 'FILE';
  return <span className="file-badge mono">{ext}</span>;
}
