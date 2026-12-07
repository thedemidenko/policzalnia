import { describe, it, expect } from 'vitest';
import { ryczalt, zostaloOkazjonalnej, NETTO_Z_BRUTTO } from '../src/lib/praca-zdalna';

describe('praca zdalna – ryczałt', () => {
  it('prąd: 20 dni × 8 h × 90 W × 1,10 zł', () => {
    const w = ryczalt({ dni: 20, mocW: 90, cenaKwh: 1.1 });
    expect(w.kwh).toBe(14.4);
    expect(w.prad).toBe(15.84);
  });
  it('internet w części i inne koszty', () => {
    const w = ryczalt({ dni: 20, mocW: 90, cenaKwh: 1.1, internet: 60, udzialInternetu: 0.5, inne: 20 });
    expect(w.internet).toBe(30);
    expect(w.razem).toBe(65.84);
    expect(w.dzienny).toBe(3.29);
  });
  it('równoważna podwyżka brutto', () => {
    expect(NETTO_Z_BRUTTO).toBeCloseTo(0.6817, 4);
    const w = ryczalt({ dni: 20, mocW: 0, internet: 100, udzialInternetu: 1 });
    expect(w.bruttoRownowazne).toBe(146.69);
    expect(w.kosztPodwyzki).toBe(176.73);
  });
  it('zero dni – zero ryczałtu', () => {
    expect(ryczalt({ dni: 0, internet: 80, udzialInternetu: 0.5 }).dzienny).toBe(0);
  });
  it('okazjonalna – 24 dni w roku', () => {
    expect(zostaloOkazjonalnej(5)).toBe(19);
    expect(zostaloOkazjonalnej(30)).toBe(0);
  });
});
