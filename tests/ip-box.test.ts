import { describe, expect, it } from 'vitest';
import { ipBox, nexus } from '../src/lib/ip-box';

describe('IP Box', () => {
  it('nexus = 1, gdy tylko własne prace (a)', () => expect(nexus({ a: 50000 })).toBe(1));
  it('nexus z zakupem od podmiotu powiązanego: (60 + 0) × 1,3 / (60 + 40) = 0,78', () => expect(nexus({ a: 60000, c: 40000 })).toBeCloseTo(0.78, 4));
  it('programista: dochód 200 000 zł, nexus 1 – 10 000 zł zamiast 38 000 zł', () => {
    const w = ipBox({ dochodIp: 200000, koszty: { a: 30000 } });
    expect(w.razem).toBe(10000);
    expect(w.bezIpBox).toBe(38000);
    expect(w.oszczednosc).toBe(28000);
  });
  it('nexus 0,78 – 78% dochodu po 5%, reszta po 19%', () => {
    const w = ipBox({ dochodIp: 100000, koszty: { a: 60000, c: 40000 } });
    expect(w.kwalifikowany).toBe(78000);
    expect(w.podatekIp).toBe(3900);
    expect(w.podatekReszta).toBe(4180);
  });
});
