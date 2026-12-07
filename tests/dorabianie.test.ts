import { describe, expect, it } from 'vitest';
import { miesiac, okresDla, OKRESY, progi, rozliczenieRoku } from '../src/lib/dorabianie';

describe('limity dorabiania', () => {
  it('progi zgodne z komunikatami Prezesa ZUS (M.P. 2026 poz. 209, 1157, 1158)', () => {
    expect(OKRESY.map((o) => [o.od, o.p70, o.p130])).toEqual([
      ['2025-12-01', 6140.2, 11403.3],
      ['2026-03-01', 6438.5, 11957.2],
      ['2026-06-01', 6694.1, 12431.8],
      ['2026-09-01', 6463.2, 12003.1],
      ['2026-12-01', 6522, 12112.2],
    ]);
    expect(progi(9317.01)).toEqual({ p70: 6522, p130: 12112.2 });
  });

  it('roczne kwoty graniczne 2026 = 77 589,80 i 144 095,10 zł (M.P. 2026 poz. 1158)', () => {
    const r = rozliczenieRoku(2026, Array(12).fill(0), 'emerytura', 3500);
    expect([r.roczny70, r.roczny130]).toEqual([77589.8, 144095.1]);
    expect(r.status).toBe('ponizej');
  });

  it('miesiąc: pełne, zmniejszone o przekroczenie, limit zmniejszenia, zawieszenie', () => {
    const o = okresDla('2026-12-15');
    expect(miesiac(6522, 'emerytura', 3500, o).status).toBe('pelne');
    expect(miesiac(7000, 'emerytura', 3500, o)).toMatchObject({ status: 'zmniejszone', zmniejszenie: 478, wyplata: 3022 });
    expect(miesiac(9000, 'emerytura', 3500, o).zmniejszenie).toBe(989.41);
    expect(miesiac(9000, 'czesciowa', 2500, o).zmniejszenie).toBe(742.1);
    expect(miesiac(9000, 'rodzinna', 2500, o).zmniejszenie).toBe(841.05);
    expect(miesiac(9000, 'rodzinna', 1250, o, 2).zmniejszenie).toBe(420.53);
    expect(miesiac(12112.2, 'emerytura', 3500, o).status).toBe('zmniejszone');
    expect(miesiac(12112.21, 'emerytura', 3500, o)).toMatchObject({ status: 'zawieszone', wyplata: 0, zmniejszenie: 3500 });
  });

  it('kwota maksymalnego zmniejszenia z 2025 r. do końca lutego 2026', () => {
    expect(miesiac(9000, 'emerytura', 3500, okresDla('2026-02-10')).zmniejszenie).toBe(939.61);
    expect(miesiac(9000, 'emerytura', 3500, okresDla('2026-03-01')).zmniejszenie).toBe(989.41);
  });

  it('rok: przekroczenia w części miesięcy, a suma poniżej rocznego progu', () => {
    const p = [5000, 5000, 5000, 5000, 5000, 5000, 5000, 5000, 5000, 5000, 5000, 9000];
    const r = rozliczenieRoku(2026, p, 'emerytura', 3500);
    expect(r.status).toBe('ponizej');
    expect(r.miesiecznie).toBe(989.41);
    expect(r.przekroczenieRoczne).toBe(0);
  });

  it('rok: między progami i powyżej 130%', () => {
    const r = rozliczenieRoku(2026, Array(12).fill(7000), 'emerytura', 3500);
    expect(r.suma).toBe(84000);
    expect(r.status).toBe('miedzy');
    expect(r.przekroczenieRoczne).toBe(6410.2);
    // miesięcznie: 2×(7000−6140,20) + 3×(7000−6438,50) + 3×(7000−6694,10) + 3×(7000−6463,20) + (7000−6522)
    expect(r.miesiecznie).toBe(Math.round((2 * 859.8 + 3 * 561.5 + 3 * 305.9 + 3 * 536.8 + 478) * 100) / 100);
    expect(rozliczenieRoku(2026, Array(12).fill(13000), 'emerytura', 3500).status).toBe('powyzej');
  });
});

describe('renta socjalna', () => {
  it('te same progi i maksimum jak przy całkowitej niezdolności', () => {
    expect(miesiac(9000, 'socjalna', 1978.49, okresDla('2026-12-01')).zmniejszenie).toBe(989.41);
  });
});
