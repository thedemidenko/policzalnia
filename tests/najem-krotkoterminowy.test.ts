import { describe, it, expect } from 'vitest';
import { najemKrotkoterminowy, ryczaltNajem } from '../src/lib/najem-krotkoterminowy';

const baza = { cenaNoc: 250, oblozenie: 0.6, pobyt: 3, prowizja: 0.15, sprzatanie: 120, media: 400, czynszAdm: 700, czynszDlugi: 3000 };

describe('najem krótkoterminowy', () => {
  it('ryczałt 8,5% / 12,5%', () => {
    expect(ryczaltNajem(100000)).toBe(8500);
    expect(ryczaltNajem(120000)).toBe(11000);
    expect(ryczaltNajem(120000, true)).toBe(10200);
  });
  it('typowe mieszkanie – krótki vs długi', () => {
    const w = najemKrotkoterminowy(baza);
    expect(w.noce).toBe(219);
    expect(w.pobyty).toBe(73);
    expect(w.krotki).toMatchObject({ przychod: 54750, prowizja: 8212.5, sprzatanie: 8760, media: 4800, podatek: 4653.75, naCzysto: 19923.75 });
    expect(w.dlugi).toMatchObject({ przychod: 36000, podatek: 3060, naCzysto: 24540 });
    expect(w.roznica).toBe(-4616.25);
  });
  it('próg opłacalności daje co najmniej tyle co długi', () => {
    const w = najemKrotkoterminowy(baza);
    const p = najemKrotkoterminowy({ ...baza, cenaNoc: w.progOplacalnosci });
    expect(p.roznica).toBeGreaterThanOrEqual(0);
    const q = najemKrotkoterminowy({ ...baza, cenaNoc: w.progOplacalnosci - 1 });
    expect(q.roznica).toBeLessThan(0);
  });
  it('VAT powyżej 240 000 zł', () => {
    expect(najemKrotkoterminowy({ ...baza, cenaNoc: 1200, oblozenie: 0.7 }).vat).toBe(true);
    expect(najemKrotkoterminowy(baza).vat).toBe(false);
  });
  it('zerowe obłożenie – brak progu', () => {
    expect(Number.isNaN(najemKrotkoterminowy({ ...baza, oblozenie: 0 }).progOplacalnosci)).toBe(true);
  });
});
