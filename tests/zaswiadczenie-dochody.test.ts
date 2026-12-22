import { describe, expect, it } from 'vitest';
import { terminZaswiadczenia, zaswiadczenie } from '../src/lib/zaswiadczenie-dochody';

const baza = { rok: 2025, kto: 'sam' as const, data: '2026-12-22' };

describe('zaświadczenie o dochodach z urzędu skarbowego', () => {
  it('opłata: bank i zagranica 17 zł, stypendium, świadczenia, KRUS i alimenty bez opłaty', () => {
    expect(zaswiadczenie({ ...baza, cel: 'bank' }).razem).toBe(17);
    expect(zaswiadczenie({ ...baza, cel: 'zagranica' }).razem).toBe(17);
    for (const cel of ['stypendium', 'swiadczenia', 'krus', 'alimenty'] as const) expect(zaswiadczenie({ ...baza, cel }).razem).toBe(0);
  });

  it('pełnomocnictwo: rodzina 0 zł, obca osoba 17 zł, w sprawie zwolnionej 0 zł', () => {
    expect(zaswiadczenie({ ...baza, cel: 'bank', kto: 'rodzina' }).razem).toBe(17);
    expect(zaswiadczenie({ ...baza, cel: 'bank', kto: 'obcy' }).razem).toBe(34);
    expect(zaswiadczenie({ ...baza, cel: 'stypendium', kto: 'obcy' }).razem).toBe(0);
  });

  it('7 dni bez dnia złożenia', () => {
    expect(terminZaswiadczenia('2027-03-02')).toBe('2027-03-09');
    expect(terminZaswiadczenia('2026-12-22')).toBe('2026-12-29');
  });

  it('termin w sobotę lub święto przechodzi na następny dzień roboczy', () => {
    expect(terminZaswiadczenia('2027-03-06')).toBe('2027-03-15'); // sobota 13.03 → poniedziałek
    expect(terminZaswiadczenia('2026-12-18')).toBe('2026-12-28'); // 25.12 piątek, weekend → 28.12
    expect(terminZaswiadczenia('2026-12-30')).toBe('2027-01-07'); // Trzech Króli
  });

  it('za 2026 r. dopiero od 15 lutego 2027 r.', () => {
    const r = zaswiadczenie({ ...baza, cel: 'bank', rok: 2026 });
    expect(r.zaWczesnie).toBe(true);
    expect(r.odKiedy).toBe('2027-02-15');
    expect(r.termin).toBe('2027-02-22');
    expect(zaswiadczenie({ ...baza, cel: 'bank', rok: 2026, data: '2027-03-01' }).zaWczesnie).toBe(false);
  });
});
