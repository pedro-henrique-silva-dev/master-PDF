import { Link } from 'react-router-dom';
import { FileQuestion } from 'lucide-react';
import { EmptyState } from '../components/ui/Feedback';
import { Button } from '../components/ui/Button';

export function NotFound() {
  return (
    <div className="container section">
      <EmptyState
        icon={<FileQuestion size={28} />}
        title="Página não encontrada"
        description="O endereço que você acessou não existe ou foi movido."
        action={<Link to="/"><Button variant="primary">Voltar ao início</Button></Link>}
      />
    </div>
  );
}
