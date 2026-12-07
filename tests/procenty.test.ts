import { describe, it, expect } from 'vitest';
import { calosc, jakiProcent, listaZmian, odrobienie, poZmianie, procentZ, przedZmiana, punktyProcentowe, rozpoznaj, seria, zmiana } from '../src/lib/procenty';

describe('kalkulator procentowy', () => {
  it('podstawowe działania', () => {
    expect(procentZ(15, 200)).toBe(30);
    expect(jakiProcent(25, 200)).toBe(12.5);
    expect(calosc(30, 20)).toBe(150);
    expect(zmiana(50, 60)).toBeCloseTo(20, 10);
    expect(zmiana(-50, -40)).toBeCloseTo(20, 10);
    expect(zmiana(0, 5)).toBeNaN();
    expect(poZmianie(250, 15)).toBeCloseTo(287.5, 10);
    expect(przedZmiana(160, -20)).toBeCloseTo(200, 10);
    expect(przedZmiana(1, -100)).toBeNaN();
  });
  it('odrobienie spadku i seria zmian', () => {
    expect(odrobienie(-20)).toBeCloseTo(25, 10);
    expect(odrobienie(-50)).toBeCloseTo(100, 10);
    expect(odrobienie(25)).toBeCloseTo(-20, 10);
    const s = seria(100, [-20, -10]);
    expect(s.wynik).toBeCloseTo(72, 10);
    expect(s.laczna).toBeCloseTo(-28, 10);
    expect(s.suma).toBe(-30);
    expect(seria(100, [10, -10]).wynik).toBeCloseTo(99, 10);
    expect(listaZmian('−20, -10; +5,5%')).toEqual([-20, -10, 5.5]);
  });
  it('punkty procentowe', () => {
    const p = punktyProcentowe(5, 7);
    expect(p.pp).toBe(2);
    expect(p.proc).toBeCloseTo(40, 10);
  });
  it('szybkie pole', () => {
    expect(rozpoznaj('15% z 200')).toEqual({ tryb: 'z', a: 15, b: 200 });
    expect(rozpoznaj('ile to 2,5 % od 1 200?')).toEqual({ tryb: 'z', a: 2.5, b: 1200 });
    expect(rozpoznaj('30 z 120')).toEqual({ tryb: 'jaki', a: 30, b: 120 });
    expect(rozpoznaj('30 to 15% czego')).toEqual({ tryb: 'calosc', a: 30, b: 15 });
    expect(rozpoznaj('80 → 100')).toEqual({ tryb: 'zmiana', a: 80, b: 100 });
    expect(rozpoznaj('z 80 do 100')).toEqual({ tryb: 'zmiana', a: 80, b: 100 });
    expect(rozpoznaj('200 + 23%')).toEqual({ tryb: 'plusminus', a: 200, b: 23 });
    expect(rozpoznaj('200 − 15 %')).toEqual({ tryb: 'plusminus', a: 200, b: -15 });
    expect(rozpoznaj('5% → 7%')).toEqual({ tryb: 'pp', a: 5, b: 7 });
    expect(rozpoznaj('ala ma kota')).toBeNull();
  });
});
