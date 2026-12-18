import { describe, expect, test } from 'vitest';
import { dochodChroniony, planSplaty, SYNDYK_MIN, SYNDYK_MAX } from '../src/lib/upadlosc';

const baza = { dochod: 0, osoby: 0, koszty: 0, dlugi: 0, majatek: 0, mieszkanie: 0, czynsz: 0, umyslnie: false };

describe('upadłość konsumencka', () => {
  test('dochód chroniony (art. 63 ust. 1a–1b) i widełki syndyka', () => {
    expect(dochodChroniony(0)).toBe(1515);
    expect(dochodChroniony(2)).toBe(3703.5);
    expect(SYNDYK_MIN).toBe(2307.08);
    expect(SYNDYK_MAX).toBe(18456.6);
  });
  test('brak nadwyżki i majątku – umorzenie bez planu', () => {
    const w = planSplaty({ ...baza, dochod: 1400, dlugi: 80000 });
    expect(w.wariant).toBe('bez-planu');
    expect(w.umorzone).toBe(80000);
  });
  test('typowy plan 36 miesięcy', () => {
    const w = planSplaty({ ...baza, dochod: 4500, koszty: 3500, dlugi: 120000 });
    expect(w.rata).toBe(1000);
    expect(w.miesiace).toBe(36);
    expect(w.splacone).toBe(r(36000 - SYNDYK_MIN));
    expect(w.umorzone).toBe(r(120000 - (36000 - SYNDYK_MIN)));
  });
  test('spłata ≥70% w rok – plan maks. 12 miesięcy', () => {
    const w = planSplaty({ ...baza, dochod: 6000, koszty: 3000, dlugi: 40000, majatek: 5000 });
    expect(w.miesiace).toBeLessThanOrEqual(12);
    expect(w.procent).toBeGreaterThanOrEqual(70);
  });
  test('zadłużenie umyślne – co najmniej 36 miesięcy; mieszkanie – kwota na najem', () => {
    const w = planSplaty({ ...baza, dochod: 5000, koszty: 3000, dlugi: 300000, umyslnie: true, mieszkanie: 400000, czynsz: 2500 });
    expect(w.dlaUpadlegoZMieszkania).toEqual([30000, 60000]);
    expect(w.zLikwidacji).toBe(370000);
    expect(w.miesiace).toBe(36);
    expect(w.procent).toBe(100);
  });
});
function r(x: number) { return Math.round(x * 100) / 100; }
