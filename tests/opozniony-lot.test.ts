import { describe, expect, it } from 'vitest';
import { odleglosc, odszkodowanie, ostatniDzien, ostatniDzienWniosku, POLSKIE, wZlotych, ZAGRANICZNE } from '../src/lib/opozniony-lot';

const pl = (k: string) => POLSKIE.find((x) => x.kod === k)!;
const z = (k: string) => ZAGRANICZNE.find((x) => x.kod === k)!;
const kwota = (a: string, b: string, h = 5) => odszkodowanie(odleglosc(pl(a), z(b)), z(b).ue, h);

describe('odszkodowanie za opóźniony lot', () => {
  it('kwoty z art. 7 i próg 3 godzin', () => {
    expect(odszkodowanie(1500, true, 2.9)).toBe(0);
    expect(odszkodowanie(1500, true, 3)).toBe(250);
    expect(odszkodowanie(1501, true, 3)).toBe(400);
    expect(odszkodowanie(3500, false, 3)).toBe(400);
    expect(odszkodowanie(3501, false, 3.5)).toBe(300);
    expect(odszkodowanie(3501, false, 4)).toBe(600);
    expect(odszkodowanie(4094, true, 10)).toBe(400);
  });
  it('tabela tras w poradniku', () => {
    expect(['WAW', 'KRK', 'GDN'].map((a) => kwota(a, 'STN'))).toEqual([250, 250, 250]);
    expect(['WAW', 'KRK', 'GDN'].map((a) => kwota(a, 'FCO'))).toEqual([250, 250, 250]);
    expect(['WAW', 'KRK', 'GDN'].map((a) => kwota(a, 'ATH'))).toEqual([400, 250, 400]);
    expect(['WAW', 'KRK', 'GDN'].map((a) => kwota(a, 'CTA'))).toEqual([400, 250, 400]);
    for (const b of ['BCN', 'AYT', 'HRG', 'TFS']) expect(['WAW', 'KRK', 'GDN'].map((a) => kwota(a, b)), b).toEqual([400, 400, 400]);
    expect(['WAW', 'KRK', 'GDN'].map((a) => kwota(a, 'DXB'))).toEqual([600, 600, 600]);
  });
  it('odległości znanych tras', () => {
    expect(odleglosc(pl('WAW'), z('ATH'))).toBe(1599);
    expect(odleglosc(pl('KRK'), z('ATH'))).toBe(1390);
    expect(odleglosc(pl('WAW'), z('TFS'))).toBe(4094);
  });
  it('kody lotnisk się nie powtarzają', () => {
    const k = [...POLSKIE, ...ZAGRANICZNE].map((x) => x.kod);
    expect(new Set(k).size).toBe(k.length);
  });
  it('złote po kursie NBP i terminy', () => {
    expect([250, 300, 400, 600].map(wZlotych)).toEqual([1110, 1332, 1776, 2664]);
    expect(ostatniDzien('2027-02-15')).toBe('2028-02-15');
    expect(ostatniDzienWniosku('2027-10-22')).toBeNull();
    expect(ostatniDzienWniosku('2027-10-23')).toBe('2028-07-23');
  });
});
