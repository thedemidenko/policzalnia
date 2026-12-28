import { describe, expect, it } from 'vitest';
import { dniUprawniajace, okno, sprawdzZasilek, type Okres } from '../src/lib/dni-zasilku';
import { obliczZasilek } from '../src/lib/zasilek-bezrobotny';
const o = (typ: Okres['typ'], od: string, d: string): Okres => ({ typ, od, do: d });
const etat = o('etat', '2026-03-01', '2027-01-31'), zlec = o('zlecenie', '2025-10-01', '2025-12-31');
describe('365 dni do zasiłku dla bezrobotnych', () => {
  it('18 miesięcy przed rejestracją', () => {
    expect(okno('2027-02-01')).toEqual({ od: '2025-08-01', do: '2027-01-31' });
    expect(okno('2027-08-31')).toEqual({ od: '2026-02-28', do: '2027-08-30' });
  });
  it('przykład z poradnika: 337 + 92 = 429 dni', () => {
    expect(dniUprawniajace('2027-02-01', [etat])).toBe(337);
    expect(dniUprawniajace('2027-02-01', [zlec])).toBe(92);
    const w = sprawdzZasilek({ rejestracja: '2027-02-01', okresy: [etat, zlec], koniec: 'zwykly' });
    expect(w).toMatchObject({ dni: 429, prawo: true, brakuje: 0, zasilekOd: '2027-02-01' });
    expect(sprawdzZasilek({ rejestracja: '2027-02-01', okresy: [etat], koniec: 'zwykly' })).toMatchObject({ dni: 337, prawo: false, brakuje: 28, zasilekOd: '', najpozniej: '' });
  });
  it('długi etat do 31.01.2027: rejestracja najpóźniej 1.08.2027', () => {
    const w = sprawdzZasilek({ rejestracja: '2027-02-01', okresy: [o('etat', '2020-01-01', '2027-01-31')], koniec: 'zwykly' });
    expect(w.dni).toBe(549); expect(w.najpozniej).toBe('2027-08-01');
  });
  it('dni z dwóch umów liczą się raz, a okresy bez prawa wcale', () => {
    expect(dniUprawniajace('2027-02-01', [etat, o('zlecenie', '2026-06-01', '2026-06-30')])).toBe(337);
    for (const t of ['niski', 'student', 'ulga', 'staz', 'bezplatny'] as const) expect(dniUprawniajace('2027-02-01', [o(t, '2025-08-01', '2027-01-31')])).toBe(0);
    expect(dniUprawniajace('2027-02-01', [o('etat', '2027-01-31', '2026-01-01'), o('etat', '', '')])).toBe(0);
  });
  it('urlop bezpłatny odejmuje się dopiero ponad 30 dni', () => {
    expect(dniUprawniajace('2027-02-01', [etat, o('bezplatny', '2026-06-01', '2026-06-30')])).toBe(337);
    expect(dniUprawniajace('2027-02-01', [etat, o('bezplatny', '2026-06-01', '2026-07-01')])).toBe(306);
  });
  it('sposób zakończenia pracy', () => {
    const okresy = [o('etat', '2020-01-01', '2027-01-31')], z = (koniec: 'wlasne') => sprawdzZasilek({ rejestracja: '2027-02-01', okresy, koniec });
    expect(z('wlasne')).toMatchObject({ prawo: false, zakaz: true, wystarczy: true });
    expect(z('dyscyplinarka' as 'wlasne').prawo).toBe(false);
    expect(z('porozumienie' as 'wlasne').zasilekOd).toBe('2027-05-02');
    expect(z('zawieszenie' as 'wlasne').zasilekOd).toBe('2027-05-02');
  });
  it('kwoty z wykresu w poradniku', () => {
    const s = (dni: 180 | 365, staz20 = false, porozumienie = false) => Math.round(obliczZasilek({ data: '2027-01-15', dni, staz20, pit2: true, porozumienie }).suma.brutto);
    expect([s(180, false, true), s(180), s(365), s(365, true)]).toEqual([5352, 9554, 18193, 21832]);
  });
});
