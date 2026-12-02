import { describe, expect, it } from 'vitest';
import { kwotaWspierajace, nastepnyProg, procentWspierajace, zaCzescMiesiaca } from '../src/lib/swiadczenie-wspierajace';

describe('świadczenie wspierające (art. 4)', () => {
  it('progi procentowe', () => {
    expect([69, 70, 74, 75, 80, 85, 90, 95, 100].map(procentWspierajace)).toEqual([0, 0.4, 0.4, 0.6, 0.8, 1.2, 1.8, 2.2, 2.2]);
  });
  it('kwoty przy rencie socjalnej 1978,49 zł – w górę do złotego', () => {
    expect([70, 75, 80, 85, 90, 95].map((p) => kwotaWspierajace(p, 1978.49))).toEqual([792, 1188, 1583, 2375, 3562, 4353]);
  });
  it('niepełny miesiąc – 4353 zł za 10 dni z 31 = 1404,20 zł (w górę do 10 gr)', () => {
    expect(zaCzescMiesiaca(4353, 10, 31)).toBe(1404.2);
  });
  it('następny próg', () => {
    expect(nastepnyProg(82, 1978.49)).toEqual({ punkty: 85, kwota: 2375 });
    expect(nastepnyProg(97, 1978.49)).toBeNull();
  });
});
