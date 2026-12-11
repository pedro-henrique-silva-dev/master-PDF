import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, FileQuestion } from 'lucide-react';
import { TOOLS, CATEGORIES, type ToolCategory } from '../features/tools/tools';
import { ToolCard } from '../components/ToolCard';
import { Input } from '../components/ui/Field';
import { Tabs } from '../components/ui/Tabs';
import { EmptyState } from '../components/ui/Feedback';
import './Tools.css';

export function Tools() {
  const [params, setParams] = useSearchParams();
  const catParam = params.get('cat');
  const [category, setCategory] = useState<ToolCategory | 'Todas'>(
    CATEGORIES.includes(catParam as ToolCategory) ? (catParam as ToolCategory) : 'Todas',
  );
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOLS.filter((t) => {
      if (category !== 'Todas' && t.category !== category) return false;
      if (!q) return true;
      return t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q);
    });
  }, [category, query]);

  const selectCategory = (c: ToolCategory | 'Todas') => {
    setCategory(c);
    if (c === 'Todas') params.delete('cat');
    else params.set('cat', c);
    setParams(params, { replace: true });
  };

  return (
    <div className="tools-page">
      <div className="container">
        <header className="tools-page__head">
          <h1>Ferramentas</h1>
          <p className="muted">{TOOLS.length} operações para PDFs e imagens</p>
        </header>

        <div className="tools-toolbar">
          <div className="tools-search">
            <Search size={16} aria-hidden="true" />
            <Input
              placeholder="Buscar ferramenta…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Buscar ferramenta"
            />
          </div>
          <Tabs
            tabs={[{ id: 'Todas' as const, label: 'Todas' }, ...CATEGORIES.map((c) => ({ id: c, label: c }))]}
            value={category}
            onChange={selectCategory}
          />
        </div>

        {filtered.length ? (
          <div className="tool-grid">
            {filtered.map((t) => <ToolCard key={t.slug} tool={t} />)}
          </div>
        ) : (
          <EmptyState
            icon={<FileQuestion size={28} />}
            title="Nenhuma ferramenta encontrada"
            description="Tente outro termo de busca ou categoria."
          />
        )}
      </div>
    </div>
  );
}
