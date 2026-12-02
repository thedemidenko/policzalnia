import { describe, it, expect } from 'vitest';
import { zwolnienieVat, limitVatProporcjonalny, kosztVatDlaKonsumentow } from '../src/lib/zwolnienie-vat';

describe('zwolnienie z VAT', () => {
  it('do 240 000 zł – zwolnienie', () => {
    expect(zwolnienieVat(240000).miesiac).toBe(null);
  });
  it('300 000 zł – przekroczenie w październiku, powrót od 2029', () => {
    const r = zwolnienieVat(300000);
    expect(r.miesiac).toBe(10);
    expect(r.powrot).toBe(2029);
  });
  it('start 1 kwietnia 2027 – 275 dni z 365', () => {
    expect(limitVatProporcjonalny(4)).toBe(180822);
    expect(limitVatProporcjonalny(1)).toBe(240000);
  });
  it('koszt VAT przy konsumentach', () => {
    const k = kosztVatDlaKonsumentow(123000, 24600);
    expect(k.vatNalezny).toBe(23000);
    expect(k.vatNaliczony).toBe(4600);
    expect(k.koszt).toBe(18400);
  });
});
