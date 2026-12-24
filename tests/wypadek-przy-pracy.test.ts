import { describe, expect, it } from 'vitest';
import { odszkodowanieDlaRodziny as rodzina, odszkodowanieZaUszczerbek as odszk, zasilekPoWypadku as zas } from '../src/lib/wypadek-przy-pracy';

describe('wypadek przy pracy', () => {
  it('1781 zł za każdy procent uszczerbku', () => {
    expect(odszk(1)).toBe(1781);
    expect(odszk(5)).toBe(8905);
    expect(odszk(10)).toBe(17810);
  });
  it('niesamodzielność dodaje 31 162 zł, a uszczerbek kończy się na 100%', () => {
    expect(odszk(100, true)).toBe(209262);
    expect(odszk(140)).toBe(178100);
    expect(odszk(-3)).toBe(0);
  });
  it('rodzina: małżonek lub jedno dziecko 160 264 zł', () => {
    expect(rodzina({ malzonek: true, dzieci: 0, inni: 0 })).toBe(160264);
    expect(rodzina({ malzonek: false, dzieci: 1, inni: 0 })).toBe(160264);
  });
  it('rodzina: małżonek i dwoje dzieci, dwoje dzieci bez małżonka', () => {
    expect(rodzina({ malzonek: true, dzieci: 2, inni: 0 })).toBe(222588);
    expect(rodzina({ malzonek: false, dzieci: 2, inni: 0 })).toBe(191426);
  });
  it('rodzina: rodzice bez małżonka i dzieci, rodzic obok małżonka', () => {
    expect(rodzina({ malzonek: false, dzieci: 0, inni: 2 })).toBe(111294);
    expect(rodzina({ malzonek: true, dzieci: 0, inni: 1 })).toBe(191426);
    expect(rodzina({ malzonek: false, dzieci: 0, inni: 0 })).toBe(0);
  });
  it('zasiłek 100% i 80% przy 6000 zł brutto za 30 dni, najwyżej 182 dni', () => {
    expect(zas(6000, 30)).toEqual({ dni: 30, wypadek: 5177.4, choroba: 4141.8 });
    expect(zas(6000, 400).dni).toBe(182);
  });
});
