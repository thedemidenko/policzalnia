import { describe, it, expect } from 'vitest';
import { obliczTakse, CZYNNOSCI } from '../src/lib/taksa-notarialna';

describe('taksa notarialna', () => {
  it('sprzedaż mieszkania 600 000 zł – ½ stawki, wypisy, wniosek KW, VAT, opłata sądowa', () => {
    const w = obliczTakse({ czynnosc: 'sprzedaz-mieszkania', wartosc: 600000, wypisy: 4, stronAktu: 8, wniosekKW: true });
    expect(w.stawkaPelna).toBe(3170);
    expect(w.taksa).toBe(1585);
    expect(w.netto).toBe(1585 + 4 * 96 + 300);
    expect(w.vat).toBe(521.87);
    expect(w.oplataSadowa).toBe(200);
    expect(w.razem).toBe(2269 + 521.87 + 200);
  });
  it('darowizna i dział spadku – pełna stawka', () => {
    expect(obliczTakse({ czynnosc: 'darowizna', wartosc: 400000 }).taksa).toBe(1010 + 0.004 * 340000);
    expect(obliczTakse({ czynnosc: 'dzial-spadku', wartosc: 600000 }).taksa).toBe(3170);
  });
  it('hipoteka pod kredyt – ¼ stawki', () => {
    expect(obliczTakse({ czynnosc: 'hipoteka-kredyt', wartosc: 720000 }).taksa).toBe(r(3650 / 4));
  });
  it('limit powyżej 5 mln i I grupa', () => {
    expect(obliczTakse({ czynnosc: 'darowizna', wartosc: 20000000 }).taksa).toBe(25000);
    expect(obliczTakse({ czynnosc: 'darowizna', wartosc: 20000000, grupaI: true }).taksa).toBe(15000);
  });
  it('stawki stałe od 5.11.2026', () => {
    const t = (id: string, osoby?: number) => obliczTakse({ czynnosc: id, osoby, vat: false }).netto;
    expect(t('testament')).toBe(200);
    expect(t('testament-zapis')).toBe(300);
    expect(t('testament-windykacyjny')).toBe(400);
    expect(t('pelnomocnictwo')).toBe(100);
    expect(t('pelnomocnictwo-ogolne')).toBe(200);
    expect(t('intercyza')).toBe(400);
    expect(t('odrzucenie-spadku', 3)).toBe(300);
    expect(t('poswiadczenie-dziedziczenia')).toBe(400);
    expect(t('podpis')).toBe(60);
  });
  it('poświadczenie podpisu z kwotą – 1/10, maks. 500 zł', () => {
    expect(obliczTakse({ czynnosc: 'podpis-kwota', wartosc: 100000 }).taksa).toBe(117);
    expect(obliczTakse({ czynnosc: 'podpis-kwota', wartosc: 3000000 }).taksa).toBe(500);
  });
  it('odpis 15 stron i czynność poza kancelarią w nocy', () => {
    expect(obliczTakse({ czynnosc: 'odpis', stronDokumentu: 15 }).taksa).toBe(170);
    const w = obliczTakse({ czynnosc: 'testament', godzinyPoza: 2, noc: true, vat: false });
    expect(w.netto).toBe(600);
  });
  it('wniosek KW tylko przy czynnościach z księgą', () => {
    expect(obliczTakse({ czynnosc: 'testament', wniosekKW: true }).oplataSadowa).toBe(0);
    expect(CZYNNOSCI.every((c) => c.id && c.nazwa)).toBe(true);
    expect(new Set(CZYNNOSCI.map((c) => c.id)).size).toBe(CZYNNOSCI.length);
  });
});
function r(n: number) { return Math.round(n * 100) / 100; }
