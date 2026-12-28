import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { ilePoradnikow, przygotuj, szukajPoradnikow, tokeny } from '../src/lib/szukaj-poradnik';

const plik = 'dist/poradniki/szukaj.json';
const lista = existsSync(plik) ? przygotuj(JSON.parse(readFileSync(plik, 'utf8'))) : [];
const adresy = (q: string, n = 3) => szukajPoradnikow(lista, q).trafienia.slice(0, n).map((x) => x.w.h);

describe('szukanie na liście poradników', () => {
  it('pomija słowa, które nic nie mówią', () => {
    expect(tokeny('Jak długo trwa urlop rodzicielski?')).toEqual(['urlop', 'rodzicielski']);
    expect(tokeny('ile')).toEqual([]);
    expect(tokeny('L4 a 13. emerytura')).toEqual(['l4', '13', 'emerytura']);
  });
  it('odmiana liczebnika', () => expect([1, 3, 5, 12, 22, 25].map(ilePoradnikow)).toEqual(['1 poradnik', '3 poradniki', '5 poradników', '12 poradników', '22 poradniki', '25 poradników']));
  it('pokazuje pytanie z tekstu, gdy tytuł nie zawiera szukanego słowa', () => {
    const l = przygotuj([{ t: 'Mandat', d: 'Terminy', h: '/m/', s: 'praca', g: 'Samochód', m: 5, n: ['Kiedy mandat się przedawnia?', 'Jak rozłożyć na raty?'] }]);
    expect(szukajPoradnikow(l, 'raty mandat').trafienia[0].naglowek).toBe('Jak rozłożyć na raty?');
    expect(szukajPoradnikow(l, 'mandat').trafienia[0].naglowek).toBeUndefined();
  });
});

describe.skipIf(!lista.length)('szukanie w gotowym indeksie', () => {
  it.each([
    ['l4', '/poradniki/l4-w-ciazy/'], ['ile dostanę 800 plus', '/poradniki/800-plus/'], ['mandat', '/poradniki/mandat/'],
    ['zwrot podatku', '/poradniki/zwrot-podatku/'], ['emeryturze', '/poradniki/praca-na-emeryturze/'], ['alimenty na dorosłe dziecko', '/poradniki/alimenty-na-pelnoletnie-dziecko/'],
    ['mops', '/poradniki/zasilek-celowy/'], ['jdg', '/poradniki/dzialalnosc-nierejestrowana/'], ['urlop na zadanie', '/poradniki/urlop-na-zadanie/'],
  ])('%s → %s', (q, h) => expect(adresy(q)).toContain(h));
  it('polskie znaki bez znaczenia', () => expect(adresy('świadczenie wspierające')).toEqual(adresy('swiadczenie wspierajace')));
  it('brak wyników i wyniki przybliżone', () => {
    expect(szukajPoradnikow(lista, 'xyzq').trafienia).toEqual([]);
    expect(szukajPoradnikow(lista, 'zasiłek na bezrobociu').wszystkie).toBe(false);
  });
});
