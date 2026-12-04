import { describe, it, expect } from 'vitest';
import { kiedyEmerytura } from '../src/lib/kiedy-emerytura';

describe('kiedyEmerytura', () => {
  it('od razu = kapitał / dzielnik z tablicy GUS', () => {
    const x = kiedyEmerytura({ kapital: 500000, wiek: 65, pensja: 7000 });
    expect(x[0].dzielnik).toBe(222.7);
    expect(x[0].brutto).toBeCloseTo(2245.17, 2);
  });
  it('rok dłużej: 12 składek 19,52% i dzielnik dla 66 lat', () => {
    const x = kiedyEmerytura({ kapital: 500000, wiek: 65, pensja: 7000 });
    const r = x.find((v) => v.miesiace === 12)!;
    expect(r.dzielnik).toBe(214.1);
    expect(r.kapital).toBeCloseTo(516396.8, 1);
    expect(r.brutto).toBeCloseTo(2411.94, 2);
    expect(r.wzrost).toBe(7.4);
  });
  it('bez pensji rośnie tylko przez niższy dzielnik', () => {
    const x = kiedyEmerytura({ kapital: 500000, wiek: 60, pensja: 0, miesiace: [0, 12] });
    expect(x[1].kapital).toBe(500000);
    expect(x[1].brutto).toBeCloseTo(500000 / 259.4, 2);
  });
});
