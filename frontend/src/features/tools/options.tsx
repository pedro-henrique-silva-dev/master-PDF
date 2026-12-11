import type { ToolState } from './ToolWorkspace';
import { Field, Input, Select } from '../../components/ui/Field';
import { Tabs } from '../../components/ui/Tabs';
import { parsePageSpec } from './page-utils';

const inputId = (k: string) => `opt-${k}`;

export function ImagesToPdfOptions({ state }: { state: ToolState }) {
  return (
    <Field label="Orientação das páginas" htmlFor={inputId('orientation')}>
      <Select id={inputId('orientation')} value={state.fields.orientation ?? 'auto'} onChange={(e) => state.setField('orientation', e.target.value)}>
        <option value="auto">Automática (seguir a imagem)</option>
        <option value="portrait">Retrato</option>
        <option value="landscape">Paisagem</option>
      </Select>
    </Field>
  );
}

export function PdfToImagesOptions({ state }: { state: ToolState }) {
  return (
    <>
      <div className="opt-grid">
        <Field label="Formato" htmlFor={inputId('format')}>
          <Select id={inputId('format')} value={state.fields.format ?? 'png'} onChange={(e) => state.setField('format', e.target.value)}>
            <option value="png">PNG (sem perda)</option>
            <option value="jpeg">JPEG</option>
            <option value="webp">WebP</option>
          </Select>
        </Field>
        <Field label="Qualidade" htmlFor={inputId('quality')} hint="Apenas para JPEG e WebP">
          <Select id={inputId('quality')} value={state.fields.quality ?? '90'} onChange={(e) => state.setField('quality', e.target.value)}>
            <option value="100">Máxima</option>
            <option value="90">Alta</option>
            <option value="75">Média</option>
            <option value="50">Baixa</option>
          </Select>
        </Field>
        <Field label="Resolução" htmlFor={inputId('scale')}>
          <Select id={inputId('scale')} value={state.fields.scale ?? '2'} onChange={(e) => state.setField('scale', e.target.value)}>
            <option value="1">Baixa (mais leve)</option>
            <option value="2">Média</option>
            <option value="3">Alta</option>
            <option value="4">Máxima</option>
          </Select>
        </Field>
      </div>
      <Field label="Páginas" htmlFor={inputId('pages')} hint="Ex.: 1-3,5,8-9 — vazio converte todas (máx. 50)">
        <Input id={inputId('pages')} placeholder="Todas as páginas" value={state.fields.pagesSpec ?? ''} onChange={(e) => state.setField('pagesSpec', e.target.value)} />
      </Field>
    </>
  );
}

export function OcrOptions({ state }: { state: ToolState }) {
  return (
    <div className="opt-grid">
      <Field label="Idioma" htmlFor={inputId('language')}>
        <Select id={inputId('language')} value={state.fields.language ?? 'por'} onChange={(e) => state.setField('language', e.target.value)}>
          <option value="por">Português</option>
          <option value="eng">English</option>
        </Select>
      </Field>
      <Field label="Páginas" htmlFor={inputId('pages')} hint="Ex.: 1-3,5 — vazio processa todas">
        <Input id={inputId('pages')} placeholder="Todas" value={state.fields.pagesSpec ?? ''} onChange={(e) => state.setField('pagesSpec', e.target.value)} />
      </Field>
    </div>
  );
}

export function SplitOptions({ state }: { state: ToolState }) {
  const mode = (state.fields.mode ?? 'every') as 'every' | 'ranges' | 'single';
  return (
    <>
      <Tabs
        tabs={[
          { id: 'every', label: 'A cada N páginas' },
          { id: 'ranges', label: 'Intervalos' },
          { id: 'single', label: 'Páginas soltas' },
        ]}
        value={mode}
        onChange={(m) => state.setField('mode', m)}
      />
      {mode === 'every' && (
        <Field label="Páginas por arquivo" htmlFor={inputId('pagesPerFile')}>
          <Input id={inputId('pagesPerFile')} type="number" min={1} placeholder="Ex.: 2" value={state.fields.pagesPerFile ?? ''} onChange={(e) => state.setField('pagesPerFile', e.target.value)} />
        </Field>
      )}
      {mode === 'ranges' && (
        <Field label="Intervalos" htmlFor={inputId('ranges')} hint="Ex.: 1-3, 5-8, 12">
          <Input id={inputId('ranges')} placeholder="1-3, 5-8" value={state.fields.ranges ?? ''} onChange={(e) => state.setField('ranges', e.target.value)} />
        </Field>
      )}
      {mode === 'single' && (
        <Field label="Páginas" htmlFor={inputId('pages')} hint="Ex.: 1, 3, 5-7">
          <Input id={inputId('pages')} placeholder="1, 3, 5-7" value={state.fields.pagesSpec ?? ''} onChange={(e) => state.setField('pagesSpec', e.target.value)} />
        </Field>
      )}
    </>
  );
}

