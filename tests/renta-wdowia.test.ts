import { describe, expect, it } from 'vitest';
import { LIMIT, obliczRenteWdowia, rentaRodzinna, udzial } from '../src/lib/renta-wdowia';

describe('renta wdowia – art. 95a ustawy o FUS', () => {
  it('udział drugiego świadczenia: 15% w 2026 r., 25% od 2027 r. (art. 13 ustawy z 26.07.2024)', () => {
    expect(udzial(2026)).toBe(0.15);
    expect(udzial(2027)).toBe(0.25);
  });
  it('limit = 3 × najniższa emerytura 1978,49 zł = 5935,47 zł (komunikat ZUS)', () => {
    expect(LIMIT).toBe(5935.47);
  });
  it('przykład z prasy: renta rodzinna 3000 zł → 15% = 450 zł, 25% = 750 zł', () => {
    expect(obliczRenteWdowia({ wlasne: 3500, rodzinna: 3000, rok: 2026 }).wariantWlasne.czesc).toBe(450);
    expect(obliczRenteWdowia({ wlasne: 3500, rodzinna: 3000, rok: 2027 }).wariantWlasne.czesc).toBe(750);
  });
  it('wybiera korzystniejszy wariant: własna 2500 + 25% z 3200 = 3300 < 3200 + 25% z 2500 = 3825', () => {
    const w = obliczRenteWdowia({ wlasne: 2500, rodzinna: 3200, rok: 2027 });
    expect(w.wariantWlasne.suma).toBe(3300);
    expect(w.wariantRodzinna.suma).toBe(3825);
    expect(w.lepszy).toBe('rodzinna');
    expect(w.brutto).toBe(3825);
    expect(w.zysk).toBe(625);
  });
  it('limit pomniejsza wypłatę: 5000 + 25% z 4000 = 6000 → 5935,47 zł', () => {
    const w = obliczRenteWdowia({ wlasne: 5000, rodzinna: 4000, rok: 2027 });
    expect(w.przedLimitem).toBe(6000);
    expect(w.brutto).toBe(5935.47);
    expect(w.pomniejszenie).toBe(64.53);
  });
  it('renta rodzinna = 85% świadczenia zmarłego, nie mniej niż najniższa', () => {
    expect(rentaRodzinna(4000)).toBe(3400);
    expect(rentaRodzinna(2000)).toBe(1978.49);
  });
  it('netto: zdrowotna 9% i zaliczka 12% − 300 zł', () => {
    const w = obliczRenteWdowia({ wlasne: 2500, rodzinna: 3200, rok: 2027 });
    // 3825 − 344,25 − (459 − 300 = 159) = 3321,75
    expect(w.netto).toBe(3321.75);
  });
});
