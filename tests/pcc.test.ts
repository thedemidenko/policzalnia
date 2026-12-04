import { describe, expect, it } from 'vitest';
import { obliczPcc } from '../src/lib/pcc';

describe('sprzedaż', () => {
  it('mieszkanie 600 000 zł – 2% = 12 000 zł, pobiera notariusz', () => {
    const w = obliczPcc({ czynnosc: 'sprzedaz', przedmiot: 'nieruchomosc', wartosc: 600000 });
    expect(w.podatek).toBe(12000);
    expect(w.deklaracja).toBe(false);
  });
  it('pierwsze mieszkanie – 0 zł', () => expect(obliczPcc({ czynnosc: 'sprzedaz', przedmiot: 'nieruchomosc', wartosc: 600000, pierwsze: true }).podatek).toBe(0));
  it('samochód 23 456,70 zł – podstawa 23 457, podatek 469 zł (zaokrąglenia art. 63 OP), PCC-3 w 14 dni', () => {
    const w = obliczPcc({ czynnosc: 'sprzedaz', przedmiot: 'ruchomosc', wartosc: 23456.7, data: '2027-03-01' });
    expect(w.podstawa).toBe(23457);
    expect(w.podatek).toBe(469);
    expect(w.deklaracja).toBe(true);
    expect(w.termin).toBe('2027-03-15');
  });
  it('rzecz do 3000 zł, od firmy z VAT, auto kupione za granicą – 0 zł', () => {
    expect(obliczPcc({ czynnosc: 'sprzedaz', przedmiot: 'ruchomosc', wartosc: 3000 }).podatek).toBe(0);
    expect(obliczPcc({ czynnosc: 'sprzedaz', przedmiot: 'ruchomosc', wartosc: 3001 }).podatek).toBe(60);
    expect(obliczPcc({ czynnosc: 'sprzedaz', przedmiot: 'ruchomosc', wartosc: 2000, data: '2026-10-01' }).podatek).toBe(40);
    expect(obliczPcc({ czynnosc: 'sprzedaz', przedmiot: 'ruchomosc', wartosc: 50000, zVat: true }).podatek).toBe(0);
    expect(obliczPcc({ czynnosc: 'sprzedaz', przedmiot: 'ruchomosc', wartosc: 50000, zagranica: true }).podatek).toBe(0);
  });
  it('prawo majątkowe (np. udziały) – 1%', () => expect(obliczPcc({ czynnosc: 'sprzedaz', przedmiot: 'prawo', wartosc: 100000 }).podatek).toBe(1000));
});

describe('pożyczka', () => {
  it('od obcej osoby 10 000 zł – 0,5% = 50 zł; do 1000 zł zwolniona', () => {
    expect(obliczPcc({ czynnosc: 'pozyczka', wartosc: 10000, relacja: 'inni' }).podatek).toBe(50);
    expect(obliczPcc({ czynnosc: 'pozyczka', wartosc: 1000, relacja: 'inni' }).podatek).toBe(0);
  });
  it('od rodziców 30 000 zł – zwolniona bez zgłoszenia (limit 36 120 zł)', () => {
    const w = obliczPcc({ czynnosc: 'pozyczka', wartosc: 30000, relacja: 'najblizsza' });
    expect(w.podatek).toBe(0);
    expect(w.deklaracja).toBe(false);
  });
  it('od rodziców 100 000 zł – zwolniona przy zgłoszeniu (PCC-3), bez zgłoszenia 0,5% od nadwyżki 63 880 zł = 319 zł', () => {
    const z = obliczPcc({ czynnosc: 'pozyczka', wartosc: 100000, relacja: 'najblizsza', zgloszenie: true });
    expect(z.podatek).toBe(0);
    expect(z.deklaracja).toBe(true);
    expect(obliczPcc({ czynnosc: 'pozyczka', wartosc: 100000, relacja: 'najblizsza' }).podatek).toBe(319);
  });
  it('od teściów 50 000 zł – podatek od nadwyżki ponad 36 120 zł = 69 zł', () => {
    expect(obliczPcc({ czynnosc: 'pozyczka', wartosc: 50000, relacja: 'grupaI' }).podatek).toBe(69);
  });
});

describe('inne czynności', () => {
  it('zamiana mieszkań 500 000 ↔ 420 000 – 2% od różnicy = 1600 zł; w rodzinie zwolniona', () => {
    expect(obliczPcc({ czynnosc: 'zamiana', wartosc: 500000, wartosc2: 420000, lokale: true }).podatek).toBe(1600);
    expect(obliczPcc({ czynnosc: 'zamiana', wartosc: 500000, wartosc2: 420000, lokale: true, relacja: 'najblizsza' }).podatek).toBe(0);
  });
  it('zniesienie współwłasności: otrzymuję 400 000, udział 250 000 – 2% od 150 000 = 3000 zł', () => {
    expect(obliczPcc({ czynnosc: 'zniesienie', wartosc: 400000, wartosc2: 250000 }).podatek).toBe(3000);
  });
  it('hipoteka: 0,1% od kwoty istniejącej wierzytelności, 19 zł przy nieustalonej', () => {
    expect(obliczPcc({ czynnosc: 'hipoteka', wartosc: 200000 }).podatek).toBe(200);
    expect(obliczPcc({ czynnosc: 'hipoteka', wartosc: 200000, hipotekaNieustalona: true }).podatek).toBe(19);
  });
});
