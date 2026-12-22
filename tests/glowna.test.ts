import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { GRUPY, NARZEDZIA, POPULARNE, SEZON, SKROTY, SYTUACJE, TOP_DZIALU } from '../src/data/glowna';

const fm = (dir: string) => readdirSync(`src/content/${dir}`).filter((f) => f.endsWith('.md')).map((f) => {
  const t = readFileSync(`src/content/${dir}/${f}`, 'utf8');
  return { slug: f.replace(/\.md$/, ''), sekcja: /^sekcja: *(\S+)/m.exec(t)?.[1], draft: /^draft: *true/m.test(t) };
});
const adresy = new Set<string>(['/terminarz/', '/wzory/', '/poradniki/', '/wskazniki/']);
fm('kalkulatory').filter((k) => !k.draft).forEach((k) => adresy.add(`/${k.sekcja}/${k.slug}/`));
fm('poradniki').filter((k) => !k.draft).forEach((k) => adresy.add(`/poradniki/${k.slug}/`));
fm('wzory').forEach((k) => adresy.add(`/wzory/${k.slug}/`));
fm('terminarz').filter((k) => !k.draft).forEach((k) => adresy.add(`/terminarz/${k.slug}/`));

describe('linki strony głównej', () => {
  const wszystkie = [
    ...POPULARNE.map((p) => `/${p}/`), ...NARZEDZIA.map((n) => n.h), ...SKROTY.map(([, h]) => h),
    ...Object.entries(TOP_DZIALU).flatMap(([s, l]) => l.map((k) => `/${s}/${k}/`)),
    ...SYTUACJE.flatMap((s) => s.linki.map((l) => l.h)), ...Object.values(SEZON).flatMap((s) => s.linki.map((l) => l.h)),
  ];
  it.each(wszystkie)('%s istnieje', (h) => expect(adresy.has(h)).toBe(true));
  it('każdy miesiąc ma zestaw', () => expect(Object.keys(SEZON).length).toBe(12));
});

describe('grupy na stronach działów', () => {
  it('każdy kalkulator jest w dokładnie jednej grupie swojego działu', () => {
    const kalk = fm('kalkulatory').filter((k) => !k.draft);
    for (const k of kalk) {
      const ile = (GRUPY[k.sekcja!] ?? []).filter((g) => g.slugi.includes(k.slug)).length;
      expect(ile, `${k.sekcja}/${k.slug}`).toBe(1);
    }
    const wszystkie = Object.entries(GRUPY).flatMap(([s, g]) => g.flatMap((x) => x.slugi.map((sl) => `/${s}/${sl}/`)));
    wszystkie.forEach((h) => expect(adresy.has(h), h).toBe(true));
  });
});
