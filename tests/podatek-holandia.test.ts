import { describe, expect, it } from 'vitest';
import { ahk2026, ak2026, podatekBox1, zwrotHolandia } from '../src/lib/podatek-holandia';

const baza = { dochodPoza: 0, pobrany: 0, zUlga: true };

describe('podatek w Holandii 2026', () => {
  it('ulgi według tabel Belastingdienst 2026', () => {
    expect(ahk2026(20000)).toBe(3115);
    expect(ahk2026(40000)).toBe(2458); // 3115 − 6,398% × 10 264
    expect(ahk2026(78426)).toBe(0);
    expect(ak2026(11965)).toBe(996);
    expect(ak2026(25845)).toBe(5300);
    expect(ak2026(45592)).toBe(5685);
    expect(ak2026(132921)).toBe(0);
  });

  it('progi: 8,10% podatku w 1. progu, 37,56% i 49,50% wyżej', () => {
    expect(podatekBox1(38883)).toBeCloseTo(3149.52, 1);
    expect(podatekBox1(78426)).toBeCloseTo(3149.52 + 0.3756 * 39543, 1);
  });

  it('cały rok, 90% z Holandii: wraca część podatkowa ulgi ogólnej, której pracodawca nie odlicza', () => {
    const r = zwrotHolandia({ ...baza, dochod: 40000, miesiace: 12 });
    expect(r.nalezny).toBe(6286);
    expect(r.zwrot).toBe(557); // 8,10/35,75 × 2458
  });

  it('cały rok bez statusu 90%: zaliczka pracodawcy = należność', () => {
    const r = zwrotHolandia({ ...baza, dochod: 40000, miesiace: 12, dochodPoza: 10000 });
    expect(r.kwalifikujacy).toBe(false);
    expect(r.zwrot).toBe(0);
  });

  it('pół roku bez ulgi u pracodawcy daje duży zwrot', () => {
    const r = zwrotHolandia({ ...baza, dochod: 15000, miesiace: 6, zUlga: false });
    expect(r.kwalifikujacy).toBe(true);
    expect(r.nalezny).toBe(2264);
    expect(r.zwrot).toBe(3098);
  });

  it('dochód w Polsce > 10% odbiera część podatkową ogólnej ulgi', () => {
    const k = zwrotHolandia({ ...baza, dochod: 15000, miesiace: 6 });
    const n = zwrotHolandia({ ...baza, dochod: 15000, miesiace: 6, dochodPoza: 5000 });
    expect(n.kwalifikujacy).toBe(false);
    expect(n.ulgaPodatek).toBeLessThan(k.ulgaPodatek);
    expect(n.zwrot).toBeLessThan(k.zwrot);
  });
});
