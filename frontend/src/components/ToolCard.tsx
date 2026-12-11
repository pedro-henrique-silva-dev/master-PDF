import { Link } from 'react-router-dom';
import type { ToolDefinition } from '../features/tools/tools';
import './ToolCard.css';

export function ToolCard({ tool }: { tool: ToolDefinition }) {
  const Icon = tool.icon;
  return (
    <Link to={`/ferramentas/${tool.slug}`} className="tool-card">
      <span className="tool-card__icon"><Icon size={20} /></span>
      <div className="tool-card__body">
        <h3>{tool.title}</h3>
        <p className="muted small">{tool.description}</p>
      </div>
      <span className="tool-card__arrow" aria-hidden="true">→</span>
    </Link>
  );
}
