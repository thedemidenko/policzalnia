import { describe, it, expect } from 'vitest';
import { podatekNieruchomosci } from '../src/lib/podatek-nieruchomosci';

describe('podatek od nieruchomości 2027', () => {
  it('mieszkanie 50 m² z udziałem w gruncie 20 m² – jednorazowo', () => {
    const r = podatekNieruchomosci({ mieszkalne: 50, grunt: 20 });
    expect(r.budynki).toBe(64.5);
    expect(r.grunt).toBe(16);
    expect(r.razem).toBe(81);
    expect(r.jednorazowo).toBe(true);
  });
  it('dom 150 m², skosy 20 m², działka 1000 m², garaż 20 m²', () => {
    const r = podatekNieruchomosci({ mieszkalne: 150, niskie: 20, grunt: 1000, inne: 20 });
    expect(r.powierzchnia).toBe(160);
    expect(r.razem).toBe(Math.round(160 * 1.29 + 800 + 20 * 12.33));
    expect(r.jednorazowo).toBe(false);
  });
  it('stawki gminy niższe od maksymalnych', () => {
    expect(podatekNieruchomosci({ mieszkalne: 100, grunt: 0, stawki: { mieszkalne: 1 } }).razem).toBe(100);
  });
});

describe('część firmowa', () => {
  it('dom 120 m² + gabinet 20 m² na firmę, działka 800 m² – 1525 zł', () => {
    expect(podatekNieruchomosci({ mieszkalne: 120, budynekFirma: 20, grunt: 800 }).razem).toBe(1525);
  });
});
