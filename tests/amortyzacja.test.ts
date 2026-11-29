import { describe, expect, it } from 'vitest';
import { obliczAmortyzacje } from '../src/lib/amortyzacja';

describe('amortyzacja', () => {
  it('liniowa: laptop 12 000 zł, 30%, wprowadzony w marcu 2027 → 2700, 3600, 3600, 2100 zł', () => {
    const w = obliczAmortyzacje({ wartosc: 12000, stawka: 30, metoda: 'liniowa', miesiac: 3, rok: 2027 });
    expect(w.miesiecznie).toBe(300);
    expect(w.harmonogram.map((q) => q.odpis)).toEqual([2700, 3600, 3600, 2100]);
  });
  it('degresywna 2,0: 5400, 3960, potem liniowa 2640', () => {
    const w = obliczAmortyzacje({ wartosc: 12000, stawka: 30, metoda: 'degresywna', miesiac: 3, rok: 2027 });
    expect(w.harmonogram.map((q) => q.odpis)).toEqual([5400, 3960, 2640]);
  });
  it('samochód osobowy 200 000 zł, spalinowy (≥ 50 g CO2): kosztem jest połowa odpisów', () => {
    const w = obliczAmortyzacje({ wartosc: 200000, stawka: 20, metoda: 'liniowa', miesiac: 12, rok: 2026, auto: 'spalinowy' });
    expect(w.udzialKosztow).toBe(0.5);
    expect(w.harmonogram[0]).toMatchObject({ rok: 2027, odpis: 40000, koszt: 20000 });
    expect(w.harmonogram).toHaveLength(5);
    expect(w.sumaKosztow).toBe(100000);
  });
  it('jednorazowa do 10 000 zł i de minimis ponad limit 219 000 zł w 2027 r.', () => {
    expect(obliczAmortyzacje({ wartosc: 8000, stawka: 30, metoda: 'jednorazowa', miesiac: 5, rok: 2027 }).harmonogram).toHaveLength(1);
    const w = obliczAmortyzacje({ wartosc: 250000, stawka: 10, metoda: 'jednorazowa', miesiac: 5, rok: 2027 });
    expect(w.harmonogram[0].odpis).toBe(219000);
    expect(w.ponadLimit).toBe(31000);
    expect(w.harmonogram[1].odpis).toBe(25000);
  });
});
