import { describe, expect, it } from 'vitest';
import { oplataPelna, oplataSadowa } from '../src/lib/oplata-sadowa';

describe('opłata od pozwu (art. 13)', () => {
  it('progi stałe', () => expect([500, 501, 1500, 4000, 7500, 10000, 15000, 20000].map((w) => oplataPelna(w))).toEqual([30, 100, 100, 200, 400, 500, 750, 1000]));
  it('5% ponad 20 000 zł, w górę do złotego, najwyżej 100 000 zł', () => {
    expect(oplataPelna(20001)).toBe(1001);
    expect(oplataPelna(123456.78)).toBe(6173);
    expect(oplataPelna(5000000)).toBe(100000);
  });
  it('konsument kontra bank ponad 20 000 zł – 1000 zł (art. 13a)', () => expect(oplataPelna(300000, true)).toBe(1000));
});

describe('ułamki (art. 19)', () => {
  it('EPU i nakazowe 1/4, zarzuty 3/4, sprzeciw 1/2, zażalenie 1/5', () => {
    expect(oplataSadowa(50000, 'epu').oplata).toBe(625);
    expect(oplataSadowa(50000, 'zarzuty').oplata).toBe(1875);
    expect(oplataSadowa(50000, 'sprzeciw').oplata).toBe(1250);
    expect(oplataSadowa(50000, 'zazalenie').oplata).toBe(500);
    expect(oplataSadowa(1000, 'epu').oplata).toBe(30);
    expect(oplataSadowa(50000, 'zarzuty', false, true).oplata).toBe(750); // konsument – max 750 zł // minimum 30 zł (art. 14 ust. 3)
  });
});
