import { describe, expect, it } from 'vitest';
import { obliczRenteRodzinna } from '../src/lib/renta-rodzinna';

describe('renta rodzinna – 85/90/95%, najniższa 1978,49 zł', () => {
  it('emerytura zmarłego 3000 zł: 1 osoba 2550 zł, 2 osoby 2700 zł (po 1350), 3 osoby 2850 zł', () => {
    expect(obliczRenteRodzinna(3000, 1).laczna).toBe(2550);
    const d = obliczRenteRodzinna(3000, 2);
    expect(d.laczna).toBe(2700);
    expect(d.naOsobe).toBe(1350);
    expect(obliczRenteRodzinna(3000, 4).laczna).toBe(2850);
  });
  it('podniesienie do najniższej renty i dodatek dla sierot zupełnych', () => {
    expect(obliczRenteRodzinna(2000, 1).laczna).toBe(1978.49);
    expect(obliczRenteRodzinna(3000, 2, 2).dodatki).toBe(1378.34);
  });
});
