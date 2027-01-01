import { describe, expect, it } from 'vitest';
import { kosztNotarialnej, ostatniDzienPozwu } from '../src/lib/umowa-przedwstepna';

describe('umowa przedwstępna', () => {
  it('kwoty z tabeli w poradniku (2 wypisy po 8 stron, 23% VAT)', () => {
    expect(kosztNotarialnej(400000)).toMatchObject({ taksa: 1185, akt: 1693.71 });
    expect(kosztNotarialnej(600000)).toMatchObject({ taksa: 1585, akt: 2185.71, razem: 2185.71 });
    expect(kosztNotarialnej(800000)).toMatchObject({ taksa: 1985, akt: 2677.71 });
    expect(kosztNotarialnej(1000000)).toMatchObject({ taksa: 2385, akt: 3169.71 });
  });
  it('wpis roszczenia: 300 zł + VAT i 150 zł opłaty sądowej', () => {
    expect(kosztNotarialnej(600000, true)).toMatchObject({ wpis: 519, razem: 2704.71 });
    expect(kosztNotarialnej(400000, true).razem).toBeCloseTo(2212.71, 2);
  });
  it('rok na pozew liczony od terminu umowy końcowej, bez przesuwania na koniec roku', () => {
    expect(ostatniDzienPozwu('2027-04-30')).toBe('2028-04-30');
    // SR w Toruniu, I C 1462/25: termin 15.02.2024 r. → przedawnienie 15.02.2025 r.
    expect(ostatniDzienPozwu('2024-02-15')).toBe('2025-02-15');
    expect(ostatniDzienPozwu('2028-02-29')).toBe('2029-02-28');
  });
});
