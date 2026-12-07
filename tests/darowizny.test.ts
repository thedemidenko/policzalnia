import { describe, it, expect } from 'vitest';
import { darowizny, podatekSkala } from '../src/lib/darowizny';

describe('odliczenie darowizn', () => {
  it('skala – OPP + 2 litry krwi za 2026 r.', () => {
    expect(darowizny({ rok: 2026, forma: 'skala', dochod: 60000, opp: 1000, krewLitry: 2 })).toMatchObject({ limit: 3600, krew: 260, odliczenie: 1260, oszczednosc: 151.2, przepada: 0 });
  });
  it('nadwyżka ponad 6% przepada', () => {
    expect(darowizny({ rok: 2026, forma: 'skala', dochod: 40000, opp: 3000 })).toMatchObject({ limit: 2400, odliczenie: 2400, przepada: 600, oszczednosc: 288 });
  });
  it('od 2027 r. krew podwójnie – 260 zł/l', () => {
    expect(darowizny({ rok: 2027, forma: 'skala', dochod: 80000, krewLitry: 3 }).krew).toBe(780);
  });
  it('liniowy – tylko szkoły zawodowe', () => {
    const w = darowizny({ rok: 2026, forma: 'liniowy', dochod: 200000, opp: 5000, szkoly: 2000 });
    expect(w).toMatchObject({ odliczenie: 2000, oszczednosc: 380 });
    expect(w.uwagi.length).toBe(1);
  });
  it('ryczałt – od przychodu, stawka 12%', () => {
    expect(darowizny({ rok: 2026, forma: 'ryczalt', dochod: 100000, opp: 2000, stawkaRyczaltu: 0.12 })).toMatchObject({ limit: 6000, oszczednosc: 240 });
  });
  it('kościelne charytatywne bez limitu', () => {
    expect(darowizny({ rok: 2026, forma: 'skala', dochod: 50000, koscielne: 10000 })).toMatchObject({ odliczenie: 10000, oszczednosc: 1200 });
  });
  it('zejście pod próg 120 000 zł', () => {
    expect(podatekSkala(125000)).toBe(12400);
    expect(darowizny({ rok: 2026, forma: 'skala', dochod: 125000, opp: 7500 }).oszczednosc).toBe(1900);
  });
  it('dochód w kwocie wolnej – zero', () => {
    expect(darowizny({ rok: 2026, forma: 'skala', dochod: 25000, opp: 500 }).oszczednosc).toBe(0);
  });
});
