import { describe, expect, it } from 'vitest';
import { TERMINY, WYBORY, terminy, wybor } from '../src/lib/terminy';
import { ics } from '../src/lib/terminy-ics';
import { czyRoboczy } from '../src/lib/kalendarz';
const d = (id: string) => TERMINY.find((t) => t.id === id)!.data;
describe('terminarz 2027', () => {
  it('JPK_VAT i ZUS jak w kalendarzach urzędowych', () => {
    expect(TERMINY.filter((t) => t.id.startsWith('jpk-')).map((t) => t.data.slice(5))).toEqual(['01-25', '02-25', '03-25', '04-26', '05-25', '06-25', '07-26', '08-25', '09-27', '10-25', '11-25', '12-27']);
    expect(TERMINY.filter((t) => t.id.startsWith('zus20')).map((t) => t.data.slice(5))).toEqual(['01-20', '02-22', '03-22', '04-20', '05-20', '06-21', '07-20', '08-20', '09-20', '10-20', '11-22', '12-20']);
    expect(d('zus15-05-15')).toBe('2027-05-17'); expect(d('zus15-08-15')).toBe('2027-08-16');
  });
  it('terminy roczne', () => {
    expect(d('pit11u-01-31')).toBe('2027-02-01'); expect(d('pit11p-02-28')).toBe('2027-03-01'); expect(d('pit-04-30')).toBe('2027-04-30');
    expect(d('jpkkr-07-31')).toBe('2027-08-02'); expect(d('forma-02-20')).toBe('2027-02-22'); expect(d('zdrw-05-30')).toBe('2027-05-31');
  });
  it('okresy w nazwach', () => {
    expect(TERMINY.find((t) => t.id === 'pitk-01-20')!.tytul).toContain('IV kwartał 2026');
    expect(TERMINY.find((t) => t.id === 'pitk-04-20')!.tytul).toContain('za I kwartał');
    expect(TERMINY.find((t) => t.id === 'pitk-10-20')!.tytul).toContain('za III kwartał');
    expect(TERMINY.find((t) => t.id === 'pitm-01-20')!.tytul).toContain('grudzień 2026');
  });
  it('przesunięte terminy wypadają w dni robocze, id są unikalne', () => {
    for (const t of terminy(2028)) if (t.czemu) expect(czyRoboczy(t.data)).toBe(true);
    expect(new Set(TERMINY.map((t) => t.id)).size).toBe(TERMINY.length);
  });
  it('wybory tematyczne i plik .ics', () => {
    for (const k of Object.keys(WYBORY)) expect(wybor(k).length).toBeGreaterThan(20);
    const s = ics('Test', wybor('zus'));
    expect(s.match(/BEGIN:VEVENT/g)!.length).toBe(wybor('zus').length);
    for (const l of s.split('\r\n')) expect(new TextEncoder().encode(l).length).toBeLessThanOrEqual(75);
    expect(s).toContain('DTSTART;VALUE=DATE:20270222');
  });
});

import { ics as icsPlik } from '../src/lib/terminy-ics';
describe('plik .ics – escapowanie', () => {
  it('średnik, przecinek i backslash są escapowane (RFC 5545)', () => {
    const t = icsPlik('Test', [{ id: 'x', data: '2027-01-20', tytul: 'A; B, C', opis: 'D\\E' }]);
    expect(t).toContain('SUMMARY:A\\; B\\, C');
    expect(t).toContain('DESCRIPTION:D\\\\E');
  });
});
