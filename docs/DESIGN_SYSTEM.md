# PDFMaster — Design System

## Direção artística

Minimalismo editorial + SaaS premium. Referências conceituais: Linear, Stripe,
Raycast, Notion — sem cópia de nenhuma interface. Paleta off-white quente,
grafite, tipografia serifada expressiva (Instrument Serif) combinada a sans
funcional (Inter) e mono para dados (JetBrains Mono). Acento único: laranja
sinal (`#e8480f`), usado com parcimônia para ação e identidade.

## Logotipo

Marca textual "PDF**Master**" com "Master" em cor de acento, acompanhada de
símbolo: quadrado arredondado em laranja com ícone `FileStack` (lucide).

## Paleta

Centralizada em `frontend/src/styles/tokens.css` via custom properties.

| Token | Light | Dark |
|---|---|---|
| `--bg` | #faf9f6 (off-white) | #131210 |
| `--bg-elevated` | #ffffff | #1b1a16 |
| `--bg-sunken` | #f1efe9 | #0e0d0b |
| `--text-primary` | #1b1a17 | #efede6 |
| `--text-secondary` | #55534c | #b5b2a7 |
| `--accent` | #e8480f | #ff6a33 |
| `--success` | #1a7f4e | #4cc38a |
| `--danger` | #c92a2a | #ff6b6b |
| `--warning` | #a16207 | #eab308 |
| `--border` | #e4e1d8 | #2c2a24 |

## Tipografia

- Display: `Instrument Serif` (títulos, itálico expressivo no hero)
- UI: `Inter` (pesos 400–700)
- Dados/código: `JetBrains Mono`

Escala: xs .75rem → 4xl clamp(2.5–4rem). Line-height tight em títulos,
1.6 em corpo.

## Espaçamento e forma

- Escala base 4px: `--space-1` (4px) a `--space-9` (96px)
- Raios contidos: 6 / 10 / 16px + full para pílulas
- Sombras discretas em 3 níveis (sm/md/lg)
- Movimento: `cubic-bezier(0.22,1,0.36,1)`, 120–400ms

## Componentes

| Componente | Arquivo | Notas |
|---|---|---|
| Button | `components/ui/Button.tsx` | variantes primary/secondary/ghost/danger, sizes, loading |
| Field/Input/Select/Textarea | `components/ui/Field.tsx` | label + hint + erro integrados |
| Modal | `components/ui/Modal.tsx` | Esc fecha, focus trap simples, overlay blur |
| Toast | `components/ui/Toast.tsx` | provider + 4 tipos, auto-dismiss 6s |
| ProgressBar | `components/ui/Feedback.tsx` | aria progressbar |
| Spinner/EmptyState/ErrorState | `components/ui/Feedback.tsx` | estados consistentes |
| Badge/FileTypeBadge | `components/ui/Feedback.tsx` | tons semânticos |
| Dropzone | `components/ui/Dropzone.tsx` | drag&drop + clique, estados ativo/disabled |
| FileList | `components/ui/FileList.tsx` | ícone por tipo, tamanho, reorder/remove |
| Tabs | `components/ui/Tabs.tsx` | tabs acessíveis (role=tablist) |
| Tooltip | `components/ui/Tooltip.tsx` | hover/focus |
| ConfirmDialog | `components/ui/ConfirmDialog.tsx` | confirmação destrutiva |
| ToolCard | `components/ToolCard.tsx` | card de ferramenta |
| ToolWorkspace | `features/tools/ToolWorkspace.tsx` | pipeline upload→opções→processar→resultado |

## Dark mode

`useTheme` aplica `data-theme="dark"` no `<html>`, persiste em
`localStorage("pdfmaster-theme")` e respeita `prefers-color-scheme` na
primeira visita. Todos os tokens têm par light/dark.

## Acessibilidade

- HTML semântico (header/nav/main/footer, sections com aria-label)
- Foco visível (`:focus-visible` com outline de acento)
- Contraste AA nos textos principais
- Botões com `aria-label` em ações de ícone
- `role="status"`/`aria-live` em toasts, `role="progressbar"` em progresso
- Navegação por teclado (Esc fecha modal, Tab respeita ordem)

## Responsividade

Breakpoints práticos (mobile-first):
- ≤560px: nav colapsa, grids 1 coluna
- ≤640px: seções mais compactas, badges de tipo ocultos
- ≤860px: hero empilha (visual acima do texto)
- Desktop: grids auto-fill com minmax