export function RotateOptions({ state }: { state: ToolState }) {
  const scope = state.fields.scope ?? 'all';
  return (
    <>
      <Tabs
        tabs={[
          { id: 'all', label: 'Todas as páginas' },
          { id: 'specific', label: 'Páginas específicas' },
        ]}
        value={scope}
        onChange={(s) => state.setField('scope', s)}
      />
      <div className="opt-grid">
        <Field label="Ângulo" htmlFor={inputId('degrees')}>
          <Select id={inputId('degrees')} value={state.fields.degrees ?? '90'} onChange={(e) => state.setField('degrees', e.target.value)}>
            <option value="90">90° (horário)</option>
            <option value="180">180°</option>
            <option value="270">270° (anti-horário)</option>
          </Select>
        </Field>
        {scope === 'specific' && (
          <Field label="Páginas" htmlFor={inputId('rotPages')} hint="Ex.: 1, 3, 5-7">
            <Input id={inputId('rotPages')} placeholder="1, 3, 5-7" value={state.fields.rotPages ?? ''} onChange={(e) => state.setField('rotPages', e.target.value)} />
          </Field>
        )}
      </div>
    </>
  );
}

export function CompressOptions({ state }: { state: ToolState }) {
  return (
    <Field label="Nível de compressão" htmlFor={inputId('level')}>
      <Select id={inputId('level')} value={state.fields.level ?? 'medium'} onChange={(e) => state.setField('level', e.target.value)}>
        <option value="low">Leve — preserva máxima qualidade</option>
        <option value="medium">Equilibrado</option>
        <option value="high">Agressivo</option>
      </Select>
    </Field>
  );
}

export function WatermarkOptions({ state }: { state: ToolState }) {
  return (
    <>
      <Field label="Texto" htmlFor={inputId('text')}>
        <Input id={inputId('text')} placeholder="Ex.: CONFIDENCIAL" value={state.fields.text ?? ''} onChange={(e) => state.setField('text', e.target.value)} maxLength={200} required />
      </Field>
      <div className="opt-grid">
        <Field label="Tamanho" htmlFor={inputId('fontSize')}>
          <Select id={inputId('fontSize')} value={state.fields.fontSize ?? '48'} onChange={(e) => state.setField('fontSize', e.target.value)}>
            <option value="24">Pequeno</option>
            <option value="48">Médio</option>
            <option value="72">Grande</option>
            <option value="120">Extra grande</option>
          </Select>
        </Field>
        <Field label="Posição" htmlFor={inputId('position')}>
          <Select id={inputId('position')} value={state.fields.position ?? 'diagonal'} onChange={(e) => state.setField('position', e.target.value)}>
            <option value="diagonal">Diagonal (centro)</option>
            <option value="center">Centro</option>
            <option value="top-left">Superior esquerdo</option>
            <option value="top-right">Superior direito</option>
            <option value="bottom-left">Inferior esquerdo</option>
            <option value="bottom-right">Inferior direito</option>
          </Select>
        </Field>
        <Field label="Opacidade" htmlFor={inputId('opacity')}>
          <Select id={inputId('opacity')} value={state.fields.opacity ?? '0.25'} onChange={(e) => state.setField('opacity', e.target.value)}>
            <option value="0.1">10%</option>
            <option value="0.25">25%</option>
            <option value="0.4">40%</option>
            <option value="0.6">60%</option>
          </Select>
        </Field>
        <Field label="Cor" htmlFor={inputId('color')}>
          <Input id={inputId('color')} type="color" value={state.fields.color ?? '#888888'} onChange={(e) => state.setField('color', e.target.value)} />
        </Field>
      </div>
    </>
  );
}

export function ProtectOptions({ state }: { state: ToolState }) {
  return (
    <>
      <Field label="Senha do usuário" htmlFor={inputId('userPassword')} hint="Necessária para abrir o documento">
        <Input id={inputId('userPassword')} type="password" minLength={4} placeholder="Mínimo 4 caracteres" value={state.fields.userPassword ?? ''} onChange={(e) => state.setField('userPassword', e.target.value)} required />
      </Field>
      <Field label="Senha do proprietário (opcional)" htmlFor={inputId('ownerPassword')} hint="Restringe edição e impressão">
        <Input id={inputId('ownerPassword')} type="password" minLength={4} placeholder="Igual à do usuário se vazio" value={state.fields.ownerPassword ?? ''} onChange={(e) => state.setField('ownerPassword', e.target.value)} />
      </Field>
    </>
  );
}

export function UnlockOptions({ state }: { state: ToolState }) {
  return (
    <Field label="Senha do documento" htmlFor={inputId('password')}>
      <Input id={inputId('password')} type="password" placeholder="Senha atual" value={state.fields.password ?? ''} onChange={(e) => state.setField('password', e.target.value)} required />
    </Field>
  );
}

/** Converte fields.pagesSpec/rotPages em JSON para o backend */
export function specToJson(spec: string | undefined): string | undefined {
  if (!spec?.trim()) return undefined;
  const pages = parsePageSpec(spec);
  return pages.length ? JSON.stringify(pages) : undefined;
}
