import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, ShieldCheck, Zap, Layers } from 'lucide-react';
import { TOOLS, CATEGORIES } from '../features/tools/tools';
import { ToolCard } from '../components/ToolCard';
import './Home.css';

const POPULAR = ['merge', 'compress', 'images-to-pdf', 'watermark'];

export function Home() {
  const popular = POPULAR.map((s) => TOOLS.find((t) => t.slug === s)!).filter(Boolean);

  return (
    <>
      {/* Hero editorial — composição assimétrica */}
      <section className="hero">
        <div className="container hero__grid">
          <div className="hero__copy">
            <p className="hero__eyebrow">Ferramentas para documentos</p>
            <h1 className="hero__title">
              PDFs impecáveis,<br />
              <em>sem complicação.</em>
            </h1>
            <p className="hero__sub muted">
              Junte, divida, comprima, converta e proteja documentos com precisão
              profissional — direto do navegador, sem instalar nada.
            </p>
            <div className="hero__actions">
              <Link to="/ferramentas" className="btn-primary-link">
                Explorar ferramentas <ArrowRight size={16} />
              </Link>
              <Link to="/ferramentas?cat=Convers%C3%A3o" className="btn-ghost-link">
                Conversão de arquivos
              </Link>
            </div>
          </div>
          <div className="hero__visual" aria-hidden="true">
            <div className="hero__sheet hero__sheet--back" />
            <div className="hero__sheet hero__sheet--mid" />
            <div className="hero__sheet hero__sheet--front">
              <span className="hero__stamp">PDF</span>
              <span className="hero__lines">
                <i /><i /><i /><i />
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Ferramentas populares */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <h2>Mais usadas</h2>
            <Link to="/ferramentas" className="section-link">Ver todas <ArrowUpRight size={14} /></Link>
          </div>
          <div className="tool-grid">
            {popular.map((t) => <ToolCard key={t.slug} tool={t} />)}
          </div>
        </div>
      </section>

      {/* Categorias */}
      <section className="section section--sunken">
        <div className="container">
          <div className="section-head">
            <h2>Tudo em um só lugar</h2>
          </div>
          <div className="cat-grid">
            {CATEGORIES.map((cat) => {
              const tools = TOOLS.filter((t) => t.category === cat);
              return (
                <Link key={cat} to={`/ferramentas?cat=${encodeURIComponent(cat)}`} className="cat-card">
                  <h3>{cat}</h3>
                  <ul>
                    {tools.slice(0, 4).map((t) => <li key={t.slug}>{t.title}</li>)}
                  </ul>
                  <span className="cat-card__more">{tools.length} ferramentas →</span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Como funciona */}
      <section className="section">
        <div className="container">
          <div className="section-head"><h2>Como funciona</h2></div>
          <div className="steps">
            <div className="step">
              <span className="step__num">01</span>
              <h3>Escolha a ferramenta</h3>
              <p className="muted small">Navegue pelas categorias ou busque pelo nome da operação.</p>
            </div>
            <div className="step">
              <span className="step__num">02</span>
              <h3>Envie o arquivo</h3>
              <p className="muted small">Arraste e solte. Seus arquivos são processados em memória e nunca armazenados.</p>
            </div>
            <div className="step">
              <span className="step__num">03</span>
              <h3>Baixe o resultado</h3>
              <p className="muted small">Receba o documento final pronto para uso, sem marcações.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Diferenciais */}
      <section className="section section--sunken">
        <div className="container benefits">
          <div className="benefit">
            <Zap size={20} />
            <div>
              <h3>Rápido</h3>
              <p className="muted small">Processamento direto, sem filas de espera.</p>
            </div>
          </div>
          <div className="benefit">
            <ShieldCheck size={20} />
            <div>
              <h3>Privado</h3>
              <p className="muted small">Arquivos não são persistidos no servidor.</p>
            </div>
          </div>
          <div className="benefit">
            <Layers size={20} />
            <div>
              <h3>Completo</h3>
              <p className="muted small">11 ferramentas cobrindo todo o fluxo de PDFs.</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
