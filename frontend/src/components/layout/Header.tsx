import { Link, NavLink } from 'react-router-dom';
import { Moon, Sun, FileStack } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import './Header.css';

export function Header() {
  const { theme, toggle } = useTheme();
  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Link to="/" className="brand" aria-label="PDFMaster — página inicial">
          <span className="brand__mark"><FileStack size={18} /></span>
          <span className="brand__name">PDF<em>Master</em></span>
        </Link>

        <nav className="site-nav" aria-label="Navegação principal">
          <NavLink to="/ferramentas" className={({ isActive }) => `site-nav__link ${isActive ? 'site-nav__link--active' : ''}`}>
            Ferramentas
          </NavLink>
          <NavLink to="/sobre" className={({ isActive }) => `site-nav__link ${isActive ? 'site-nav__link--active' : ''}`}>
            Sobre
          </NavLink>
        </nav>

        <div className="site-header__actions">
          <button
            className="theme-toggle"
            onClick={toggle}
            aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
          >
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <Link to="/ferramentas" className="btn btn btn--primary btn--sm header-cta">Começar</Link>
        </div>
      </div>
    </header>
  );
}
