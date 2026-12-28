import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { norm, szukaj } from '../src/lib/szukaj-klient';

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
  it('polskie znaki bez znaczenia', () => expect(szukaj(lista, 'świadczenie wspierające')[0].h).toBe(szukaj(lista, 'swiadczenie wspierajace')[0].h));
});
