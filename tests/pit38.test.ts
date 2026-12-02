import { describe, expect, it } from 'vitest';
import { obliczPit38 } from '../src/lib/pit38';

describe('PIT-38', () => {
  it('akcje i ETF: 19% od dochodu, odliczenie max 50% straty z poprzednich lat', () => {
    expect(obliczPit38({ przychod: 60000, koszty: 50000 }).podatek).toBe(1900);
    const w = obliczPit38({ przychod: 60000, koszty: 50000, strataWczesniej: 8000 });
    expect(w.odliczenieStraty).toBe(4000);
    expect(w.podatek).toBe(1140);
    expect(obliczPit38({ przychod: 40000, koszty: 45000 }).strata).toBe(5000);
  });
  it('kryptowaluty osobno; nadwyżka kosztów na kolejny rok, strata z akcji jej nie obniża', () => {
    const w = obliczPit38({ przychod: 0, koszty: 3000, kryptoPrzychod: 10000, kryptoKoszty: 6000, kryptoNadwyzka: 1000 });
    expect(w.kryptoDochod).toBe(3000);
    expect(w.kryptoPodatek).toBe(570);
    expect(w.strata).toBe(3000);
    expect(obliczPit38({ przychod: 0, koszty: 0, kryptoPrzychod: 2000, kryptoKoszty: 5000 }).kryptoNaKolejnyRok).toBe(3000);
  });
  it('dywidendy z USA: pobrane 15% → dopłata 4%; pobrane 30% bez W-8BEN → dopłata 0, nadwyżka 15% do odzyskania w USA', () => {
    expect(obliczPit38({ przychod: 0, koszty: 0, dywidendy: 1000, pobrano: 0.15, stawkaUpo: 0.15 }).dywidendyDoplata).toBe(40);
    const w = obliczPit38({ przychod: 0, koszty: 0, dywidendy: 1000, pobrano: 0.3, stawkaUpo: 0.15 });
    expect(w.dywidendyDoplata).toBe(40);
    expect(w.nadwyzkaZagranica).toBe(150);
  });
});

import { belkaOdsetki } from '../src/lib/pit38';
describe('straty z kilku lat i odsetki', () => {
  it('dwie straty: 10 000 (już odliczono 5000) i 8000 – po 50%: 5000 + 4000', () => {
    const w = obliczPit38({ przychod: 50000, koszty: 20000, straty: [{ kwota: 10000, odliczono: 5000 }, { kwota: 8000 }] });
    expect(w.odliczeniaStrat).toEqual([5000, 4000]);
    expect(w.podstawa).toBe(21000);
    expect(w.podatek).toBe(3990);
  });
  it('jednorazowo do 5 mln zł – cała strata 8000 naraz', () => {
    const w = obliczPit38({ przychod: 50000, koszty: 20000, straty: [{ kwota: 8000 }], jednorazowo: true });
    expect(w.odliczenieStraty).toBe(8000);
  });
  it('odliczenie nie większe niż dochód', () => {
    expect(obliczPit38({ przychod: 3000, koszty: 0, straty: [{ kwota: 100000 }], jednorazowo: true }).odliczenieStraty).toBe(3000);
  });
  it('odsetki 123,45 zł – Belka 23,46 zł (w górę do grosza)', () => {
    expect(belkaOdsetki(123.45)).toEqual({ podatek: 23.46, netto: 99.99 });
  });
});
