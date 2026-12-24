import { describe, expect, it } from 'vitest';
import { nettoEmerytury } from '../src/lib/emerytura';
import { PODSTAWOWA, kwotaKrus, obliczKrus, projekt3497, wskazniki, zwiekszenieZus } from '../src/lib/emerytura-krus';
describe('emerytura z KRUS', () => {
  it('emerytura podstawowa = 90% najniższej', () => expect(PODSTAWOWA).toBe(1780.64));
  it('przykłady KRUS: 25 lat i wskaźniki 0,23 + 0,94', () => { expect(kwotaKrus(25)).toBe(2101.16); expect(wskazniki(23)).toEqual({ skladkowa: 23, uzupelniajaca: 94 }); expect(kwotaKrus(23)).toBe(2083.35); });
  it('część uzupełniająca od 95% do 85%', () => { expect(wskazniki(20).uzupelniajaca).toBe(95); expect(wskazniki(25).uzupelniajaca).toBe(93); expect(wskazniki(40).uzupelniajaca).toBe(85); expect(wskazniki(45).uzupelniajaca).toBe(85); });
  it('tabela z poradnika: brutto i na rękę', () => { const l = [25, 30, 35, 40, 45].map((x) => kwotaKrus(x)); expect(l).toEqual([2101.16, 2136.77, 2190.18, 2225.8, 2314.83]); expect(l.map(nettoEmerytury)).toEqual([1912.06, 1944.46, 1993.06, 2025.48, 2106.5]); });
  it('po waloryzacji – trzy warianty', () => expect([103.48, 103.68, 103.96].map((w) => { const p = Math.round(Math.round(1978.49 * w) / 100 * 90) / 100; return [25, 30, 40].map((x) => kwotaKrus(x, p)); })).toEqual([[2174.28, 2211.13, 2303.26], [2178.48, 2215.4, 2307.71], [2184.37, 2221.39, 2313.95]]));
  it('26. rok nic nie daje, 27. niecałe 18 zł', () => { expect(obliczKrus(25).rokDluzej).toBe(0); expect(kwotaKrus(27) - kwotaKrus(25)).toBeCloseTo(17.8, 2); });
  it('poniżej 25 lat – dodatek w ZUS, bez emerytury', () => { expect([1, 10, 15, 20, 24].map((x) => zwiekszenieZus(x))).toEqual([17.81, 178.06, 267.1, 356.13, 427.35]); expect(obliczKrus(24, 0, 1100)).toMatchObject({ prawo: false, brakuje: 1, krus: 0, razem: 1527.35 }); });
  it('lata bez składek dają prawo, ale nie kwotę', () => expect(obliczKrus(20, 5)).toMatchObject({ prawo: true, krus: 2047.74 }));
  it('dwie emerytury i podwyższenie do najniższej', () => { expect(obliczKrus(25, 0, 1100).razem).toBe(3201.16); expect(obliczKrus(12, 13)).toMatchObject({ krus: 1978.49, podwyzszona: true }); expect(obliczKrus(12, 13, 900)).toMatchObject({ krus: 1905.29, podwyzszona: false }); });
  it('projekt z druku 3497', () => { expect([10, 15, 20, 24].map((x) => projekt3497(x))).toEqual([890.32, 1335.48, 1780.64, 2037.05]); expect(projekt3497(9)).toBe(0); expect(projekt3497(25)).toBe(0); });
});
