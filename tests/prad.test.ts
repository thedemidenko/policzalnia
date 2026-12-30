import { describe, it, expect } from 'vitest';
import { OSD, oplataMocowa, parsujUrzadzenia, pompaCiepla, porownajTaryfy, progOplacalnosci, rachunek, stawkiDomyslne, zOdczytow, zuzycieUrzadzenia } from '../src/lib/prad';

describe('rachunek za prąd', () => {
  it('Tauron G11, 1800 kWh rocznie – wszystkie składniki', () => {
    const r = rachunek({ kwh: 1800, miesiace: 12, stawki: stawkiDomyslne('tauron', 'G11', false, false, 2026) });
    expect(r.energia).toBe(894.6);
    expect(r.akcyza).toBe(9);
    expect(r.abonament).toBe(56.88);
    expect(r.zmienna).toBe(443.52);
    expect(r.zaKwh).toBe(78.3);
    expect(r.stala).toBe(88.56);
    expect(r.mocowa).toBe(206.16);
    expect(r.netto).toBe(1777.02);
    expect(r.vat).toBe(408.71);
    expect(r.brutto).toBe(2185.73);
    expect(r.naMiesiac).toBe(182.14);
    expect(r.krancowy).toBeCloseTo(0.974037, 6);
  });
  it('PGE G11, 2000 kWh – ok. 1,30 zł za kWh ze wszystkimi opłatami', () => {
    const r = rachunek({ kwh: 2000, miesiace: 12, stawki: stawkiDomyslne('pge', 'G11', false, false, 2026) });
    expect(r.netto).toBe(2114.44);
    expect(r.zaKwhBrutto).toBeCloseTo(1.3, 2);
  });
  it('taryfy 2027: PGE G11 1800 kWh policzone składnik po składniku', () => {
    const r = rachunek({ kwh: 1800, miesiace: 12, stawki: stawkiDomyslne('pge', 'G11') });
    const netto = 1800 * (0.4982 + 0.005 + 0.3375 + 0.0358 + 0.0064 + 0.00341) + 12 * (4.59 + 6.21 + 17.18);
    expect(r.netto).toBeCloseTo(netto, 1);
    expect(r.brutto).toBe(2375.28);
  });
  it('taryfy 2027: opłaty stałe wyższe, stawki za kWh w G11 niższe, ceny energii te same', () => {
    for (const o of Object.keys(OSD) as (keyof typeof OSD)[]) {
      const a = OSD[o].siec[2026].G11, b = OSD[o].siec[2027].G11;
      expect(b.stala[0]).toBeGreaterThan(a.stala[0]);
      expect(b.stala[1]).toBeGreaterThan(a.stala[1]);
      expect(b.zmienna[0]).toBeLessThan(a.zmienna[0]);
      expect(stawkiDomyslne(o, 'G12').energia).toEqual(stawkiDomyslne(o, 'G12', false, false, 2026).energia);
    }
    const roznica = (o: keyof typeof OSD, kwh: number) => {
      const [a, b] = ([2026, 2027] as const).map((rok) => rachunek({ kwh, miesiace: 12, stawki: stawkiDomyslne(o, 'G11', false, false, rok) }).brutto);
      return Math.round(b - a);
    };
    // tabela na stronie: 1000 / 1800 / 3500 kWh
    expect((['pge', 'tauron', 'enea', 'energa', 'stoen'] as const).map((o) => [1000, 1800, 3500].map((k) => roznica(o, k) + 0)))
      .toEqual([[2, -6, -21], [13, 5, -12], [20, 17, 11], [5, 1, -8], [4, 0, -8]]);
  });
  it('progi opłaty mocowej i próg z rocznego zużycia przy okresie 2-miesięcznym', () => {
    expect([499, 500, 1200, 1201, 2800, 2801].map(oplataMocowa)).toEqual([4.29, 10.31, 10.31, 17.18, 17.18, 24.05]);
    const r = rachunek({ kwh: 500, miesiace: 2, stawki: stawkiDomyslne('enea', 'G11') });
    expect(r.kwhRok).toBe(3000);
    expect(r.mocowa).toBe(48.1);
  });
  it('G12 z udziałem nocy i próg opłacalności względem G11', () => {
    const r = rachunek({ kwh: 1000, miesiace: 12, noc: 0.4, stawki: stawkiDomyslne('tauron', 'G12', false, false, 2026) });
    expect(r.energia).toBe(r2(600 * 0.543 + 400 * 0.413));
    expect(r.zmienna).toBe(r2(600 * 0.2841 + 400 * 0.0558));
    expect(progOplacalnosci('tauron', 'G12', 1800, false, 2026)).toBeCloseTo(0.0837 / 0.3583, 6);
    const p = porownajTaryfy('tauron', 1800, 0.5);
    expect(p.map((x) => x.taryfa)).toEqual(['G11', 'G12', 'G12w']);
    expect(p[1].r.brutto).toBeLessThan(p[0].r.brutto);
  });
  it('odczyty licznika, urządzenia i pompa ciepła', () => {
    const o = zOdczytow(12000, 12300, 61);
    expect(o.kwh).toBe(300);
    expect(o.naRok).toBeCloseTo((300 / 61) * 365, 9);
    const u = parsujUrzadzenia('lodówka; 30; 24\nczajnik 2000 0,25\npralka; 500; 1; 3\nzła linia\nżarówka; 10; 30');
    expect(u.lista.map((x) => x.nazwa)).toEqual(['lodówka', 'czajnik', 'pralka']);
    expect(u.bledy).toEqual([4, 5]);
    expect(zuzycieUrzadzenia(u.lista[0]).rok).toBeCloseTo(262.8, 9);
    expect(zuzycieUrzadzenia(u.lista[2]).dzien).toBeCloseTo(0.5 * 3 / 7, 9);
    const pc = pompaCiepla({ cieplo: 12000, scop: 4, bazaKwh: 2000, noc: 0, stawki: stawkiDomyslne('tauron', 'G11', false, false, 2026) });
    expect(pc.prad).toBe(3000);
    // 3000 kWh × krańcowa cena + skok opłaty mocowej z 17,18 na 24,05 zł/mies. (z VAT)
    expect(pc.koszt).toBeCloseTo(3000 * 0.974037 + (24.05 - 17.18) * 12 * 1.23, 0);
  });
});

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
