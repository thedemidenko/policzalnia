import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { TYTULY_WIDZETOW, pierwszyWidzet } from '../src/lib/widzety-tytuly';

const KAT = 'src/content/poradniki';
const poradniki = readdirSync(KAT).filter((f) => f.endsWith('.md')).map((f) => ({ f, t: readFileSync(`${KAT}/${f}`, 'utf8') }));

describe('tytuły widżetów w skrócie na górze poradnika', () => {
  it('każdy poradnik z widżetem ma gotowy, czysty tytuł', () => {
    const zWidzetem = poradniki.filter((p) => p.t.includes('```widzet'));
    expect(zWidzetem.length).toBeGreaterThan(150);
    for (const p of zWidzetem) {
      const w = pierwszyWidzet(p.t);
      expect(w, p.f).toBeDefined();
      expect(w!.tytul, p.f).not.toMatch(/[<>{}$]/);
      expect(w!.tytul.length, p.f).toBeLessThanOrEqual(70);
    }
  });
  it('szablony w tytułach', () => {
    expect(TYTULY_WIDZETOW['terminy-wyplat']).toBe('Kiedy dostaniesz najbliższy przelew?');
    expect(TYTULY_WIDZETOW['czas-pracy']).toBe('Ile godzin masz do przepracowania?');
  });
  it('poradnik bez widżetu', () => expect(pierwszyWidzet('## Tekst')).toBeUndefined());
});
