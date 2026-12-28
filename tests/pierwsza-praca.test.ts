import { describe, expect, it } from 'vitest';
import { naReke, pierwszaPraca, terminWyplaty } from '../src/lib/pierwsza-praca';
import { obliczUrlop } from '../src/lib/urlop';
const p = { brutto: 6000, start: '2027-03-15', umowa: 'etat' as const, do26: true };
describe('pierwsza praca', () => {
  it('start 15 marca: 12 z 22 dni roboczych, wypłata do piątku 9 kwietnia', () => {
    expect(pierwszaPraca(p)).toMatchObject({ dniPrzepracowane: 12, dniMiesiaca: 22, bruttoPierwsza: 3272.73, nettoPierwsza: 2569.88, nettoPelna: 4711.43, termin: '2027-04-09', urlop: 15, l4Od: '2027-04-14' });
  });
  it('start pierwszego dnia roboczego miesiąca daje pełną pensję', () => { expect(pierwszaPraca({ ...p, start: '2027-01-04' }).bruttoPierwsza).toBe(6000); });
  it('PIT-2 po 26. urodzinach to 300 zł, także w niepełnym miesiącu', () => {
    const z = pierwszaPraca({ ...p, do26: false, pit2: true }), bez = pierwszaPraca({ ...p, do26: false });
    expect([z.nettoPierwsza, bez.nettoPierwsza, z.nettoPelna, bez.nettoPelna]).toEqual([2560.88, 2260.88, 4420.43, 4120.43]);
  });
  it('termin: 10. dzień, a w dzień wolny wcześniej; przełom roku', () => {
    expect(terminWyplaty('2027-09-01')).toBe('2027-10-08'); expect(terminWyplaty('2027-06-15')).toBe('2027-07-09'); expect(terminWyplaty('2026-12-29')).toBe('2027-01-08');
  });
  it('absolwent ma płatne L4 od pierwszego dnia, zlecenie nie pokazuje urlopu ani L4', () => {
    expect(pierwszaPraca({ ...p, absolwent: true }).l4Od).toBe('2027-03-15');
    expect(pierwszaPraca({ ...p, umowa: 'student' })).toMatchObject({ urlop: null, l4Od: null, termin: null, nettoPelna: 6000 });
  });
  it('student po 26. urodzinach płaci składki jak każdy', () => {
    expect(naReke(6000, 2027, { umowa: 'student', do26: false, pit2: true })).toBe(naReke(6000, 2027, { umowa: 'zlecenie', do26: false, pit2: true }));
  });
  it('tabele z poradnika: kwoty na rękę', () => {
    const w = (b: number) => [naReke(b, 2027, { umowa: 'etat', do26: true }), naReke(b, 2027, { umowa: 'etat', do26: false, pit2: true }), naReke(b, 2027, { umowa: 'zlecenie', do26: true }), naReke(b, 2027, { umowa: 'student', do26: true })].map(Math.round);
    expect(w(4950)).toEqual([3887, 3704, 3997, 4950]); expect(w(6000)).toEqual([4711, 4420, 4845, 6000]); expect(w(7000)).toEqual([5497, 5102, 5653, 7000]);
    expect(Math.round(naReke(6055.91, 2026, { umowa: 'etat', do26: true }))).toBe(4755);
  });
  it('tabela urlopu według dnia startu', () => {
    const d = (od: string) => obliczUrlop({ rok: 2027, tryb: 'pierwsza', od }).dni;
    expect(['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'].map((m) => d(`2027-${m}-01`))).toEqual([20, 18.33, 16.67, 15, 13.33, 11.67, 10, 8.33, 6.67, 5, 3.33, 1.67]);
    expect(d('2027-12-15')).toBe(0); expect(d('2027-01-04')).toBe(18.33);
  });
});
