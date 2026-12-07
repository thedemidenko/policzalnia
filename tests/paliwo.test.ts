import { describe, it, expect } from 'vitest';
import { kosztRoczny, kosztTrasy, parsujTankowania, spalanie, zasieg, zwrotLpg } from '../src/lib/paliwo';

describe('koszt paliwa', () => {
  it('koszt trasy w obie strony i na osobę', () => {
    const w = kosztTrasy({ km: 300, obieStrony: true, spalanie: 7, cena: 5.84, osoby: 3, inne: 0 });
    expect(w.km).toBe(600);
    expect(w.litry).toBe(42);
    expect(w.paliwo).toBe(245.28);
    expect(w.naOsobe).toBe(81.76);
    expect(w.na100).toBe(40.88);
  });
  it('średnie spalanie ważone przebiegiem', () => {
    const s = spalanie([{ km: 500, litry: 35, cena: 6 }, { km: 300, litry: 24 }]);
    expect(s.na100).toBeCloseTo((59 / 800) * 100, 10);
    expect(s.pozycje[1].na100).toBe(8);
    expect(s.kosztNaKm).toBeCloseTo(0.42, 10);
  });
  it('parsowanie linii tankowań', () => {
    const p = parsujTankowania('512 36,4 5,89\n\nabc\n420.5 30');
    expect(p.tankowania).toEqual([{ km: 512, litry: 36.4, cena: 5.89 }, { km: 420.5, litry: 30, cena: undefined }]);
    expect(p.bledy).toEqual([3]);
  });
  it('zasięg, koszt roczny i zwrot LPG', () => {
    expect(zasieg(50, 6.25)).toBe(800);
    const b = { naped: 'benzyna' as const, zuzycie: 7, cena: 5.84 }, l = { naped: 'lpg' as const, zuzycie: 8.5, cena: 3.93 };
    expect(kosztRoczny(b, 15000).rocznie).toBe(6132);
    const z = zwrotLpg(4000, b, l, 15000);
    expect(z.oszczNaKm).toBeCloseTo(0.07475, 8);
    expect(z.km).toBe(53512);
    expect(z.miesiace).toBe(43);
    expect(zwrotLpg(4000, l, b, 15000).km).toBe(Infinity);
  });
});
