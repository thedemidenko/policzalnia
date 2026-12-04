import { describe, expect, test } from 'vitest';
import { leasingCzyKredyt } from '../src/lib/leasing-czy-kredyt';
import { stawkaOszczednosci } from '../src/lib/leasing';

const baza = { cenaBrutto: 150000, wplata: 10, okres: 48, wykup: 1, stopaLeasing: 6.89, stopaKredyt: 6.89 };

describe('leasing czy kredyt', () => {
  test('osoba prywatna, to samo oprocentowanie – różnica tylko przez wykup', () => {
    const x = leasingCzyKredyt({ ...baza, kto: 'prywatnie' });
    expect(x.kredyt.rata).toBe(3225.86);
    expect(x.kredyt.wydatek).toBe(169841.28);
    expect(x.leasing.wydatek).toBe(170034.11);
    expect(x.leasing.vat).toBe(0);
    expect(x.leasing.tarcza).toBe(0);
    expect(Math.abs(x.roznica)).toBeLessThan(300);
  });
  test('osoba prywatna, droższy kredyt – leasing tańszy', () => {
    const x = leasingCzyKredyt({ ...baza, kto: 'prywatnie', stopaKredyt: 9.5 });
    expect(x.tanszy).toBe('leasing');
    expect(x.roznica).toBe(-7763.65);
  });
  test('firma na liniowym – leasing szybciej obniża podatek', () => {
    const x = leasingCzyKredyt({ ...baza, kto: 'firma', podatek: 'liniowy' });
    expect(x.kredyt.vat).toBe(14024.39); // 50% VAT od ceny
    expect(x.leasing.tarczaWOkresie).toBeGreaterThan(x.kredyt.tarczaWOkresie);
    expect(x.tanszy).toBe('leasing');
    expect(x.leasing.koszt).toBe(126913.59);
    expect(x.kredyt.koszt).toBe(128290.55);
  });
  test('kredyt w firmie: amortyzacja w limicie 100 000 zł', () => {
    const x = leasingCzyKredyt({ ...baza, kto: 'firma', cenaBrutto: 246000, podatek: 'liniowy' });
    // odpisy 100 000 zł + odsetki, razy PIT 19% i zdrowotna 4,9%
    expect(x.kredyt.tarcza).toBeCloseTo((100000 + x.kredyt.odsetki) * stawkaOszczednosci('liniowy'), 1);
  });
  test('ryczałt – bez tarczy, zostaje VAT', () => {
    const x = leasingCzyKredyt({ ...baza, kto: 'firma', podatek: 'ryczalt' });
    expect(x.leasing.tarcza).toBe(0);
    expect(x.kredyt.tarcza).toBe(0);
    expect(x.kredyt.koszt).toBe(Math.round((x.kredyt.wydatek - x.kredyt.vat) * 100) / 100);
  });
});
