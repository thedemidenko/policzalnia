import { describe, expect, it } from 'vitest';
import { kosztWypisu, kosztyZakupu, taksaPelna } from '../src/lib/koszty-mieszkania';

describe('taksa notarialna – § 3 rozporządzenia (po zmianie z 5.11.2026)', () => {
  it('progi skali', () => {
    expect(taksaPelna(2000)).toBe(100);
    expect(taksaPelna(10000)).toBe(310);
    expect(taksaPelna(60000)).toBe(1010);
    expect(taksaPelna(450000)).toBe(2570);
    expect(taksaPelna(1000000)).toBe(4770);
    expect(taksaPelna(2000000)).toBe(6770);
  });
  it('nowe progi: 5 mln zł = 14 270 zł, powyżej 0,15% do 25 000 zł (I grupa 15 000 zł)', () => {
    expect(taksaPelna(5000000)).toBe(14270);
    expect(taksaPelna(20000000)).toBe(25000);
    expect(taksaPelna(20000000, true)).toBe(15000);
  });
  it('wypisy: 12 zł za strony 1–10, 10 zł 11–20, 8 zł dalej', () => {
    expect(kosztWypisu(8)).toBe(96);
    expect(kosztWypisu(22)).toBe(236);
  });
});

describe('koszty zakupu', () => {
  it('rynek wtórny 450 000 zł z kredytem, hipoteka 540 000 zł (jak przykład hipoteczny.pl): taksa 1285 + VAT 295,55, hipoteka 732,50 + 168,48, PCC 9000', () => {
    const w = kosztyZakupu({ cena: 450000, rynek: 'wtorny', kredyt: 360000, sumaHipoteki: 540000 });
    const k = (n: string) => w.pozycje.find((p) => p.nazwa.startsWith(n))?.kwota;
    expect(k('Taksa notarialna')).toBe(1285);
    expect(k('VAT od taksy')).toBe(295.55);
    expect(k('Taksa – oświadczenie')).toBe(732.5);
    expect(k('VAT od taksy za')).toBe(168.48);
    expect(k('PCC 2%')).toBe(9000);
    expect(k('PCC od hipoteki')).toBe(19);
    expect(k('Wniosek')).toBe(369);
    expect(k('Wpis hipoteki')).toBe(200);
  });
  it('pierwsze mieszkanie – bez PCC; rynek pierwotny – bez PCC, z założeniem księgi', () => {
    expect(kosztyZakupu({ cena: 500000, rynek: 'wtorny', pierwsze: true }).pozycje.some((p) => p.nazwa.startsWith('PCC 2%'))).toBe(false);
    const pier = kosztyZakupu({ cena: 500000, rynek: 'pierwotny' });
    expect(pier.pozycje.some((p) => p.nazwa.startsWith('PCC'))).toBe(false);
    expect(pier.pozycje.find((p) => p.nazwa.startsWith('Założenie'))?.kwota).toBe(100);
  });
  it('hipoteka bez notariusza – bez taksy ¼, opłaty płatne osobno', () => {
    const z = kosztyZakupu({ cena: 450000, rynek: 'wtorny', kredyt: 360000, sumaHipoteki: 540000 });
    const bez = kosztyZakupu({ cena: 450000, rynek: 'wtorny', kredyt: 360000, sumaHipoteki: 540000, hipotekaUNotariusza: false });
    expect(r(z.razem - bez.razem)).toBe(900.98);
    expect(z.oszczednoscHipoteka).toBe(900.98);
    expect(z.uNotariusza - bez.uNotariusza).toBeCloseTo(900.98 + 219, 2);
  });
  it('pośrednik 2,5% + VAT od 600 000 zł = 18 450 zł', () => {
    const w = kosztyZakupu({ cena: 600000, rynek: 'wtorny', posrednik: 2.5 });
    expect(w.pozycje.find((p) => p.grupa === 'posrednik')?.kwota).toBe(18450);
  });
});
const r = (n: number) => Math.round(n * 100) / 100;
