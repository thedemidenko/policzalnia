import { describe, it, expect } from 'vitest';
import { becikowe, dochodZEtatu, maksBrutto, rokDochodu } from '../src/lib/becikowe';

describe('becikowe', () => {
  it('próg 1922 zł na osobę', () => {
    expect(becikowe({ osoby: 3, dochod: 5766, opieka10: true }).zapomoga).toBe(1000);
    expect(becikowe({ osoby: 3, dochod: 5767, opieka10: true }).zapomoga).toBe(0);
  });
  it('brak opieki od 10. tygodnia – nic', () => {
    expect(becikowe({ osoby: 3, dochod: 3000, opieka10: false }).razem).toBe(0);
  });
  it('niski dochód – także dodatek do zasiłku rodzinnego', () => {
    expect(becikowe({ osoby: 4, dochod: 2600, opieka10: true }).razem).toBe(2000);
  });
  it('rok dochodu', () => {
    expect(rokDochodu(2027, 5)).toBe(2025);
    expect(rokDochodu(2027, 11)).toBe(2026);
  });
  it('dochód z etatu: netto pomniejszone o koszty 250 zł', () => {
    // 6000 zł brutto: na rękę 4420,43 zł (kalkulator wynagrodzeń) minus 250 zł kosztów
    expect(dochodZEtatu(6000)).toBeCloseTo(4170.2, 0);
    expect(dochodZEtatu(4666)).toBeCloseTo(3260.76, 1);
  });
  it('dwie płace minimalne z 2025 r.: przy pierwszym dziecku ponad próg, przy drugim w progu', () => {
    const d = 2 * dochodZEtatu(4666);
    expect(becikowe({ osoby: 3, dochod: d, opieka10: true }).zapomoga).toBe(0);
    expect(becikowe({ osoby: 4, dochod: d, opieka10: true }).zapomoga).toBe(1000);
  });
  it('kwoty brutto z tabeli w poradniku', () => {
    const r = (o: number, z: number) => Math.floor(maksBrutto(o, z) / 10) * 10;
    expect([r(3, 1), r(3, 2), r(4, 1), r(4, 2), r(5, 1), r(5, 2)]).toEqual([8340, 4110, 11160, 5520, 14690, 6930]);
  });
});
