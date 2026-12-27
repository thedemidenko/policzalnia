import { describe, expect, it } from 'vitest';
import { koniecNajemca, koniecWlasciciel, naKoniecMiesiaca, odDoreczenia } from '../src/lib/wypowiedzenie-najmu';

describe('wypowiedzenie najmu', () => {
  it('najemca: 3 miesiące na koniec miesiąca (art. 688 KC)', () => {
    expect(koniecNajemca('2027-01-15')).toBe('2027-04-30');
    expect(koniecNajemca('2027-03-31')).toBe('2027-06-30');
    expect(koniecNajemca('2027-04-01')).toBe('2027-07-31');
  });
  it('umowa może skrócić termin', () => expect(koniecNajemca('2027-01-15', 1)).toBe('2027-02-28'));
  it('przełom roku i rok przestępny', () => {
    expect(koniecNajemca('2026-12-28')).toBe('2027-03-31');
    expect(naKoniecMiesiaca('2028-01-10', 1)).toBe('2028-02-29');
  });
  it('właściciel: zaległości – miesiąc na koniec miesiąca', () => expect(koniecWlasciciel('2027-01-15', 'zaleglosc')).toBe('2027-02-28'));
  it('właściciel chce zamieszkać: pół roku z lokalem zamiennym, 3 lata bez', () => {
    expect(koniecWlasciciel('2027-01-15', 'zamieszkam-zamienny')).toBe('2027-07-31');
    expect(koniecWlasciciel('2027-01-15', 'zamieszkam')).toBe('2030-01-31');
  });
  it('najemca nie mieszka ponad rok: 6 miesięcy od doręczenia', () => {
    expect(koniecWlasciciel('2027-01-15', 'nie-mieszka')).toBe('2027-07-15');
    expect(odDoreczenia('2027-08-31', 6)).toBe('2028-02-29');
  });
});
