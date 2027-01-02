import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { MENU, STAWKI } from '../src/data/menu';
import { GRUPY_WZOROW } from '../src/data/wzory-grupy';

const fm = (dir: string) => readdirSync(`src/content/${dir}`).filter((f) => f.endsWith('.md')).map((f) => {
  const t = readFileSync(`src/content/${dir}/${f}`, 'utf8');
  return { slug: f.replace(/\.md$/, ''), sekcja: /^sekcja: *(\S+)/m.exec(t)?.[1], draft: /^draft: *true/m.test(t) };
}).filter((x) => !x.draft);
const adresy = new Set<string>(['/wskazniki/', '/terminarz/', ...fm('kalkulatory').map((k) => `/${k.sekcja}/${k.slug}/`), ...fm('poradniki').map((k) => `/poradniki/${k.slug}/`), ...fm('terminarz').map((k) => `/terminarz/${k.slug}/`)]);

describe('menu', () => {
  const linki = [...Object.values(MENU).flat().flatMap((k) => [...k.policz, ...k.czytaj]).map(([, h]) => h), ...STAWKI.map((s) => s.h)];
  it.each(linki)('%s istnieje', (h) => expect(adresy.has(h)).toBe(true));
  it('żaden adres się nie powtarza', () => expect(new Set(linki).size).toBe(linki.length));
  it('„Policz” prowadzi do kalkulatorów, „Przeczytaj” do poradników', () => {
    for (const k of Object.values(MENU).flat()) {
      k.policz.forEach(([, h]) => expect(h).not.toMatch(/^\/poradniki\//));
      k.czytaj.forEach(([, h]) => expect(h).toMatch(/^\/poradniki\//));
    }
  });
});

describe('grupy wzorów', () => {
  it('każde pismo jest w dokładnie jednej grupie', () => {
    const w = GRUPY_WZOROW.flatMap((g) => g.pisma);
    expect([...w].sort()).toEqual(fm('wzory').map((x) => x.slug).sort());
  });
});
