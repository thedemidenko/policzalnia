import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { IKONY, IKONY_STRON, KARTY } from '../src/data/karty';
import { TEMATY } from '../src/data/tematy';
const K = 'src/content/kalkulatory/';
const slugi = readdirSync(K).map((f) => readFileSync(K + f, 'utf8')).filter((s) => !/^draft: true/m.test(s)).map((s) => s.match(/^slug: *"?([^"\n]+)/m)![1].trim());
describe('karty kalkulatorów', () => {
  it('każdy kalkulator ma ikonę i opis', () => { expect(slugi.filter((s) => !KARTY[s])).toEqual([]); });
  it('nie ma wpisów bez kalkulatora', () => { expect(Object.keys(KARTY).filter((s) => !slugi.includes(s))).toEqual([]); });
  it('opis mieści się na karcie, bez kropki i powtórek', () => {
    const o = Object.values(KARTY).map((k) => k.opis);
    expect(o.filter((x) => x.length > 48 || (x.endsWith('.') && !x.endsWith('r.')))).toEqual([]);
    expect(new Set(o).size).toBe(o.length);
  });
  it('każda ikona istnieje', () => { expect([...Object.values(KARTY).map((k) => k.ikona), ...Object.values(IKONY_STRON)].filter((i) => !IKONY[i])).toEqual([]); });
  it('kalkulatory, wzory i działy mają grafikę do udostępniania', () => {
    const lista = (k: string, p: string) => readdirSync(`src/content/${k}`).map((f) => `${p}-${readFileSync(`src/content/${k}/${f}`, 'utf8').match(/^slug: *"?([^"\n]+)/m)![1].trim()}`);
    const wz = lista('wzory', 'wzor');
    const plik = (s: string) => existsSync(`public/media/og/${s}.png`);
    expect([...slugi, ...wz, ...['praca', 'firma', 'kredyty', 'oszczedzanie'].map((d) => `dzial-${d}`), ...TEMATY.map((x) => `temat-${x.slug}`), ...lista('wskazniki', 'wsk'), ...lista('terminarz', 'ter'), 'wskazniki', 'wzory', 'terminarz', 'poradniki'].filter((s) => !plik(s))).toEqual([]);
  });
});
