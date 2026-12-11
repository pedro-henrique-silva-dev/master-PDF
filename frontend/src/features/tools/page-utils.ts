/** Expande especificações de página: "1-3,5,8-9" → [1,2,3,5,8,9] */
export function parsePageSpec(spec: string): number[] {
  const out: number[] = [];
  for (const part of spec.split(',')) {
    const t = part.trim();
    if (!t) continue;
    const range = t.match(/^(\d+)\s*-\s*(\d+)$/);
    if (range) {
      const a = Number(range[1]);
      const b = Number(range[2]);
      for (let i = Math.min(a, b); i <= Math.max(a, b); i++) out.push(i);
    } else {
      const n = Number(t);
      if (Number.isInteger(n) && n > 0) out.push(n);
    }
  }
  return [...new Set(out)].sort((a, b) => a - b);
}

export function formatPageList(pages: number[]): string {
  return JSON.stringify(pages);
}
