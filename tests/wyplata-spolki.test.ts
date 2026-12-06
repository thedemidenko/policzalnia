import { describe, expect, it } from 'vitest';
import { najlepszaPensja, pensjaZarzadu, wyplataZeSpolki } from '../src/lib/wyplata-spolki';

describe('pensja zarządu z powołania', () => {
  it('do kwoty wolnej tylko zdrowotna', () => {
    const p = pensjaZarzadu(33000);
    expect(p.pit).toBe(0);
    expect(p.zdrowotna).toBe(2970);
    expect(p.netto).toBe(30030);
  });
  it('próg 32%', () => {
    expect(pensjaZarzadu(123000).pit).toBe(10800);
    expect(pensjaZarzadu(133000).pit).toBe(10800 + 3200);
  });
});

describe('wypłata ze spółki', () => {
  it('sama dywidenda 10%', () => {
    const r = wyplataZeSpolki({ pula: 200000, pensjaRocznie: 0, maly: true });
    expect(r.obciazenie).toBeGreaterThan(18);
    expect(r.obciazenie).toBeLessThan(18.5);
  });
  it('pensja do kwoty wolnej podnosi kwotę na rękę', () => {
    const a = wyplataZeSpolki({ pula: 200000, pensjaRocznie: 0, maly: true }).naReke;
    const b = wyplataZeSpolki({ pula: 200000, pensjaRocznie: 33000, maly: true }).naReke;
    expect(b).toBeGreaterThan(a);
  });
  it('optimum ok. 33 tys. przy 10%', () => {
    const o = najlepszaPensja(200000, true);
    expect(o.pensja).toBeGreaterThanOrEqual(30000);
    expect(o.pensja).toBeLessThanOrEqual(40000);
  });
});
