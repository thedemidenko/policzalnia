import { describe, expect, it } from 'vitest';
import { pracaNaRodzicielskim, sprawdzWniosek, tygodnieDni } from '../src/lib/urlop-rodzicielski';
import { PISMA, domyslne } from '../src/lib/pisma';
const d = { brutto: 7000, procent: 70 as const, tygodnie: 32, etat: 0.5, dalej: false };
describe('urlop rodzicielski z pracą', () => {
  it('pół etatu wydłuża urlop o połowę, a suma zasiłku się nie zmienia', () => {
    const r = pracaNaRodzicielskim(d);
    expect(r.razemDni).toBe(48 * 7); expect(r.zasilek).toBe(r.zasilekBezPracy); expect(r.zasilek).toBe(31570.63); expect(Math.round(r.razem)).toBe(57346);
  });
  it('praca także w dodanej części podwaja urlop', () => {
    const r = pracaNaRodzicielskim({ ...d, dalej: true });
    expect(r.razemDni).toBe(64 * 7); expect(r.zasilek).toBe(31570.63); expect(Math.round(r.razem)).toBe(83121);
  });
  it('41 tygodni na pół etatu nie przekracza limitu 82 (połowa dnia przepada – § 4)', () => expect(pracaNaRodzicielskim({ ...d, tygodnie: 41, dalej: true }).razemDni).toBe(82 * 7 - 1));
  it('10 tygodni daje 5 dodatkowych, a przy dalszej pracy 10', () => {
    expect(pracaNaRodzicielskim({ ...d, tygodnie: 10 }).wydluzenie).toBe(35);
    expect(pracaNaRodzicielskim({ ...d, tygodnie: 10, dalej: true }).wydluzenie).toBe(70);
  });
  it('niepełny dzień się pomija', () => expect(pracaNaRodzicielskim({ ...d, tygodnie: 1, etat: 0.125 }).wydluzenie).toBe(0));
  it('etat ponad połowę jest ograniczany', () => expect(pracaNaRodzicielskim({ ...d, etat: 0.8 }).pensjaMies).toBe(3500));
  it('odmiana tygodni i dni', () => {
    expect([7, 14, 35, 84, 154, 186, 3, 1].map(tygodnieDni)).toEqual(['1 tydzień', '2 tygodnie', '5 tygodni', '12 tygodni', '22 tygodnie', '26 tygodni i 4 dni', '3 dni', '1 dzień']);
  });
  it('kontrola wniosku: 21 dni, koniec, rok 6. urodzin', () => {
    const w = sprawdzWniosek({ data: '2027-02-08', od: '2027-03-01', tygodnie: 9, urodzenie: '2021-05-10' });
    expect(w).toMatchObject({ koniec: '2027-05-02', ostatni: '2027-12-31', wTerminie: true, miesciSie: true, zaDlugo: false });
    expect(sprawdzWniosek({ data: '2027-02-09', od: '2027-03-01', tygodnie: 33, urodzenie: '2021-05-10' })).toMatchObject({ wTerminie: false, zaDlugo: true, najwczesniej: '2027-03-02' });
    expect(sprawdzWniosek({ data: '2027-10-01', od: '2027-11-15', tygodnie: 9, urodzenie: '2021-05-10' }).miesciSie).toBe(false);
  });
  it('wzór wniosku ma elementy z rozporządzenia', () => {
    const p = PISMA['wniosek-o-urlop-rodzicielski'];
    const f = (x: Record<string, string>) => p.tresc({ ...domyslne(p), ...x }).map((a) => a.t).join('\n').replace(/\u00a0r\./g, ' r.');
    const a = f({ kto: 'Jan Nowak', dziecko: 'Zofia Nowak', ur: '2026-05-10', od: '2027-03-01', tyg: '9', data: '2027-02-01' });
    for (const x of ['9 tygodni, od 1 marca 2027 r. do 2 maja 2027 r., na dziecko', 'nie wykorzystano dotychczas', 'nie zamierza korzystać']) expect(a).toContain(x);
    expect(a).not.toContain('182¹e');
    const b = f({ praca: '1', dalej: '1', etat: '1/4', czesci: '2', wyk: 'matka od marca', drugi: 'tak', drugiokres: 'od 1 marca', od: '2027-03-01', tyg: '4' });
    for (const x of ['4 tygodnie', '182¹e', '1/4 etatu', '2 części', 'matka od marca.', 'od 1 marca.']) expect(b).toContain(x);
    for (const t of [a, b, f({})]) expect(t).not.toMatch(/\.\.(?!\.)|undefined|NaN/);
  });
  it('uwagi: koniec urlopu uwzględnia wydłużenie za pracę', () => {
    const p = PISMA['wniosek-o-urlop-rodzicielski'];
    const u = (x: Record<string, string>) => p.uwagi!({ ...domyslne(p), data: '2027-02-01', ur: '2026-05-10', od: '2027-03-01', tyg: '10', ...x }).join('\n');
    expect(u({})).toContain('Ostatni dzień urlopu: 9 maja 2027 r.');
    expect(u({ praca: '1' })).toContain('13 czerwca 2027 r.');
    expect(u({ praca: '1', dalej: '1' })).toContain('18 lipca 2027 r.');
    expect(u({ data: '2027-02-20' })).toContain('mniej niż 21 dni');
  });
});
