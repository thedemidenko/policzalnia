// Dodatkowe wynagrodzenie roczne („trzynastka”) w sferze budżetowej – ustawa z 12.12.1997 (tekst jednolity Dz.U. 2025 poz. 560):
// art. 4 – 8,5% sumy wynagrodzenia otrzymanego w roku (składniki jak do ekwiwalentu za urlop + wynagrodzenie za urlop;
// bez wynagrodzenia chorobowego i zasiłków); art. 2 – pełna po całym roku u pracodawcy, proporcjonalna po co najmniej
// 6 miesiącach (bez tego warunku m.in. przy emeryturze, urlopie rodzicielskim, likwidacji); art. 3 – utrata prawa
// (nieobecność nieusprawiedliwiona > 2 dni, nietrzeźwość, dyscyplinarka, wydalenie); art. 5 – wypłata do końca marca.
// Od trzynastki pobiera się składki ZUS (13,71%), zdrowotną (9%) i zaliczkę PIT (12% albo 32%).
const r2 = (n: number) => Math.round(n * 100) / 100;

export interface DaneTrzynastki {
  /** miesięczne wynagrodzenie brutto (składniki stałe + średnia zmiennych) */
  pensja: number;
  /** miesiące pracy u pracodawcy w roku (1–12) */
  miesiace: number;
  /** miesiące na zwolnieniu lekarskim lub zasiłku (wynagrodzenie chorobowe nie wchodzi do podstawy) */
  l4?: number;
  /** zachodzi wyjątek z art. 2 ust. 3 – trzynastka przysługuje mimo pracy krótszej niż 6 miesięcy */
  wyjatek?: boolean;
  /** utrata prawa z art. 3 */
  utrata?: boolean;
  /** zaliczka PIT 32% (dochód ponad 120 000 zł) */
  prog32?: boolean;
}

export function obliczTrzynastke(x: DaneTrzynastki) {
  const mies = Math.min(12, Math.max(0, x.miesiace));
  const l4 = Math.min(mies, Math.max(0, x.l4 ?? 0));
  const powod = x.utrata ? 'utrata' : mies < 6 && !x.wyjatek ? 'krotko' : null;
  const podstawa = r2(x.pensja * (mies - l4));
  const brutto = powod ? 0 : r2(podstawa * 0.085);
  const spoleczne = r2(brutto * 0.1371);
  const zdrowotna = r2((brutto - spoleczne) * 0.09);
  const pit = Math.round((brutto - spoleczne) * (x.prog32 ? 0.32 : 0.12));
  return { podstawa, brutto, spoleczne, zdrowotna, pit, netto: r2(brutto - spoleczne - zdrowotna - pit), powod };
}
