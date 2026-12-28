import { describe, expect, it } from 'vitest';
import { dobryStart, najstarszyRocznik, wyplataDo } from '../src/lib/dobry-start';
import { poziom } from '../src/lib/inflacja';
const p = { rokUrodzenia: 2015, placowka: 'szkola' as const, wniosek: '2027-07-05' };
describe('dobry start (300 plus)', () => {
  it('uczeń, wniosek w lipcu lub sierpniu – 300 zł do 30 września', () => {
    expect(dobryStart(p)).toMatchObject({ nalezy: true, kwota: 300, wyplata: '2027-09-30' });
    expect(wyplataDo('2027-08-31')).toBe('2027-09-30');
  });
  it('wniosek od września – 2 miesiące, także przez Nowy Rok', () => {
    expect(wyplataDo('2027-09-01')).toBe('2027-11-01');
    expect(wyplataDo('2027-10-31')).toBe('2027-12-31');
    expect(wyplataDo('2027-11-01')).toBe('2028-01-01');
    expect(wyplataDo('2026-11-30')).toBe('2027-01-30');
  });
  it('wiek rocznikowo: 20 lat, z orzeczeniem 24', () => {
    expect(najstarszyRocznik(2027)).toBe(2007); expect(najstarszyRocznik(2027, true)).toBe(2003);
    expect(dobryStart({ ...p, rokUrodzenia: 2007, placowka: 'policealna' }).nalezy).toBe(true);
    expect(dobryStart({ ...p, rokUrodzenia: 2006 }).powod).toBe('wiek');
    expect(dobryStart({ ...p, rokUrodzenia: 2003, orzeczenie: true }).nalezy).toBe(true);
    expect(dobryStart({ ...p, rokUrodzenia: 2002, orzeczenie: true }).powod).toBe('wiek');
  });
  it('zerówka i studia – brak prawa', () => {
    expect(dobryStart({ ...p, placowka: 'zerowka' }).powod).toBe('placowka');
    expect(dobryStart({ ...p, placowka: 'studia', rokUrodzenia: 2008 }).kwota).toBe(0);
  });
  it('opieka naprzemienna – 150 zł; termin naboru', () => {
    expect(dobryStart({ ...p, naprzemienna: true }).kwota).toBe(150);
    expect(dobryStart({ ...p, wniosek: '2027-06-30' }).powod).toBe('za-wczesnie');
    expect(dobryStart({ ...p, wniosek: '2027-11-30' }).nalezy).toBe(true);
    expect(dobryStart({ ...p, wniosek: '2027-12-01' }).powod).toBe('po-terminie');
  });
  it('realna wartość 300 zł z lipca 2018 r. – liczby z tekstu', () => {
    const b = poziom({ rok: 2018, mies: 7 })!;
    const siła = (rok: number) => Math.round((300 * b) / poziom({ rok, mies: 7 })!);
    expect([2018, 2020, 2022, 2024, 2025, 2026].map(siła)).toEqual([300, 283, 234, 202, 196, 191]);
    expect(Math.round((300 * poziom({ rok: 2026, mies: 7 })!) / b)).toBe(472);
  });
});
