import { describe, expect, it } from 'vitest';
import { odszkodowanie, terminOdpowiedzi, terminSadu, terminSprostowania, terminWysylki } from '../src/lib/swiadectwo-pracy';
import { PISMA, domyslne } from '../src/lib/pisma';
const S = 'wniosek-o-sprostowanie-swiadectwa-pracy';
const tekst = (d: Record<string, string>) => PISMA[S].tresc({ ...domyslne(PISMA[S]), ...d }).map((a) => a.t).join('\n').replace(/\u00a0/g, ' ');
const uwagi = (d: Record<string, string>) => PISMA[S].uwagi!({ ...domyslne(PISMA[S]), ...d }).join(' ');
describe('świadectwo pracy', () => {
  it('wysyłka do 7 dni od końca umowy', () => expect(terminWysylki('2026-12-31')).toBe('2027-01-07'));
  it('termin w weekend lub święto przechodzi na dzień roboczy', () => { expect(terminWysylki('2027-01-30')).toBe('2027-02-08'); expect(terminSprostowania('2026-12-23')).toBe('2027-01-07'); });
  it('14 dni na sprostowanie, 7 na odpowiedź, 14 na sąd', () => { expect(terminSprostowania('2027-01-04')).toBe('2027-01-18'); expect(terminOdpowiedzi('2027-01-11')).toBe('2027-01-18'); expect(terminSadu('2027-01-18')).toBe('2027-02-01'); });
  it('odszkodowanie za 6 tygodni – tabela z poradnika', () => expect([5000, 7000, 9000, 12000].map((p) => odszkodowanie(p, 6, 2027).kwota)).toEqual([7170.3, 10038.3, 12906.3, 17208.3]));
  it('powyżej 6 tygodni kwota nie rośnie', () => { expect(odszkodowanie(7000, 20, 2027)).toEqual(odszkodowanie(7000, 6, 2027)); expect(odszkodowanie(7000, 2, 2027).kwota).toBe(3346.1); expect(odszkodowanie(7000, 0, 2027).kwota).toBe(0); });
});
describe('wzór wniosku o świadectwo pracy', () => {
  it('sprostowanie: podstawa prawna, błąd i poprawna treść', () => {
    const t = tekst({ cel: 'sprost', koniec: '2026-12-31', otrz: '2027-01-04', jest: 'porozumienie stron', ma: 'wypowiedzenie przez pracodawcę' });
    for (const x of ['art. 97 § 2¹', 'porozumienie stron', 'wypowiedzenie przez pracodawcę', '4 stycznia 2027 r.']) expect(t).toContain(x);
    expect(t).not.toMatch(/r\.\.|undefined/);
  });
  it('wydanie i kopia mają własną podstawę', () => { expect(tekst({ cel: 'wydanie' })).toContain('art. 97 § 1 '); expect(tekst({ cel: 'wydanie' })).toContain('art. 99'); expect(tekst({ cel: 'kopia' })).toContain('art. 94¹²'); expect(tekst({ cel: 'kopia' })).not.toContain('art. 99'); });
  it('uwagi: termin i przekroczenie 14 dni', () => { expect(uwagi({ cel: 'sprost', otrz: '2027-01-04', data: '2027-01-10' })).toContain('18 stycznia 2027'); expect(uwagi({ cel: 'sprost', otrz: '2027-01-04', data: '2027-01-25' })).toContain('minął'); expect(uwagi({ cel: 'wydanie', koniec: '2026-12-31' })).toContain('7 stycznia 2027'); });
});
