import { describe, expect, it } from 'vitest';
import { emeryturaPomostowa } from '../src/lib/emerytura-pomostowa';
import { doplataNaPodatek, podatekOdWygranej } from '../src/lib/podatek-od-wygranej';
import { dataPrzedawnienia, przedawnienie } from '../src/lib/przedawnienie';
import { oplataEgzekucyjna, oplataUmorzenie } from '../src/lib/koszty-komornicze';
import { dalszeTrwanie } from '../src/lib/emerytura';

describe('emerytura pomostowa (art. 4, 14)', () => {
  it('kapitał ÷ dalsze trwanie życia dla 60 lat, minimum najniższa emerytura', () => {
    const w = emeryturaPomostowa({ kobieta: false, wiek: 60, rokUrodzenia: 1966, szczegolne: 20, staz: 30, po2008: true, kapitalPoczatkowy: 300000, konto: 600000 });
    expect(w.spelnia).toBe(true);
    expect(w.dzielnik).toBe(dalszeTrwanie(60));
    expect(w.wyliczona).toBe(Math.round((900000 / dalszeTrwanie(60)) * 100) / 100);
    expect(w.lataPobierania).toBe(5);
  });
  it('OFE – składki z konta × 19,52/12,22', () => {
    const w = emeryturaPomostowa({ kobieta: true, wiek: 55, rokUrodzenia: 1971, szczegolne: 20, staz: 25, po2008: true, kapitalPoczatkowy: 0, konto: 122200, ofe: true });
    expect(w.podstawa).toBe(195200);
  });
  it('kobieta 55 lat z 14 latami w szczególnych warunkach – nie spełnia', () => {
    const w = emeryturaPomostowa({ kobieta: true, wiek: 55, rokUrodzenia: 1971, szczegolne: 14, staz: 30, po2008: true, kapitalPoczatkowy: 100000, konto: 300000 });
    expect(w.spelnia).toBe(false);
    expect(w.podwyzszona).toBe(true);
  });
});

it('emerytura pomostowa – kobieta 62 lata: prawo już ustało', () => {
  expect(emeryturaPomostowa({ kobieta: true, wiek: 62, rokUrodzenia: 1964, szczegolne: 20, staz: 30, po2008: true, kapitalPoczatkowy: 0, konto: 500000 }).spelnia).toBe(false);
});

describe('podatek od wygranej', () => {
  it('Lotto do 2280 zł zwolnione, powyżej 10% od całości', () => {
    expect(podatekOdWygranej(2280, 'lotto').podatek).toBe(0);
    expect(podatekOdWygranej(2281, 'lotto').podatek).toBe(228);
    expect(podatekOdWygranej(1000000, 'lotto').naReke).toBe(900000);
  });
  it('kasyno u legalnego operatora – bez podatku; konkurs do 2000 zł', () => {
    expect(podatekOdWygranej(50000, 'kasyno').podatek).toBe(0);
    expect(podatekOdWygranej(2000, 'konkurs').podatek).toBe(0);
    expect(podatekOdWygranej(2500, 'konkurs').podatek).toBe(250);
  });
  it('nagroda rzeczowa 9000 zł – dopłata 1000 zł pokrywa 10% od 10 000 zł', () => expect(doplataNaPodatek(9000)).toBe(1000));
});

describe('przedawnienie', () => {
  it('6 lat do końca roku: wymagalne 15.03.2021 → 31.12.2027', () => expect(dataPrzedawnienia('ogolne', '2021-03-15')).toBe('2027-12-31'));
  it('3 lata firma: 10.05.2024 → 31.12.2027; 2 lata sprzedaż → 31.12.2026', () => {
    expect(dataPrzedawnienia('firma', '2024-05-10')).toBe('2027-12-31');
    expect(dataPrzedawnienia('sprzedaz', '2024-05-10')).toBe('2026-12-31');
  });
  it('długi sprzed 9.07.2018 – przepisy przejściowe', () => {
    expect(dataPrzedawnienia('ogolne', '2016-03-01')).toBe('2024-12-31');
    expect(dataPrzedawnienia('wyrok', '2010-05-10')).toBe('2020-05-10');
    expect(dataPrzedawnienia('firma', '2014-01-10')).toBe('2017-01-10');
    expect(dataPrzedawnienia('firma', '2016-01-10')).toBe('2019-12-31');
  });
  it('praca – 3 lata od wymagalności, bez końca roku', () => expect(dataPrzedawnienia('praca', '2024-05-10')).toBe('2027-05-10'));
  it('podatek – 5 lat od końca roku płatności', () => expect(dataPrzedawnienia('podatek', '2021-04-30')).toBe('2026-12-31'));
  it('przerwanie (uznanie długu) – biegnie na nowo', () => {
    const w = przedawnienie('firma', '2020-01-10', '2026-12-02', '2023-06-01');
    expect(w.data).toBe('2026-12-31');
    expect(w.przedawnione).toBe(false);
  });
});

describe('koszty komornicze', () => {
  it('10% z minimum i maksimum', () => {
    expect(oplataEgzekucyjna(10000, 'pensja').oplata).toBe(1000);
    expect(oplataEgzekucyjna(1000, 'pensja').oplata).toBe(200);
    expect(oplataEgzekucyjna(1000, 'inny').oplata).toBe(300);
    expect(oplataEgzekucyjna(800000, 'inny').oplata).toBe(50000);
  });
  it('zapłata w miesiąc – 3%, minimum 150 zł', () => {
    expect(oplataEgzekucyjna(10000, 'miesiac').oplata).toBe(300);
    expect(oplataEgzekucyjna(2000, 'miesiac').oplata).toBe(150);
  });
  it('umorzenie na wniosek wierzyciela – 5%, przed zawiadomieniem 100 zł', () => {
    expect(oplataUmorzenie(20000, 'rezygnacja')).toMatchObject({ oplata: 1000, placi: 'wierzyciel' });
    expect(oplataUmorzenie(20000, 'przed').oplata).toBe(100);
    expect(oplataUmorzenie(20000, 'poMiesiacu')).toMatchObject({ oplata: 2000, placi: 'dłużnik' });
    expect(oplataUmorzenie(1000, 'wMiesiac').oplata).toBe(200);
  });
});
