import { describe, it, expect } from 'vitest';
import { zasilekRodzinny } from '../src/lib/zasilek-rodzinny';

describe('zasiłek rodzinny', () => {
  it('rodzina 4-osobowa w kryterium', () => {
    const r = zasilekRodzinny({ do5: 1, do18: 1, do24: 0, osoby: 4, dochod: 2600 });
    expect(r.limit).toBe(2696);
    expect(r.miesiecznie).toBe(219);
    expect(r.rocznie).toBe(219 * 12 + 100);
  });
  it('wielodzietność od trzeciego dziecka', () => {
    expect(zasilekRodzinny({ do5: 0, do18: 3, do24: 0, osoby: 5, dochod: 3000 }).miesiecznie).toBe(3 * 124 + 95);
  });
  it('złotówka za złotówkę', () => {
    const r = zasilekRodzinny({ do5: 1, do18: 1, do24: 0, osoby: 4, dochod: 2796 });
    expect(r.przekroczenie).toBe(100);
    expect(r.miesiecznie).toBeCloseTo(219 + 100 / 12 - 100, 2);
  });
  it('poniżej 20 zł – nie przysługuje', () => {
    expect(zasilekRodzinny({ do5: 1, do18: 0, do24: 0, osoby: 3, dochod: 2022 + 90 }).miesiecznie).toBe(0);
  });
  it('kryterium z orzeczeniem', () => {
    expect(zasilekRodzinny({ do5: 1, do18: 0, do24: 0, osoby: 3, dochod: 2200, orzeczenie: true }).miesiecznie).toBe(95);
  });
});
