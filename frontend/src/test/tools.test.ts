import { describe, it, expect } from 'vitest';
import { parsePageSpec } from '../features/tools/page-utils';
import { TOOLS, getTool } from '../features/tools/tools';

describe('parsePageSpec', () => {
  it('expande intervalos e listas', () => {
    expect(parsePageSpec('1-3,5,8-9')).toEqual([1, 2, 3, 5, 8, 9]);
  });
  it('remove duplicatas e ordena', () => {
    expect(parsePageSpec('3,1,3,2')).toEqual([1, 2, 3]);
  });
  it('ignora entradas inválidas', () => {
    expect(parsePageSpec('abc,0,-2,4')).toEqual([4]);
  });
  it('lida com string vazia', () => {
    expect(parsePageSpec('')).toEqual([]);
  });
});

describe('tools registry', () => {
  it('todos os slugs são únicos', () => {
    const slugs = TOOLS.map((t) => t.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });
  it('getTool encontra ferramenta existente', () => {
    expect(getTool('merge')?.title).toBe('Juntar PDFs');
    expect(getTool('nao-existe')).toBeUndefined();
  });
  it('toda ferramenta tem endpoint e categoria válida', () => {
    for (const t of TOOLS) {
      expect(t.endpoint).toMatch(/^\/pdf\//);
      expect(['Conversão', 'Organização', 'Otimização', 'Segurança']).toContain(t.category);
    }
  });
});
