import { describe, expect, it } from 'vitest';
import { dniNaWydanie, waznoscEkuz, zlozDo } from '../src/lib/ekuz';

describe('EKUZ', () => {
  it('pracownik 3 lata, zlecenie 6 miesięcy, bezrobotny 2 miesiące', () => { expect(waznoscEkuz('praca', '2027-01-10')).toBe('2030-01-10'); expect(waznoscEkuz('zlecenie', '2027-01-10')).toBe('2027-07-10'); expect(waznoscEkuz('bezrobotny', '2027-12-31')).toBe('2028-02-29'); });
  it('emeryt 20 lat, wcześniejszy 5 lat', () => { expect(waznoscEkuz('emeryt', '2027-01-10')).toBe('2047-01-10'); expect(waznoscEkuz('emeryt-wczesniej', '2027-01-10')).toBe('2032-01-10'); });
  it('dziecko do 18. urodzin', () => expect(waznoscEkuz('dziecko', '2027-01-10', '2015-05-20')).toBe('2033-05-20'));
  it('latem wydanie trwa dłużej', () => { expect(dniNaWydanie('2027-05-31')).toBe(5); expect(dniNaWydanie('2027-06-01')).toBe(10); expect(dniNaWydanie('2027-10-01')).toBe(5); });
  it('termin złożenia wniosku', () => { expect(zlozDo('2027-02-22')).toBe('2027-02-08'); expect(zlozDo('2027-07-19') < '2027-06-29').toBe(true); });
});
