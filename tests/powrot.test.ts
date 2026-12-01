import { describe, it, expect } from 'vitest';
import { podatekEtat, planUlgi, sprawdzWarunki } from '../src/lib/powrot';
import { obliczRok } from '../src/lib/wynagrodzenie';

describe('ulga na powrót', () => {
  it('pełny rok zgadza się z kalkulatorem wynagrodzeń (±1%)', () => {
    for (const b of [6000, 8000, 12000, 20000]) {
      const r = podatekEtat(2026, b, 12);
      const bez = obliczRok({ rok: 2026, brutto: b, pit2: 300 }).pit37.podatek;
      const z = obliczRok({ rok: 2026, brutto: b, pit2: 300, zwolnienie: 'powrot' }).pit37.podatek;
      expect(Math.abs(r.oszczednosc - (bez - z))).toBeLessThanOrEqual(Math.max(30, (bez - z) * 0.01));
    }
  });
  it('do limitu podatek zero', () => {
    const r = podatekEtat(2026, 7000, 12);
    expect(r.zwolniony).toBe(84000);
    expect(r.z).toBe(0);
    expect(r.bez).toBeGreaterThan(4000);
  });
  it('start od roku następnego daje więcej przy przeprowadzce w trakcie roku', () => {
    const p = planUlgi(2026, 9, 9000);
    expect(p.od.lata[0].miesiace).toBe(4);
    expect(p.nastepny.lata.map((l) => l.rok)).toEqual([2027, 2028, 2029, 2030]);
    expect(p.nastepny.suma).toBeGreaterThan(p.od.suma);
  });
  it('przeprowadzka w styczniu przy wysokiej pensji – oba warianty równe', () => {
    const p = planUlgi(2026, 1, 12000);
    expect(p.od.suma).toBe(p.nastepny.suma);
  });
  it('warunki', () => {
    expect(sprawdzWarunki({ rokPrzeprowadzki: 2026, latZaGranica: 3, obywatelstwo: 'pl' }).ok).toBe(true);
    expect(sprawdzWarunki({ rokPrzeprowadzki: 2021, latZaGranica: 5, obywatelstwo: 'pl' }).ok).toBe(false);
    expect(sprawdzWarunki({ rokPrzeprowadzki: 2026, latZaGranica: 2, obywatelstwo: 'pl' }).ok).toBe(false);
    expect(sprawdzWarunki({ rokPrzeprowadzki: 2026, latZaGranica: 4, obywatelstwo: 'inne' }).ok).toBe(false);
    expect(sprawdzWarunki({ rokPrzeprowadzki: 2026, latZaGranica: 4, obywatelstwo: 'karta' }).ok).toBe(true);
  });
});
