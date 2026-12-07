import { describe, it, expect } from 'vitest';
import { cenaDlaMarzy, cenaDlaNarzutu, maksZakup, marzaNaNarzut, narzutNaMarze, progRentownosci, zCeny, type DaneM } from '../src/lib/marza';

const czynny: DaneM = { vat: 'czynny', stawka: 0.23, zakup: 100 };

describe('marża i narzut', () => {
  it('czynny VAT – marża i narzut z ceny', () => {
    const w = zCeny(czynny, 184.5);
    expect(w.cenaNetto).toBe(150);
    expect(w.vat).toBe(34.5);
    expect(w.zysk).toBe(50);
    expect(w.marza).toBeCloseTo(1 / 3, 10);
    expect(w.narzut).toBeCloseTo(0.5, 10);
  });
  it('cena dla marży 25% i narzutu 30%', () => {
    const m = cenaDlaMarzy(czynny, 0.25)!;
    expect(m.cenaNetto).toBe(133.34);
    expect(m.cenaBrutto).toBe(164.01);
    expect(m.marza).toBeGreaterThanOrEqual(0.25);
    const n = cenaDlaNarzutu(czynny, 0.3)!;
    expect(n.cenaNetto).toBe(130);
    expect(n.cenaBrutto).toBe(159.9);
  });
  it('podatnik zwolniony – koszt z VAT, cena bez VAT', () => {
    const w = zCeny({ vat: 'zwolniony', stawka: 0.23, zakup: 123 }, 200);
    expect(w.vat).toBe(0);
    expect(w.zysk).toBe(77);
    expect(w.marza).toBeCloseTo(0.385, 10);
    expect(cenaDlaMarzy({ vat: 'zwolniony', stawka: 0.23, zakup: 123 }, 0.5)!.cenaBrutto).toBe(246);
  });
  it('procedura marży – VAT od różnicy', () => {
    const d: DaneM = { vat: 'marza', stawka: 0.23, zakup: 1000 };
    const w = zCeny(d, 1500);
    expect(w.marzaVat).toBe(500);
    expect(w.vat).toBe(93.5);
    expect(w.zysk).toBe(406.5);
    const strata = zCeny(d, 900);
    expect(strata.vat).toBe(0);
    expect(strata.zysk).toBe(-100);
    const c = cenaDlaMarzy(d, 0.2)!;
    expect(c.marza).toBeGreaterThanOrEqual(0.2);
    expect(zCeny(d, c.cenaBrutto - 0.01).marza).toBeLessThan(0.2);
  });
  it('prowizja od ceny brutto, z VAT do odliczenia', () => {
    const w = zCeny({ ...czynny, prowizja: 0.1 }, 246);
    expect(w.prowizja).toBe(20);
    expect(w.zysk).toBe(80);
    expect(cenaDlaMarzy({ ...czynny, prowizja: 0.9 }, 0.2)).toBeNull();
    expect(cenaDlaMarzy(czynny, 1)).toBeNull();
  });
  it('maksymalny koszt zakupu i próg rentowności', () => {
    expect(maksZakup(czynny, 184.5, 0.25)).toBe(112.5);
    expect(maksZakup({ ...czynny, inne: 200 }, 184.5, 0.25)).toBeNaN();
    expect(progRentownosci(10000, 50)).toBe(200);
    expect(progRentownosci(10001, 50)).toBe(201);
    expect(progRentownosci(10000, 0)).toBeNaN();
    expect(marzaNaNarzut(0.25)).toBeCloseTo(1 / 3, 10);
    expect(narzutNaMarze(1)).toBe(0.5);
  });
});
