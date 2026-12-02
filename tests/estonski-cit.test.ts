import { describe, expect, it } from 'vitest';
import { estonskiCit, jdg, klasycznyCit } from '../src/lib/estonski-cit';

describe('estoński CIT – model kasowy', () => {
  it('mały podatnik, 110 000 zł do wypłaty: dywidenda 100 000, ryczałt 10 000, PIT 19 000 − 9000 = 10 000', () => {
    const w = estonskiCit({ zysk: 110000, maly: true });
    expect(w.dywidenda).toBe(100000);
    expect(w.podatekSpolki).toBe(10000);
    expect(w.pitDywidendy).toBe(10000);
    expect(w.naReke).toBe(90000);
    expect(w.obciazenie).toBe(18.18);
  });
  it('20%: 120 000 zł → dywidenda 100 000, ryczałt 20 000, PIT 19 000 − 14 000 = 5000', () => {
    const w = estonskiCit({ zysk: 120000, maly: false });
    expect(w.pitDywidendy).toBe(5000);
    expect(w.naReke).toBe(95000);
    expect(w.obciazenie).toBe(20.83);
  });
  it('zysk zatrzymany w spółce nie jest opodatkowany', () => {
    const w = estonskiCit({ zysk: 200000, maly: true, wyplata: 0.5 });
    expect(w.zatrzymane).toBe(100000);
    expect(w.podatekSpolki).toBe(9091);
  });
});

describe('klasyczny CIT i JDG', () => {
  it('mały podatnik 9% + 19%: 100 000 zł → 73 710 zł na rękę', () => {
    expect(klasycznyCit({ zysk: 100000, maly: true }).naReke).toBe(73710);
  });
  it('19% + 19%: 100 000 zł → 65 610 zł', () => {
    expect(klasycznyCit({ zysk: 100000, maly: false }).naReke).toBe(65610);
  });
  it('JDG liniowy przy 300 000 zł – obciążenie między 25% a 35%', () => {
    const j = jdg(300000, 'liniowy');
    expect(j.obciazenie).toBeGreaterThan(25);
    expect(j.obciazenie).toBeLessThan(35);
  });
});
