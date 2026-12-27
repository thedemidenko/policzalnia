import { describe, expect, it } from 'vitest';
import { obliczPozyczke, odsetkiMaksymalne, odsetkiUstawowe, pozyczkaPcc3 } from '../src/lib/pozyczka';
const D = { kwota: 50000, miesiace: 24, oprocentowanie: 0, splata: 'raz' as const, relacja: 'najblizsza' as const, data: '2026-12-27' };

describe('pożyczka prywatna', () => {
  it('limity odsetek przy stopie 3,75%', () => {
    expect(odsetkiUstawowe('2026-12-27')).toBe(7.25);
    expect(odsetkiMaksymalne('2026-12-27')).toBe(14.5);
  });
  it('rodzice: ze zgłoszeniem 0 zł, bez – 0,5% od nadwyżki ponad 36 120 zł', () => {
    expect(obliczPozyczke({ ...D, zgloszenie: true }).pcc).toBe(0);
    expect(obliczPozyczke({ ...D, zgloszenie: false }).pcc).toBe(69); // 13 880 × 0,5% = 69,40
  });
  it('znajomy: 0,5% od całości, do 1000 zł nic', () => {
    expect(obliczPozyczke({ ...D, relacja: 'inni' }).pcc).toBe(250);
    expect(obliczPozyczke({ ...D, kwota: 1000, relacja: 'inni' }).pcc).toBe(0);
  });
  it('wcześniejsze pożyczki zjadają limit', () => {
    expect(pozyczkaPcc3({ ...D, kwota: 20000 })).toBe(false);
    expect(pozyczkaPcc3({ ...D, kwota: 20000, wczesniej: 20000 })).toBe(true);
  });
  it('odsetki: jednorazowo i w ratach', () => {
    const raz = obliczPozyczke({ ...D, kwota: 10000, miesiace: 12, oprocentowanie: 6 });
    expect(raz.odsetki).toBe(600); expect(raz.pit).toBe(114);
    const raty = obliczPozyczke({ ...D, kwota: 10000, miesiace: 12, oprocentowanie: 6, splata: 'raty' });
    expect(raty.rata).toBe(860.66); expect(raty.odsetki).toBe(327.92);
    expect(obliczPozyczke({ ...D, kwota: 12000, miesiace: 12, splata: 'raty' }).rata).toBe(1000);
  });
  it('oprocentowanie ponad limit obcina do maksymalnego', () => {
    const w = obliczPozyczke({ ...D, oprocentowanie: 30 });
    expect(w.stopa).toBe(14.5); expect(w.ograniczona).toBe(true);
  });
});
