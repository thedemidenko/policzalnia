import { describe, expect, it } from 'vitest';
import { obliczNajem, ryczaltNajem } from '../src/lib/najem';

describe('ryczałt od najmu prywatnego – 8,5% do 100 000 zł, 12,5% od nadwyżki', () => {
  it('36 000 zł → 3060 zł; 100 000 zł → 8500 zł; 120 000 zł → 11 000 zł', () => {
    expect(ryczaltNajem(36000)).toBe(3060);
    expect(ryczaltNajem(100000)).toBe(8500);
    expect(ryczaltNajem(120000)).toBe(11000);
  });
  it('czynsz 3000 zł × 12: 255 zł miesięcznie', () => {
    const w = obliczNajem(3000, 12, 'sam');
    expect(w.podatek).toBe(3060);
    expect(w.wplaty.every((x) => x === 255)).toBe(true);
    expect(w.miesiac125).toBe(0);
  });
  it('czynsz 10 000 zł: sam 11 000 zł, 12,5% od listopada; małżonkowie po połowie 10 200 zł', () => {
    const s = obliczNajem(10000, 12, 'sam');
    expect(s.podatek).toBe(11000);
    expect(s.miesiac125).toBe(11);
    expect(s.wplaty[9]).toBe(850); // październik: 100 000 zł narastająco – jeszcze 8,5%
    expect(s.wplaty[10]).toBe(1250); // listopad: 110 000 zł → 9750 − 8500
    expect(s.wplaty[11]).toBe(1250);
    expect(obliczNajem(10000, 12, 'malzonkowie').podatek).toBe(10200);
  });
  it('oświadczenie małżonków (próg 200 000 zł) daje ten sam podatek co rozliczenie po połowie', () => {
    for (const c of [3000, 10000, 20000]) expect(obliczNajem(c, 12, 'jedenMalzonek').podatek).toBe(obliczNajem(c, 12, 'malzonkowie').podatek);
  });
});
