import { TOOLS } from '../features/tools/tools';
import './About.css';

export function About() {
  return (
    <div className="about-page">
      <div className="container container--narrow">
        <h1>Sobre o PDFMaster</h1>
        <p className="lead muted">
          Uma plataforma de manipulação de documentos PDF e imagens construída com
          engenharia de software de verdade: arquitetura em camadas, POO, SOLID,
          segurança e testes automatizados.
        </p>

        <section className="about-section">
          <h2>Privacidade</h2>
          <p className="muted">
            Seus arquivos são enviados ao servidor apenas durante o processamento,
            mantidos em memória e descartados ao final da operação. Nenhum documento
            é armazenado, indexado ou compartilhado.
          </p>
        </section>

        <section className="about-section">
          <h2>Limitações conhecidas</h2>
          <ul className="about-list muted">
            <li>Compressão de PDF é limitada à re-serialização do documento; imagens raster internas não são reamostradas.</li>
            <li>OCR funciona melhor em documentos com boa resolução; PDFs escaneados são limitados às primeiras 15 páginas por operação.</li>
            <li>Conversão de PDF para imagem processa no máximo 50 páginas por operação.</li>
            <li>A proteção por senha utiliza criptografia AES-256 via qpdf (WASM).</li>
          </ul>
        </section>

        <section className="about-section">
          <h2>Ferramentas disponíveis</h2>
          <ul className="about-tools">
            {TOOLS.map((t) => (
              <li key={t.slug}>
                <strong>{t.title}</strong>
                <span className="faint small"> — {t.category}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
