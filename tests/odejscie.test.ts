import { describe, expect, it } from 'vitest';
import { porownajOdejscie, zasilekNetto } from '../src/lib/odejscie';
import { obliczRok } from '../src/lib/wynagrodzenie';

describe('wypowiedzenie czy porozumienie', () => {
  const netto = obliczRok({ rok: 2027, brutto: 8000, pit2: 300 }).miesiace[0].netto;
  it('pracodawca wypowiada (3–8 lat, redukcja): 3 pensje + odprawa 2 pensje − 12% PIT + zasiłek bez karencji', () => {
    const w = porownajOdejscie({ rok: 2027, brutto: 8000, staz: 'do8l', redukcja: true, doplata: 0, szukanie: 3 });
    expect(w.pracodawca.pensja).toBeCloseTo(netto * 3, 2);
    expect(w.pracodawca.odprawa).toBe(16000 - 1920);
    expect(w.pracodawca.zasilek).toBe(zasilekNetto(2027, 3, false));
    expect(w.pracownik.zasilek).toBe(0);
    expect(w.pracownik.odprawa).toBe(0);
  });
  it('porozumienie bez redukcji: brak odprawy i 3 miesiące bez zasiłku', () => {
    const w = porownajOdejscie({ rok: 2027, brutto: 8000, staz: 'do8l', redukcja: false, doplata: 5000, szukanie: 3 });
    expect(w.porozumienie.odprawa).toBe(0);
    expect(w.porozumienie.miesiaceBezZasilku).toBe(3);
    expect(w.porozumienie.zasilek).toBe(zasilekNetto(2027, 6, true));
    expect(w.porozumienie.doplata).toBe(5000);
  });
  it('zasiłek od 1.06.2026: 1783,90 zł → na rękę 1623,35 zł (zdrowotna 9%, PIT 12% − 300 zł)', () => {
    expect(zasilekNetto(2027, 1, false)).toBe(1623.35);
    expect(zasilekNetto(2027, 3, true)).toBe(0);
  });
  it('odprawa ograniczona do 15 × płaca minimalna (74 250 zł w 2027 r.)', () => {
    expect(porownajOdejscie({ rok: 2027, brutto: 40000, staz: 'ponad8l', redukcja: true, doplata: 0, szukanie: 0 }).odprawaBrutto).toBe(74250);
  });
});
