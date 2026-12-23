// Ulga mieszkaniowa w PIT (t.j. Dz.U. 2026 poz. 592): art. 21 ust. 1 pkt 131 – zwolniony dochód = dochód × wydatki / przychód,
//   wydatki od dnia sprzedaży do końca 3. roku po roku sprzedaży; ust. 25–30a – katalog wydatków; art. 30e ust. 7 – brak
//   wydatków = korekta PIT-39 i podatek z odsetkami od dnia po terminie płatności (30 kwietnia po roku sprzedaży).
// Limitu „raz na 3 lata” nie ma: wycofano go z projektu (druk 3137), ustawa Dz.U. 2026 poz. 1585 nie zmienia pkt 131.
import { obliczSprzedaz } from './sprzedaz-mieszkania';
import { obliczOdsetkiPodatkowe } from './odsetki-podatkowe';

export const LATA_ULGI = 3;
/** ostatni dzień na wydatki mieszkaniowe */
export const terminWydatkow = (rokSprzedazy: number) => `${rokSprzedazy + LATA_ULGI}-12-31`;
/** termin PIT-39 i zapłaty podatku (bez przesunięcia na dzień roboczy) */
export const terminPit39 = (rokSprzedazy: number) => `${rokSprzedazy + 1}-04-30`;

export interface DaneUlgi {
  /** cena po odjęciu kosztów sprzedaży */
  przychod: number;
  /** cena zakupu z kosztami i nakładami */
  koszty: number;
  zakup?: number;
  kredyt?: number;
  remont?: number;
  /** meble wolnostojące, RTV itp. – nie liczą się do ulgi */
  nieuznane?: number;
}

export function obliczUlge(x: DaneUlgi) {
  const plus = (n?: number) => Math.max(0, n ?? 0);
  const wydatki = plus(x.zakup) + plus(x.kredyt) + plus(x.remont);
  const baza = { cena: x.przychod, nabycie: 'kupno' as const, rokNabycia: 2025, rokSprzedazy: 2027, kosztNabycia: x.koszty };
  const bez = obliczSprzedaz(baza), z = obliczSprzedaz({ ...baza, wydatkiMieszkaniowe: wydatki });
  return {
    uznane: Math.min(wydatki, bez.przychod), brak: Math.max(0, bez.przychod - wydatki), dochod: bez.dochod, zwolniony: z.zwolniony,
    podatekBezUlgi: bez.podatek, podatek: z.podatek, nieuznane: plus(x.nieuznane),
  };
}

/** Odsetki za zwłokę, gdy deklarowane wydatki nie doszły do skutku i podatek płacisz dopiero w dniu `zaplata`. */
export const odsetkiPoTerminie = (podatek: number, rokSprzedazy: number, zaplata: string) =>
  podatek > 0 ? obliczOdsetkiPodatkowe([{ kwota: podatek, termin: terminPit39(rokSprzedazy) }], zaplata).odsetki : 0;
