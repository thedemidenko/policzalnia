// Najem prywatny – ryczałt od przychodów ewidencjonowanych (ustawa o ryczałcie, tekst jednolity Dz.U. 2025 poz. 843):
// art. 2 ust. 1a – najem poza działalnością tylko ryczałtem; art. 12 ust. 1 pkt 4 lit. a – 8,5% do 100 000 zł przychodu
// i 12,5% od nadwyżki; art. 12 ust. 6 – małżonkowie (wspólność) rozliczają po połowie, chyba że złożą oświadczenie
// o opodatkowaniu całości przez jednego z nich – wtedy próg 200 000 zł (ust. 13); art. 21 ust. 1 – wpłaty do 20. dnia
// następnego miesiąca (za grudzień do 20 stycznia), ust. 2 – PIT-28 od 15 lutego do 30 kwietnia.
// Podstawę i podatek zaokrągla się do pełnych złotych (art. 63 Ordynacji podatkowej).
export const PROG = 100000;

/** Ryczałt od rocznego (narastającego) przychodu jednej osoby przy danym progu. */
export function ryczaltNajem(przychod: number, prog = PROG): number {
  const p = Math.round(Math.max(0, przychod));
  return Math.round(Math.min(p, prog) * 0.085 + Math.max(0, p - prog) * 0.125);
}

export type Wlasnosc = 'sam' | 'malzonkowie' | 'jedenMalzonek';

export interface WynikNajmu {
  /** podatek łącznie za rok (wszystkie osoby) */
  podatek: number;
  /** podatek na osobę (przy rozliczeniu po połowie) */
  naOsobe: number;
  /** wpłaty miesięczne łącznie (wszystkie osoby), kolejno od stycznia */
  wplaty: number[];
  /** numer miesiąca (1–12), od którego część przychodu jest opodatkowana 12,5%, albo 0 */
  miesiac125: number;
  stawka: number;
}

/** Roczny ryczałt i miesięczne wpłaty przy stałym czynszu przez `miesiace` miesięcy (od stycznia). */
export function obliczNajem(czynsz: number, miesiace: number, wlasnosc: Wlasnosc): WynikNajmu {
  const osoby = wlasnosc === 'malzonkowie' ? 2 : 1;
  const prog = wlasnosc === 'jedenMalzonek' ? 2 * PROG : PROG;
  const wplaty: number[] = [];
  let zaplacone = 0, miesiac125 = 0;
  for (let m = 1; m <= 12; m++) {
    const narast = (Math.min(m, miesiace) * czynsz) / osoby;
    if (!miesiac125 && narast > prog) miesiac125 = m;
    const nalezny = ryczaltNajem(narast, prog) * osoby;
    wplaty.push(nalezny - zaplacone);
    zaplacone = nalezny;
  }
  const przychod = czynsz * miesiace;
  return { podatek: zaplacone, naOsobe: zaplacone / osoby, wplaty, miesiac125, stawka: przychod ? Math.round((zaplacone / przychod) * 1000) / 10 : 0 };
}
