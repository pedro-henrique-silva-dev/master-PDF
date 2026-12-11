import { Link } from 'react-router-dom';
import { FileStack } from 'lucide-react';
import './Footer.css';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <div className="site-footer__brand">
          <span className="brand__mark"><FileStack size={16} /></span>
          <span className="brand__name">PDF<em>Master</em></span>
          <p className="faint small">Ferramentas profissionais para documentos.</p>
        </div>
        <nav className="site-footer__nav" aria-label="Rodapé">
          <Link to="/ferramentas">Ferramentas</Link>
          <Link to="/sobre">Sobre</Link>
        </nav>
        <p className="site-footer__copy faint small">
          © {new Date().getFullYear()} PDFMaster. Seus arquivos são processados em memória e não armazenados.
        </p>
      </div>
    </footer>
  );
}
