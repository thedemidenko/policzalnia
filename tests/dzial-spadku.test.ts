import { describe, expect, it } from 'vitest';
import { dzialSpadku } from '../src/lib/dzial-spadku';

describe('dział spadku', () => {
  const baza = { wartosc: 600000, udzial: 50, pozostali: 1, tryb: 'notariusz' as const, grupaI: true, rok: 2026 };
  it('notariusz, spłata połowy', () => {
    const r = dzialSpadku(baza);
    expect(r.splaty).toBe(300000);
    expect(r.pcc).toBe(6000);
    expect(r.notariusz).toBe(4622.34); // (3170 + 3×96 + 300) × 1,23
    expect(r.ksiega).toBe(200);
    expect(r.razem).toBe(10822.34);
    expect(r.pitWolneOd).toBe(2032);
  });
  it('spłaty dzielone na pozostałych', () => {
    const r = dzialSpadku({ ...baza, udzial: 100 / 3, pozostali: 2 });
    expect(r.splaty).toBe(400000);
    expect(r.splataNaOsobe).toBe(200000);
    expect(r.pcc).toBe(8000);
  });
  it('bez spłat – bez PCC, uwaga o SD', () => {
    const r = dzialSpadku({ ...baza, bezSplat: true });
    expect(r.pcc).toBe(0);
    expect(r.sdUwaga).toMatch(/zwolnienie/);
    expect(dzialSpadku({ ...baza, bezSplat: true, grupaI: false }).sdUwaga).toMatch(/należy się/);
  });
  it('opłaty sądowe', () => {
    expect(dzialSpadku({ ...baza, tryb: 'sadSporny' }).sad).toBe(500);
    expect(dzialSpadku({ ...baza, tryb: 'sadZgodny' }).sad).toBe(300);
    expect(dzialSpadku({ ...baza, tryb: 'sadZgodny', zeZniesieniem: true }).sad).toBe(600);
    expect(dzialSpadku({ ...baza, tryb: 'sadSporny', zeZniesieniem: true }).sad).toBe(1000);
    expect(dzialSpadku({ ...baza, tryb: 'sadSporny' }).notariusz).toBe(0);
  });
});
