import { describe, it, expect } from 'vitest';
import { obliczUlge, rozliczEtat } from '../src/lib/ulga-na-dzieci';

const d = (status: 'maloletnie' | 'uczace' | 'niepelnosprawne' = 'maloletnie', od = 1, doM = 12, dochod?: number) => ({ status, od, do: doM, dochod });

describe('ulga na dzieci', () => {
  it('kwoty roczne 1–4 dzieci', () => {
    const u = (n: number) => obliczUlge({ sytuacja: 'malzenstwo', dzieci: Array.from({ length: n }, () => d()), bruttoA: 60000, bruttoB: 40000 }).ulga;
    expect(u(1)).toBe(1112.04);
    expect(u(2)).toBe(2224.08);
    expect(u(3)).toBe(4224.12);
    expect(u(4)).toBe(6924.12);
  });

  it('trzecie dziecko urodzone w lipcu – stawka 166,67 zł od lipca', () => {
    const w = obliczUlge({ sytuacja: 'malzenstwo', dzieci: [d(), d(), d('maloletnie', 7, 12)], bruttoA: 120000, bruttoB: 80000 });
    expect(w.ulga).toBe(r(2224.08 + 6 * 166.67));
    expect(w.dzieci[2].miesiace).toBe(6);
  });

  it('jedno dziecko i dochód ponad 112 000 zł – brak ulgi; z orzeczeniem – jest', () => {
    const bez = obliczUlge({ sytuacja: 'malzenstwo', dzieci: [d()], bruttoA: 110000, bruttoB: 50000 });
    expect(bez.przekroczony).toBe(true);
    expect(bez.ulga).toBe(0);
    const zOrz = obliczUlge({ sytuacja: 'malzenstwo', dzieci: [d('niepelnosprawne')], bruttoA: 110000, bruttoB: 50000 });
    expect(zOrz.ulga).toBe(1112.04);
  });

  it('dwoje dzieci – limit nie obowiązuje', () => {
    expect(obliczUlge({ sytuacja: 'inny', dzieci: [d(), d()], bruttoA: 200000 }).ulga).toBe(2224.08);
  });

  it('dorosłe dziecko z dochodem ponad 23 741,88 zł się nie liczy', () => {
    const w = obliczUlge({ sytuacja: 'samotny', dzieci: [d('uczace', 1, 12, 30000), d()], bruttoA: 60000 });
    expect(w.dzieci[0].uprawnione).toBe(false);
    expect(w.ulga).toBe(1112.04);
  });

  it('niski podatek – zwrot ponad podatek do sumy składek', () => {
    const w = obliczUlge({ sytuacja: 'samotny', dzieci: [d(), d(), d()], bruttoA: 40000 });
    const e = rozliczEtat(40000);
    expect(w.odliczonaA).toBe(e.podatek);
    expect(w.zwrot).toBe(r(4224.12 - e.podatek));
    expect(w.korzysc).toBe(4224.12);
  });

  it('małżonkowie – najpierw od podatku wyżej zarabiającego', () => {
    const w = obliczUlge({ sytuacja: 'malzenstwo', dzieci: [d(), d(), d(), d()], bruttoA: 30000, bruttoB: 90000 });
    expect(w.odliczonaB).toBe(Math.min(6924.12, w.b!.podatek));
    expect(w.odliczonaA + w.odliczonaB + w.zwrot).toBeCloseTo(w.korzysc, 2);
  });
});
const r = (n: number) => Math.round(n * 100) / 100;
