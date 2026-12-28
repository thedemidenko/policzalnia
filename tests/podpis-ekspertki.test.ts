import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { strona } from '../src/lib/schema';

const pliki = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? pliki(`${d}/${e.name}`) : [`${d}/${e.name}`]));

describe('podpis ekspertki tylko po potwierdzonej kontroli', () => {
  const akt = new Date('2026-12-28');
  it('bez daty kontroli nie ma reviewedBy ani lastReviewed', () => {
    const s = strona('/praca/x/', akt);
    expect(s).not.toHaveProperty('reviewedBy');
    expect(s).not.toHaveProperty('lastReviewed');
    expect(s.dateModified).toBe('2026-12-28');
  });
  it('z datą kontroli podaje ekspertkę i datę kontroli, a nie aktualizacji', () => {
    const s = strona('/praca/x/', akt, { recenzent: { name: 'X' }, data: new Date('2027-01-05') });
    expect(s).toMatchObject({ reviewedBy: { name: 'X' }, lastReviewed: '2027-01-05', dateModified: '2026-12-28' });
  });
  it('szablony nie podstawiają daty aktualizacji jako daty kontroli', () => {
    for (const p of pliki('src').filter((f) => f.endsWith('.astro'))) {
      for (const m of readFileSync(p, 'utf8').matchAll(/sprawdzono=\{([^}]*)\}/g)) expect(m[1], p).toMatch(/\.sprawdzono$/);
    }
  });
  it('data kontroli nie jest z przyszłości', () => {
    for (const p of pliki('src/content').filter((f) => f.endsWith('.md'))) {
      const m = readFileSync(p, 'utf8').match(/^sprawdzono:\s*['"]?(\d{4}-\d\d-\d\d)/m);
      if (m) expect(+new Date(m[1]), p).toBeLessThanOrEqual(Date.now());
    }
  });
});
