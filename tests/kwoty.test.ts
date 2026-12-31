import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { KWOTY, KWOTY_GLOWNA, kwotyGlowna } from '../src/data/kwoty';

const k = (id: string) => KWOTY.find((x) => x.id === id)!;
describe('kwoty na stronie głównej i w działach', () => {
  it.each(KWOTY.map((x) => [x.id, x] as const))('%s: link istnieje, teksty krótkie, kwota bez śmieci', (_, x) => {
    const [, dzial, slug] = x.href.split('/');
    expect(existsSync(`src/content/${['poradniki', 'wskazniki'].includes(dzial) ? dzial : 'kalkulatory'}/${slug}.md`), x.href).toBe(true);
    expect(x.nazwa.length).toBeLessThanOrEqual(27);
    expect(x.opis.length).toBeLessThanOrEqual(46);
    expect(x.kwota).toMatch(/^(do )?\d[\d\s,]*(\s?(zł|€|%))$/);
  });
  it('bez powtórzeń', () => { expect(new Set(KWOTY.map((x) => x.id)).size).toBe(KWOTY.length); expect(kwotyGlowna.every(Boolean)).toBe(true); expect(KWOTY_GLOWNA.length % 3).toBe(0); });
  it('zgodne z treścią poradników i kalkulatorów (2027)', () => {
    const t = (id: string) => k(id).kwota.replace(/\s/g, ' ');
    expect(t('placa')).toBe('4950 zł'); expect(k('placa').opis.replace(/\s/g, ' ')).toContain('3703,93 zł');
    expect(t('godzina')).toBe('32,30 zł'); expect(t('zus')).toBe('2052,15 zł'); expect(t('zdrowotna')).toBe('445,50 zł');
    expect(t('ike')).toBe('30 099 zł'); expect(t('ikze')).toBe('12 039,60 zł'); expect(t('limit30')).toBe('300 990 zł');
  });
});
