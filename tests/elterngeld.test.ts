import { describe, it, expect } from 'vitest';
import { stawka, elterngeld, dzisiajIReforma } from '../src/lib/elterngeld';

describe('Elterngeld', () => {
  it('stawka: 67% bazowo, 65% od 1240 €, do 100% przy niskich dochodach (§ 2 ust. 1–2)', () => {
    expect(stawka(1000)).toBe(67);
    expect(stawka(1200)).toBe(67);
    expect(stawka(1220)).toBe(66);
    expect(stawka(1240)).toBe(65);
    expect(stawka(3000)).toBe(65);
    expect(stawka(800)).toBe(77);
    expect(stawka(340)).toBe(100);
    expect(stawka(0)).toBe(100);
  });
  it('Basiselterngeld: przykład z wytycznych (2000 € → 1300 €), minimum 300 i maksimum 1800', () => {
    expect(elterngeld({ netto: 2000 }).basis).toBe(1300);
    expect(elterngeld({ netto: 0 }).basis).toBe(300);
    expect(elterngeld({ netto: 5000 }).basis).toBe(1800);
    expect(elterngeld({ netto: 2770 }).basis).toBe(1800);
  });
  it('praca w trakcie: liczy się różnica, a dochód sprzed porodu najwyżej 2770 €', () => {
    expect(elterngeld({ netto: 2000, nettoPo: 800 }).basis).toBe(780);
    expect(elterngeld({ netto: 4000, nettoPo: 2570 }).basis).toBe(300);
    expect(elterngeld({ netto: 2000, nettoPo: 1900 }).basis).toBe(300);
  });
  it('Elterngeld Plus: połowa bez pracy, a przy pracy do limitu połowy', () => {
    expect(elterngeld({ netto: 2000 }).plus).toBe(650);
    expect(elterngeld({ netto: 2000, nettoPo: 800 }).plus).toBe(650);
    expect(elterngeld({ netto: 2000, nettoPo: 1200 }).plus).toBe(520);
    expect(elterngeld({ netto: 0 }).plus).toBe(150);
  });
  it('dodatek na rodzeństwo: 10%, najmniej 75 € (Plus: 37,50 €)', () => {
    expect(elterngeld({ netto: 2000, rodzenstwo: true }).basis).toBe(1430);
    expect(elterngeld({ netto: 0, rodzenstwo: true }).basis).toBe(375);
    expect(elterngeld({ netto: 0, rodzenstwo: true }).plus).toBe(187.5);
    expect(elterngeld({ netto: 5000, rodzenstwo: true }).basis).toBe(1980);
  });
  it('dopłata różnicy do polskiego świadczenia', () => {
    expect(elterngeld({ netto: 2000, polskieZl: 4450, kurs: 4.45 }).doplataBasis).toBe(300);
    expect(elterngeld({ netto: 0, polskieZl: 4450, kurs: 4.45 }).doplataBasis).toBe(0);
    expect(elterngeld({ netto: 2000 }).doplataBasis).toBe(1300);
  });
  it('projekt reformy: 4 miesiące po 80%, potem 50%, limity 330 i 1900 €', () => {
    expect(dzisiajIReforma(2000, 10)).toEqual({ dzis: 13000, reforma: 12400 });
    expect(dzisiajIReforma(2000, 4)).toEqual({ dzis: 5200, reforma: 6400 });
    expect(dzisiajIReforma(5000, 1)).toEqual({ dzis: 1800, reforma: 1900 });
    expect(dzisiajIReforma(0, 1)).toEqual({ dzis: 300, reforma: 330 });
  });
});
