import { describe, expect, it } from 'vitest';
import { bruttoDzielo, bruttoEtat, bruttoZlecenie, KWOTY_NETTO, odwroc } from '../src/lib/netto-brutto';
import { obliczRok } from '../src/lib/wynagrodzenie';
import { obliczZlecenie } from '../src/lib/zlecenie';
import { obliczDzielo } from '../src/lib/dzielo';

describe('netto → brutto', () => {
  it('etat: brutto daje co najmniej zadane netto, nadwyżka poniżej 1 zł (dla wszystkich kwot stron)', () => {
    for (const k of KWOTY_NETTO) {
      const b = bruttoEtat(k, { rok: 2026, pit2: 300 });
      const n = (x: number) => obliczRok({ rok: 2026, brutto: x, pit2: 300 }).miesiace[0].netto;
      expect(n(b)).toBeGreaterThanOrEqual(k);
      expect(n(b) - k).toBeLessThan(1);
    }
  });
  it('zlecenie i dzieło', () => {
    const z = bruttoZlecenie(5000, { rok: 2026, sytuacja: 'brak', chorobowe: true, pit2: 300 });
    expect(obliczZlecenie({ rok: 2026, brutto: z, sytuacja: 'brak', chorobowe: true, pit2: 300 }).netto).toBeGreaterThanOrEqual(5000);
    expect(obliczZlecenie({ rok: 2026, brutto: z - 1, sytuacja: 'brak', chorobowe: true, pit2: 300 }).netto).toBeLessThan(5000);
    const d = bruttoDzielo(5000, { pit2: 300 });
    expect(obliczDzielo({ brutto: d, pit2: 300 }).netto).toBeGreaterThanOrEqual(5000);
    expect(obliczDzielo({ brutto: d - 1, pit2: 300 }).netto).toBeLessThan(5000);
    expect(bruttoZlecenie(5000, { rok: 2026, sytuacja: 'student' })).toBe(5000);
  });
  it('odwroc – remis daje pełną złotówkę', () => {
    expect(odwroc((b) => Math.floor(b), 100)).toBe(100);
  });
});
