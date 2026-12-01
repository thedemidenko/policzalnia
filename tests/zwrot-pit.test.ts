import { describe, expect, it } from 'vitest';
import { obliczZwrot, terminZwrotu } from '../src/lib/zwrot-pit';

const etat = { przychod: 60000, koszty: 3000, spoleczne: 8226, zdrowotna: 4660, zaliczki: 2253 };
describe('kalkulator zwrotu podatku za 2026', () => {
  it('jeden PIT-11: dochód 48 774 zł → podatek 2253 zł; zaliczki 2253 → saldo 0', () => {
    const w = obliczZwrot({ rok: 2026, zrodla: [etat] });
    expect(w.dochod).toBe(48774);
    expect(w.podatek).toBe(2253);
    expect(w.saldo).toBe(0);
  });
  it('internet 760 zł i ulga na jedno dziecko: podatek 2162 − 1112,04 → 1050 zł, zwrot 1203 zł', () => {
    const w = obliczZwrot({ rok: 2026, zrodla: [etat], internet: 900, dzieci: 1, sytuacja: 'malzenstwo', dochodMalzonka: 40000 });
    expect(w.internet).toBe(760);
    expect(w.podatekSkali).toBe(2162);
    expect(w.podatek).toBe(1050);
    expect(w.saldo).toBe(1203);
  });
  it('limit 56 000 zł przy jednym dziecku dla osoby niebędącej w małżeństwie ani samotnym rodzicem', () => {
    expect(obliczZwrot({ rok: 2026, zrodla: [{ ...etat, przychod: 80000 }], dzieci: 1, sytuacja: 'sam' }).ulga).toBe(0);
  });
  it('niewykorzystana ulga wraca do limitu składek (społeczne + zdrowotna)', () => {
    const w = obliczZwrot({ rok: 2026, zrodla: [{ przychod: 36000, koszty: 3000, spoleczne: 4936, zdrowotna: 2795, zaliczki: 0 }], dzieci: 3 });
    expect(w.podatek).toBe(0);
    expect(w.ulgaZwrot).toBe(Math.min(4224.12 - w.ulgaOdliczona, 4936 + 2795));
  });
  it('termin zwrotu: e-PIT przed 15.02 → 1.04; papier 30.04 → 30.07', () => {
    expect(terminZwrotu('2027-02-10', true)).toBe('2027-04-01');
    expect(terminZwrotu('2027-04-30', false)).toBe('2027-07-30');
  });
});
