import { describe, it, expect } from 'vitest';
import { odKiedyKasa, ulgaNaKase, limitProporcjonalny } from '../src/lib/kasa-fiskalna';

describe('kasa fiskalna', () => {
  it('do 20 000 zł – zwolnienie', () => {
    expect(odKiedyKasa(20000).od).toBe(null);
  });
  it('30 000 zł rocznie – przekroczenie w sierpniu, kasa od listopada', () => {
    const r = odKiedyKasa(30000);
    expect(r.miesiacPrzekroczenia).toBe(9);
    expect(r.od).toBe(12);
  });
  it('limit proporcjonalny przy starcie w lipcu', () => {
    expect(limitProporcjonalny(7)).toBe(10000);
  });
  it('przekroczenie w listopadzie – kasa od lutego 2028', () => {
    const r = odKiedyKasa(23000);
    expect(r.miesiacPrzekroczenia).toBe(11);
    expect([r.od, (r as { rok?: number }).rok]).toEqual([2, 2028]);
  });
  it('ulga 90% netto, max 700 zł', () => {
    expect(ulgaNaKase(600)).toBe(540);
    expect(ulgaNaKase(1500)).toBe(700);
  });
});
