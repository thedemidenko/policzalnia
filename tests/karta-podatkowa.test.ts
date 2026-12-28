import { describe, expect, it } from 'vitest';
import { karta, POPULARNE, progSkala, TAXI, usluga, USLUGI, zdrowotnaKarta } from '../src/lib/karta-podatkowa';
import { obliczRyczalt } from '../src/lib/ryczalt';

const k = (id: string, miejsce: number, x: Partial<Parameters<typeof karta>[0]> = {}, rok: 2026 | 2027 = 2027) => karta({ id, miejsce, pracownicy: 0, ulga: 'brak', zdrowotna: true, ...x }, rok)!;

describe('karta podatkowa 2027', () => {
  it('stawki z M.P. 2026 poz. 1190 i 2025 poz. 1209', () => {
    expect(USLUGI).toHaveLength(96);
    expect(TAXI.map((t) => t.s27[0])).toEqual([[326, 343, 376, 404], [503, 547, 599, 666]]);
    expect(usluga('86')!.s27[0]).toEqual([189, 222, 256]);
    expect(usluga('86')!.s26[0]).toEqual([184, 216, 249]);
    expect(usluga('75')!.s27[3]).toEqual([2184, 2435, 2656]);
    expect(usluga('90a')!.s27[0]).toEqual([351, 412, 450]);
    expect(usluga('95')!.s27).toEqual([[351, 412, 450]]);
    expect(POPULARNE.every((id) => usluga(id))).toBe(true);
    for (const u of [...USLUGI, ...TAXI]) u.s27.forEach((w, i) => w.forEach((v, j) => { const g = v / u.s26[i][j] - 1; expect(g, u.n).toBeGreaterThan(0.02); expect(g, u.n).toBeLessThan(0.031); }));
  });
  it('zdrowotna i odliczenie 19%', () => {
    expect(zdrowotnaKarta(2027)).toBe(445.5);
    expect(zdrowotnaKarta(2026)).toBe(432.54);
    expect(k('86', 1)).toMatchObject({ stawka: 222, odliczenie: 84.65, podatek: 137.35, razem: 582.85, rok: 6994.2 });
  });
  it('obniżki 20% i 80%', () => {
    expect(k('44', 1, { ulga: 'wiek', zdrowotna: false }).razem).toBe(177.6);
    expect(k('86', 1, { ulga: 'etat' }).podatek).toBe(0);
    expect(k('taxi', 2, { ulga: 'etat' }).podatek).toBe(291.35);
    expect(k('86', 1, { ulga: 'wiek', pracownicy: 1 }).poObnizce).toBe(582);
    expect(karta({ id: '95', miejsce: 0, pracownicy: 1, ulga: 'brak', zdrowotna: true })).toBeNull();
    expect(423 * 0.2).toBeLessThan(84.65);
    expect(424 * 0.2).toBeGreaterThan(84.65);
  });
  it('próg opłacalności wobec skali', () => {
    expect([progSkala(k('89', 1)), progSkala(k('86', 1)), progSkala(k('taxi', 2)), progSkala(k('70', 1)), progSkala(k('75', 1))]).toEqual([36835, 43735, 59135, 71020, 82449]);
    expect(progSkala(k('86', 1, { zdrowotna: false }))).toBe(0);
  });
  it('porównanie fryzjerki z tabeli w poradniku', () => {
    const suma = (p: number, koszty: number) => obliczRyczalt({ rok: 2027, przychody: [{ stawka: '8.5', kwota: p }], zus: 'pelny', koszty }).porownanie!.map((f) => Math.round(f.podatek + f.zdrowotna));
    const [r60, l60, s60] = suma(60000, 15000), [r100, l100, s100] = suma(100000, 30000), [r150, l150, s150] = suma(150000, 45000);
    expect([l60, s60, l100, s100, l150, s150]).toEqual([8201, 5346, 12951, 7191, 19601, 13279]);
    expect([r60, r100, r150]).toEqual([8883, 16101, 20351]); // zdrowotna wg 2026; po danych GUS w styczniu 2027 zmienić tabelę i wykres
  });
});
