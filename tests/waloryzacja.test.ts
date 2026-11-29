import { describe, expect, it } from 'vitest';
import { czternasta, obliczWaloryzacje } from '../src/lib/waloryzacja';

describe('waloryzacja 2027', () => {
  it('najniższa emerytura × 103,48% = 2047,34 zł (jak w propozycji rządu)', () => {
    expect(obliczWaloryzacje(3000, 103.48).najnizsza).toBe(2047.34);
  });
  it('3000 zł × 103,48% = 3104,40 zł (+104,40 zł)', () => {
    const w = obliczWaloryzacje(3000, 103.48);
    expect(w.po.brutto).toBe(3104.4);
    expect(w.podwyzka.brutto).toBe(104.4);
  });
  it('13. emerytura = najniższa emerytura', () => {
    expect(obliczWaloryzacje(3000, 103.48).trzynasta.brutto).toBe(2047.34);
  });
});

describe('14. emerytura (próg 2900 zł)', () => {
  it('do 2900 zł – pełna kwota; powyżej – pomniejszona o nadwyżkę; poniżej 50 zł – brak', () => {
    expect(czternasta(2800, 2047.34)).toBe(2047.34);
    expect(czternasta(3500, 2047.34)).toBe(1447.34);
    expect(czternasta(4900, 2047.34)).toBe(47.34 >= 50 ? 47.34 : 0);
    expect(czternasta(4990, 2047.34)).toBe(0);
  });
});
