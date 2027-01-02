import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { norm, odleglosc, szukaj, szukajZPoprawka, zapytanie } from '../src/lib/szukaj-klient';

const plik = 'dist/szukaj.json';
const lista = existsSync(plik) ? JSON.parse(readFileSync(plik, 'utf8')).map((w: any) => ({ ...w, nt: norm(w.t), na: norm(w.a), nd: norm(w.d) })) : [];

describe.skipIf(!lista.length)('wyszukiwarka', () => {
  it.each([
    ['l4', '/praca/zwolnienie-lekarskie/'], ['na reke', '/praca/kalkulator-wynagrodzen/'], ['vat', '/firma/kalkulator-vat/'],
    ['urlop', '/praca/kalkulator-urlopu/'], ['b2b', '/firma/kalkulator-b2b/'], ['rata', '/kredyty/kredyt-hipoteczny/'],
    ['ikze', '/oszczedzanie/ikze/'], ['czynny zal', '/wzory/czynny-zal/'], ['komornik', '/firma/koszty-komornicze/'],
  ])('%s → %s w pierwszej trójce', (q, h) => expect(szukaj(lista, q, 3).map((w) => w.h)).toContain(h));
  it.each([
    ['wypadek', '/wzory/zawiadomienie-o-wypadku-w-drodze-do-pracy/'], ['emerytury', '/praca/emerytura/'], ['alimentów', '/praca/kalkulator-alimentow/'],
    ['darowizna', '/firma/podatek-od-spadku-i-darowizny/'], ['kaucja', '/wzory/wezwanie-do-zwrotu-kaucji/'], ['podatków od wygranych', '/oszczedzanie/podatek-od-wygranej/'],
  ])('odmiana: %s → %s', (q, h) => expect(szukaj(lista, q, 6).map((w) => w.h)).toContain(h));
  it.each([
    ['ile na rękę', '/praca/kalkulator-wynagrodzen/'], ['kredyt', '/kredyty/kredyt-hipoteczny/'], ['pensja', '/praca/kalkulator-wynagrodzen/'],
    ['zwrot podatku', '/praca/kalkulator-zwrotu-podatku/'], ['800+', '/poradniki/800-plus/'], ['pit37', '/poradniki/pit-37/'], ['babciowe', '/poradniki/aktywny-rodzic/'], ['emerytura', '/praca/emerytura/'],
  ])('najważniejsze: %s → %s na początku', (q, h) => expect(szukaj(lista, q, 2).map((w) => w.h)).toContain(h));
  it.each([
    ['emeryutra', '/praca/emerytura/'], ['pitt 37', '/poradniki/pit-37/'], ['wypowiedznie umowy', '/wzory/wypowiedzenie-umowy-o-prace/'], ['kredy hipoteczny', '/kredyty/kredyt-hipoteczny/'], ['alimnety', '/praca/kalkulator-alimentow/'],
  ])('literówka: %s → %s', (q, h) => { const r = szukajZPoprawka(lista, q, 6); expect(r.wyniki.map((w) => w.h)).toContain(h); });
  it('bzdura nie daje wyników', () => expect(szukaj(lista, 'qwxzqwxz')).toEqual([]));
  it('polskie znaki bez znaczenia', () => expect(szukaj(lista, 'świadczenie wspierające')[0].h).toBe(szukaj(lista, 'swiadczenie wspierajace')[0].h));
});

describe('zapytanie', () => {
  it('ujednolica zapis', () => { expect(zapytanie('800+')).toBe('800 plus'); expect(zapytanie('PIT-37')).toBe('pit 37'); expect(zapytanie('L 4')).toBe('l4'); });
  it('odległość liczy przestawione litery jako jedną zmianę', () => { expect(odleglosc('emeryutra', 'emerytura', 2)).toBe(1); expect(odleglosc('vat', 'pit', 1)).toBe(2); });
});
