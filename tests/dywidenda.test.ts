import { describe, it, expect } from 'vitest';
import { komandytowa, podatekOdDywidendy, spolkaZoo, zAkcji, zl0 } from '../src/lib/dywidenda';

describe('podatek od dywidendy', () => {
  it('zaokrąglenia do pełnych złotych', () => {
    expect(zl0(10.49)).toBe(10);
    expect(zl0(10.5)).toBe(11);
    expect(podatekOdDywidendy(10000.4)).toBe(1900);
    expect(podatekOdDywidendy(1234.5)).toBe(235);
  });
  it('spółka z o.o. – CIT 9% i 19%', () => {
    const a = spolkaZoo({ zysk: 100000, stawkaCit: 0.09, udzialy: [100] });
    expect(a.cit).toBe(9000);
    expect(a.podatekWspolnikow).toBe(17290);
    expect(a.naReke).toBe(73710);
    expect(a.obciazenie).toBeCloseTo(0.2629, 4);
    const b = spolkaZoo({ zysk: 100000, stawkaCit: 0.19, udzialy: [100] });
    expect(b.naReke).toBe(65610);
    expect(b.obciazenie).toBeCloseTo(0.3439, 4);
  });
  it('kilku wspólników i część zysku zatrzymana', () => {
    const w = spolkaZoo({ zysk: 100000, stawkaCit: 0.09, udzialy: [60, 40] });
    expect(w.wspolnicy.map((x) => x.brutto)).toEqual([54600, 36400]);
    expect(w.wspolnicy.map((x) => x.podatek)).toEqual([10374, 6916]);
    const p = spolkaZoo({ zysk: 100000, stawkaCit: 0.09, udzialy: [100], wyplata: 0.5 });
    expect(p.doPodzialu).toBe(45500);
    expect(p.zatrzymane).toBe(45500);
    expect(p.obciazenie).toBeCloseTo(0.2629, 3);
    const d = spolkaZoo({ dywidenda: 50000, stawkaCit: 0.09, udzialy: [100] });
    expect(d.cit).toBe(0);
    expect(d.naReke).toBe(40500);
  });
  it('spółka komandytowa – komplementariusz i komandytariusz', () => {
    const k = komandytowa({ zysk: 100000, stawkaCit: 0.09, wspolnicy: [{ rola: 'komplementariusz', udzial: 50 }, { rola: 'komandytariusz', udzial: 50 }] });
    expect(k.cit).toBe(9000);
    expect(k.wspolnicy[0]).toMatchObject({ brutto: 45500, podatek19: 8645, pomniejszenie: 4500, podatek: 4145 });
    expect(k.wspolnicy[1]).toMatchObject({ zwolnione: 22750, podatek: 4323 });
    const duzy = komandytowa({ zysk: 1000000, stawkaCit: 0.19, wspolnicy: [{ rola: 'komandytariusz', udzial: 100 }] });
    expect(duzy.wspolnicy[0].zwolnione).toBe(60000);
    expect(duzy.wspolnicy[0].podatek).toBe(zl0((810000 - 60000) * 0.19));
    const bez = komandytowa({ zysk: 100000, stawkaCit: 0.09, wspolnicy: [{ rola: 'komandytariusz', udzial: 100, bezZwolnienia: true }] });
    expect(bez.wspolnicy[0].podatek).toBe(17290);
  });
  it('dywidenda z akcji – polska i zagraniczna', () => {
    const p = zAkcji({ liczba: 1000, naAkcje: 1, cena: 40 });
    expect(p.wPolsce).toBe(190);
    expect(p.netto).toBe(810);
    expect(p.stopaBrutto).toBeCloseTo(0.025, 10);
    expect(p.stopaNetto).toBeCloseTo(0.02025, 10);
    const usa = zAkcji({ liczba: 100, naAkcje: 2, zagraniczna: true, pobrano: 0.15, upo: 0.15 });
    expect(usa).toMatchObject({ brutto: 200, zaGranica: 30, wPolsce: 8, netto: 162, nadplataZaGranica: 0 });
    const bezW8 = zAkcji({ liczba: 100, naAkcje: 2, zagraniczna: true, pobrano: 0.3, upo: 0.15 });
    expect(bezW8).toMatchObject({ zaGranica: 60, wPolsce: 8, netto: 132, nadplataZaGranica: 30 });
  });
});
