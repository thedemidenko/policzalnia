// Wypowiedzenie czy porozumienie stron – ile pieniędzy dostaje pracownik w każdym wariancie.
// Kodeks pracy (Dz.U. 2026 poz. 1245): art. 36 § 1 – okres wypowiedzenia 2 tygodnie / 1 miesiąc / 3 miesiące.
// Ustawa o zwolnieniach grupowych (Dz.U. 2026 poz. 1195): art. 8, 10 – odprawa 1/2/3 pensje (do 15 × płaca minimalna)
// przy rozwiązaniu z przyczyn niedotyczących pracownika (wypowiedzenie albo porozumienie), firma od 20 pracowników.
// Ustawa o rynku pracy (Dz.U. 2025 poz. 620): art. 219 ust. 1 pkt 1 – po własnym wypowiedzeniu zasiłek nie przysługuje
// (wyjątki: przeprowadzka, art. 55 KP); art. 220 ust. 1 pkt 5, ust. 2 pkt 3 i art. 225 ust. 3 – po porozumieniu stron
// zasiłek po 90 dniach i krótszy o 90 dni (wyjątki: przeprowadzka, upadłość, likwidacja, zmniejszenie zatrudnienia).
import { obliczRok, placaMinimalna } from './wynagrodzenie';
import { kwotyNa } from './zasilek-bezrobotny';

export type Staz = 'do6m' | 'do2l' | 'do3l' | 'do8l' | 'ponad8l';
export const STAZE: [Staz, string][] = [
  ['do6m', 'krócej niż 6 miesięcy'],
  ['do2l', 'od 6 miesięcy do 2 lat'],
  ['do3l', 'od 2 do 3 lat'],
  ['do8l', 'od 3 do 8 lat'],
  ['ponad8l', 'ponad 8 lat'],
];
/** okres wypowiedzenia w miesiącach (2 tygodnie ≈ 0,5) */
export const OKRES: Record<Staz, number> = { do6m: 0.5, do2l: 1, do3l: 1, do8l: 3, ponad8l: 3 };
/** odprawa w miesięcznych pensjach */
export const ODPRAWA: Record<Staz, number> = { do6m: 1, do2l: 1, do3l: 2, do8l: 2, ponad8l: 3 };

export interface DaneOdejscia {
  rok: number;
  brutto: number;
  staz: Staz;
  /** firma od 20 osób i rozwiązanie wyłącznie z przyczyn niedotyczących pracownika */
  redukcja: boolean;
  /** dodatkowa kwota na rękę wynegocjowana w porozumieniu */
  doplata: number;
  /** ile miesięcy szukania pracy po zakończeniu umowy (przy wypowiedzeniu) */
  szukanie: number;
}

export interface Wariant { pensja: number; odprawa: number; doplata: number; zasilek: number; razem: number; miesiaceBezZasilku: number }

const r2 = (n: number) => Math.round(n * 100) / 100;

/** Zasiłek netto za `miesiace` miesięcy bez pracy; przy karencji pierwsze 3 miesiące bez zasiłku. */
export function zasilekNetto(rok: number, miesiace: number, karencja: boolean): number {
  const k = kwotyNa(`${rok}-06-01`);
  const netto = (b: number) => b - r2(b * 0.09) - Math.max(0, Math.round(Math.round(b) * 0.12 - 300));
  let suma = 0, prawo = 0;
  for (let m = 0; m < Math.floor(miesiace); m++) {
    if (karencja && m < 3) continue;
    suma += netto(prawo < 3 ? k.pierwsze : k.kolejne);
    prawo++;
  }
  return r2(suma);
}

export function porownajOdejscie(d: DaneOdejscia) {
  const nettoPensja = obliczRok({ rok: d.rok, brutto: d.brutto, pit2: 300 }).miesiace[0].netto;
  const okres = OKRES[d.staz];
  const odprawaBrutto = d.redukcja ? Math.min(d.brutto * ODPRAWA[d.staz], 15 * placaMinimalna(d.rok)) : 0;
  const odprawa = r2(odprawaBrutto - Math.round(odprawaBrutto * 0.12));
  const pensja = r2(nettoPensja * okres);
  const mk = (p: number, o: number, dop: number, z: number, bez: number): Wariant => ({ pensja: p, odprawa: o, doplata: dop, zasilek: z, razem: r2(p + o + dop + z), miesiaceBezZasilku: bez });
  // horyzont: okres wypowiedzenia + szukanie pracy (porozumienie od razu – cały ten czas bez pracy)
  const bezPracyPoroz = Math.round(okres + d.szukanie);
  const karencjaPoroz = !d.redukcja;
  return {
    nettoPensja, okres, odprawaBrutto,
    pracodawca: mk(pensja, odprawa, 0, zasilekNetto(d.rok, d.szukanie, false), 0),
    porozumienie: mk(0, odprawa, d.doplata, zasilekNetto(d.rok, bezPracyPoroz, karencjaPoroz), karencjaPoroz ? Math.min(3, bezPracyPoroz) : 0),
    pracownik: mk(pensja, 0, 0, 0, d.szukanie),
  };
}
