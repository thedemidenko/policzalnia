import { describe, it, expect } from 'vitest';
import { obliczTrzynastke } from '../src/lib/trzynastka';

describe('trzynastka', () => {
  it('pełny rok 6000 zł', () => {
    const r = obliczTrzynastke({ pensja: 6000, miesiace: 12 });
    expect(r.brutto).toBe(6120);
    expect(r.spoleczne).toBe(839.05);
    expect(r.netto).toBeCloseTo(6120 - 839.05 - 475.29 - 634, 2);
  });
  it('mniej niż 6 miesięcy – brak, chyba że wyjątek', () => {
    expect(obliczTrzynastke({ pensja: 6000, miesiace: 5 }).powod).toBe('krotko');
    expect(obliczTrzynastke({ pensja: 6000, miesiace: 5, wyjatek: true }).brutto).toBe(2550);
  });
  it('L4 zmniejsza podstawę', () => {
    expect(obliczTrzynastke({ pensja: 6000, miesiace: 12, l4: 2 }).brutto).toBe(5100);
  });
  it('utrata prawa', () => {
    expect(obliczTrzynastke({ pensja: 6000, miesiace: 12, utrata: true }).brutto).toBe(0);
  });
});
