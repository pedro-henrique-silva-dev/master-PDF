import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { getTool } from '../features/tools/tools';
import { ToolWorkspace, type ToolState } from '../features/tools/ToolWorkspace';
import {
  CompressOptions,
  ImagesToPdfOptions,
  OcrOptions,
  PdfToImagesOptions,
  ProtectOptions,
  RotateOptions,
  specToJson,
  SplitOptions,
  UnlockOptions,
  WatermarkOptions,
} from '../features/tools/options';
import { parsePageSpec } from '../features/tools/page-utils';
import { OrganizeTool } from '../features/tools/OrganizeTool';
import { NotFound } from './NotFound';
import type { FileItem } from '../components/ui/FileList';
import './ToolPage.css';

const OPTIONS: Record<string, (p: { state: ToolState }) => React.ReactNode> = {
  'images-to-pdf': ({ state }) => <ImagesToPdfOptions state={state} />,
  'pdf-to-images': ({ state }) => <PdfToImagesOptions state={state} />,
  ocr: ({ state }) => <OcrOptions state={state} />,
  split: ({ state }) => <SplitOptions state={state} />,
  rotate: ({ state }) => <RotateOptions state={state} />,
  compress: ({ state }) => <CompressOptions state={state} />,
  watermark: ({ state }) => <WatermarkOptions state={state} />,
  protect: ({ state }) => <ProtectOptions state={state} />,
  unlock: ({ state }) => <UnlockOptions state={state} />,
};

function transformFor(slug: string, fields: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = { ...fields };
  switch (slug) {
    case 'pdf-to-images':
      out.pages = specToJson(fields.pagesSpec) ?? '';
      delete out.pagesSpec;
      break;
    case 'ocr':
      out.pages = specToJson(fields.pagesSpec) ?? '';
      delete out.pagesSpec;
      break;
    case 'split': {
      if (fields.mode === 'ranges') {
        const ranges = (fields.ranges ?? '')
          .split(',')
          .map((r) => r.trim())
          .filter(Boolean)
          .map((r) => {
            const [a, b] = r.split('-').map((n) => parseInt(n, 10));
            return { start: a, end: b ?? a };
          });
        out.ranges = JSON.stringify(ranges);
      }
      if (fields.mode === 'single') {
        out.pages = specToJson(fields.pagesSpec) ?? '';
      }
      delete out.pagesSpec;
      delete out.rotPages;
      break;
    }
    case 'rotate': {
      if (fields.scope === 'specific') {
        const pages = parsePageSpec(fields.rotPages ?? '');
        const deg = Number(fields.degrees ?? 90);
        out.rotations = JSON.stringify(Object.fromEntries(pages.map((p) => [String(p), deg])));
      } else {
        out.degrees = fields.degrees ?? '90';
      }
      delete out.scope;
      delete out.rotPages;
      break;
    }
    default:
      break;
  }
  return out;
}

function validateFor(slug: string) {
  return (files: FileItem[], fields: Record<string, string>): string | null => {
    switch (slug) {
      case 'merge':
        return files.length < 2 ? 'Selecione pelo menos 2 PDFs para juntar.' : null;
      case 'split':
        if (fields.mode === 'every' && !fields.pagesPerFile) return 'Informe quantas páginas por arquivo.';
        if (fields.mode === 'ranges' && !fields.ranges?.trim()) return 'Informe ao menos um intervalo.';
        if (fields.mode === 'single' && !fields.pagesSpec?.trim()) return 'Selecione ao menos uma página.';
        return null;
      case 'watermark':
        return !fields.text?.trim() ? 'Informe o texto da marca-d\'água.' : null;
      case 'protect':
        return (fields.userPassword ?? '').length < 4 ? 'A senha deve ter no mínimo 4 caracteres.' : null;
      case 'unlock':
        return !fields.password ? 'Informe a senha do documento.' : null;
      case 'rotate':
        if (fields.scope === 'specific' && !fields.rotPages?.trim()) return 'Informe as páginas a rotacionar.';
        return null;
      default:
        return null;
    }
  };
}

export function ToolPage() {
  const { slug } = useParams<{ slug: string }>();
  const tool = slug ? getTool(slug) : undefined;
  if (!tool) return <NotFound />;

  const Icon = tool.icon;

  return (
    <div className="tool-page">
      <div className="container">
        <Link to="/ferramentas" className="tool-page__back">
          <ArrowLeft size={15} /> Todas as ferramentas
        </Link>
        <header className="tool-page__header">
          <span className="tool-page__icon"><Icon size={26} /></span>
          <div>
            <p className="tool-page__category faint small">{tool.category}</p>
            <h1>{tool.title}</h1>
            <p className="muted">{tool.description}</p>
          </div>
        </header>

        {tool.slug === 'organize' ? (
          <OrganizeTool />
        ) : (
          <ToolWorkspace
            tool={tool}
            renderOptions={OPTIONS[tool.slug] ? (state) => OPTIONS[tool.slug]!({ state }) : undefined}
            validate={validateFor(tool.slug)}
            transformFields={(f) => transformFor(tool.slug, f)}
          />
        )}
      </div>
    </div>
  );
}
