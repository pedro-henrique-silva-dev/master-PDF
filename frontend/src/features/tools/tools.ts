import {
  Images, FileImage, Merge, Scissors, LayoutGrid, RotateCw,
  Minimize2, Stamp, ScanText, Lock, LockOpen, type LucideIcon,
} from 'lucide-react';

export type ToolCategory = 'Conversão' | 'Organização' | 'Otimização' | 'Segurança';

export interface ToolDefinition {
  slug: string;
  title: string;
  description: string;
  category: ToolCategory;
  icon: LucideIcon;
  endpoint: string;
  accept: string;
  multiple?: boolean;
  maxFiles?: number;
  /** Retorna JSON em vez de arquivo (ex.: OCR) */
  jsonResponse?: boolean;
  /** Dica exibida na interface */
  hint?: string;
}

export const CATEGORIES: ToolCategory[] = ['Conversão', 'Organização', 'Otimização', 'Segurança'];

export const TOOLS: ToolDefinition[] = [
  {
    slug: 'images-to-pdf',
    title: 'Imagem para PDF',
    description: 'Converta imagens JPG, PNG e WebP em um único documento PDF.',
    category: 'Conversão',
    icon: Images,
    endpoint: '/pdf/images-to-pdf',
    accept: 'image/png,image/jpeg,image/webp',
    multiple: true,
    maxFiles: 20,
  },
  {
    slug: 'pdf-to-images',
    title: 'PDF para imagem',
    description: 'Transforme páginas de um PDF em imagens PNG, JPEG ou WebP.',
    category: 'Conversão',
    icon: FileImage,
    endpoint: '/pdf/pdf-to-images',
    accept: 'application/pdf,.pdf',
  },
  {
    slug: 'ocr',
    title: 'OCR — Extrair texto',
    description: 'Extraia texto de PDFs e imagens digitalizados (português e inglês).',
    category: 'Conversão',
    icon: ScanText,
    endpoint: '/pdf/ocr',
    accept: 'application/pdf,.pdf,image/png,image/jpeg,image/webp',
    jsonResponse: true,
    hint: 'A qualidade do OCR depende da resolução e da legibilidade do documento.',
  },
  {
    slug: 'merge',
    title: 'Juntar PDFs',
    description: 'Combine vários documentos PDF em um único arquivo, na ordem desejada.',
    category: 'Organização',
    icon: Merge,
    endpoint: '/pdf/merge',
    accept: 'application/pdf,.pdf',
    multiple: true,
    maxFiles: 20,
  },
  {
    slug: 'split',
    title: 'Dividir PDF',
    description: 'Separe um PDF em intervalos, blocos de páginas ou páginas individuais.',
    category: 'Organização',
    icon: Scissors,
    endpoint: '/pdf/split',
    accept: 'application/pdf,.pdf',
  },
  {
    slug: 'organize',
    title: 'Organizar PDF',
    description: 'Visualize, reordene, remova e gire páginas de um documento.',
    category: 'Organização',
    icon: LayoutGrid,
    endpoint: '/pdf/organize',
    accept: 'application/pdf,.pdf',
  },
  {
    slug: 'rotate',
    title: 'Girar PDF',
    description: 'Rotacione todas as páginas ou páginas específicas em 90°, 180° ou 270°.',
    category: 'Organização',
    icon: RotateCw,
    endpoint: '/pdf/rotate',
    accept: 'application/pdf,.pdf',
  },
  {
    slug: 'compress',
    title: 'Comprimir PDF',
    description: 'Reduza o tamanho do arquivo sem alterar o conteúdo das páginas.',
    category: 'Otimização',
    icon: Minimize2,
    endpoint: '/pdf/compress',
    accept: 'application/pdf,.pdf',
    hint: 'Se o PDF já estiver otimizado, o tamanho pode não diminuir — o arquivo original é mantido.',
  },
  {
    slug: 'watermark',
    title: 'Marca-d\'água',
    description: 'Adicione textos personalizados como marca d\'água em todas as páginas.',
    category: 'Otimização',
    icon: Stamp,
    endpoint: '/pdf/watermark',
    accept: 'application/pdf,.pdf',
  },
  {
    slug: 'protect',
    title: 'Proteger PDF',
    description: 'Adicione senha ao documento com criptografia AES-256.',
    category: 'Segurança',
    icon: Lock,
    endpoint: '/pdf/protect',
    accept: 'application/pdf,.pdf',
  },
  {
    slug: 'unlock',
    title: 'Desbloquear PDF',
    description: 'Remova a senha de um PDF quando você conhece a senha.',
    category: 'Segurança',
    icon: LockOpen,
    endpoint: '/pdf/unlock',
    accept: 'application/pdf,.pdf',
  },
];

export function getTool(slug: string): ToolDefinition | undefined {
  return TOOLS.find((t) => t.slug === slug);
}
