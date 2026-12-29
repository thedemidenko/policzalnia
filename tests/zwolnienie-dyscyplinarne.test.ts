import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { dyscyplinarka, zaWypowiedzenie } from '../src/lib/zwolnienie-dyscyplinarne';
const md = readFileSync('src/content/poradniki/zwolnienie-dyscyplinarne.md', 'utf8');
const pln = (n: number) => { const z = String(Math.round(n)); return z.length > 4 ? z.replace(/(\d{3})$/, ' $1') : z; };
const d = { staz: 'od3l' as const, brutto: 6000 };
describe('zwolnienie dyscyplinarne', () => {
  it('pozew: 21 dni od otrzymania pisma', () => {
    expect(dyscyplinarka({ ...d, pismo: '2026-12-29' }).pozewDo).toBe('2027-01-19');
    expect(dyscyplinarka({ ...d, pismo: '2027-02-10' }).pozewDo).toBe('2027-03-03');
  });
  it('miesiąc pracodawcy: przykład z poradnika i koniec miesiąca', () => {
    expect(dyscyplinarka({ ...d, wiedza: '2027-03-10', pismo: '2027-04-10' })).toMatchObject({ granica: '2027-04-10', spoznione: false });
    expect(dyscyplinarka({ ...d, wiedza: '2027-03-10', pismo: '2027-04-15' }).spoznione).toBe(true);
    expect(dyscyplinarka({ ...d, wiedza: '2027-01-31', pismo: '2027-02-28' })).toMatchObject({ granica: '2027-02-28', spoznione: false });
    expect(dyscyplinarka({ ...d, pismo: '2027-04-15' })).toMatchObject({ granica: null, spoznione: false });
  });
  it('odszkodowanie: okres wypowiedzenia, a przy umowie terminowej najwyżej czas do jej końca', () => {
    expect(dyscyplinarka({ ...d, pismo: '2027-01-10' }).odszkodowanie).toBe(18000);
    expect(dyscyplinarka({ ...d, pismo: '2027-01-10', koniecUmowy: '2027-02-09' }).odszkodowanie).toBe(6000);
    expect(dyscyplinarka({ ...d, pismo: '2027-01-10', koniecUmowy: '2028-01-10' }).odszkodowanie).toBe(18000);
    expect(dyscyplinarka({ ...d, pismo: '2027-01-10', koniecUmowy: '2027-01-01' }).odszkodowanie).toBe(0);
  });
  it('tabela kwot zgodna z obliczeniami', () => {
    for (const b of [4950, 6000, 8000, 10000]) expect(md).toContain(`| ${pln(b)} zł | ok. ${pln(zaWypowiedzenie(b, 'do6m'))} zł | ${pln(b)} zł | ${pln(b * 3)} zł |`);
  });
});
