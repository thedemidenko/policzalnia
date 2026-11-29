// Podatek od sprzedaży nieruchomości (mieszkania, domu, działki, spółdzielczego prawa) – ustawa o PIT (Dz.U. 2026 poz. 592):
// art. 10 ust. 1 pkt 8 – opodatkowana sprzedaż przed upływem 5 lat od końca roku nabycia (wybudowania); ust. 5 – przy spadku
// liczy się od nabycia przez spadkodawcę; art. 19 – przychód = cena z umowy minus koszty odpłatnego zbycia; art. 22 ust. 6c
// – koszty: cena nabycia i udokumentowane nakłady; ust. 6d – przy spadku i darowiźnie: nakłady, podatek od spadków
// i darowizn, przy spadku także koszty nabycia poniesione przez spadkodawcę; art. 30e – 19% dochodu, PIT-39; art. 21 ust. 1
// pkt 131 – ulga mieszkaniowa: zwolniona część dochodu = dochód × wydatki na własne cele mieszkaniowe / przychód
// (wydatki do wysokości przychodu, w ciągu 3 lat od końca roku sprzedaży).
const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
export type Nabycie = 'kupno' | 'spadek' | 'darowizna';

export interface DaneSprzedazy {
  cena: number;
  /** koszty sprzedaży po stronie sprzedającego: pośrednik, notariusz, wycena */
  kosztyZbycia?: number;
  nabycie: Nabycie;
  /** rok nabycia (przy spadku – rok nabycia przez spadkodawcę) */
  rokNabycia: number;
  rokSprzedazy: number;
  /** cena zakupu z kosztami (przy spadku – koszty poniesione przez spadkodawcę) */
  kosztNabycia?: number;
  /** udokumentowane nakłady zwiększające wartość (remont, modernizacja) */
  naklady?: number;
  /** zapłacony podatek od spadków i darowizn przypadający na sprzedawaną nieruchomość */
  podatekSD?: number;
  /** wydatki na własne cele mieszkaniowe w ciągu 3 lat */
  wydatkiMieszkaniowe?: number;
}

export interface WynikSprzedazy {
  /** sprzedaż po 5 latach – bez podatku */
  poPieciuLatach: boolean;
  /** pierwszy rok, w którym sprzedaż jest wolna od podatku */
  rokBezPodatku: number;
  przychod: number;
  koszty: number;
  dochod: number;
  /** część dochodu zwolniona ulgą mieszkaniową */
  zwolniony: number;
  podstawa: number;
  podatek: number;
  /** wydatki mieszkaniowe potrzebne, żeby nie płacić podatku */
  wydatkiNaZero: number;
}

export function obliczSprzedaz(x: DaneSprzedazy): WynikSprzedazy {
  const rokBezPodatku = x.rokNabycia + 6;
  const przychod = r2(Math.max(0, x.cena - (x.kosztyZbycia ?? 0)));
  const naklady = Math.max(0, x.naklady ?? 0), sd = Math.max(0, x.podatekSD ?? 0), nab = Math.max(0, x.kosztNabycia ?? 0);
  const koszty = r2(x.nabycie === 'kupno' ? nab + naklady : x.nabycie === 'spadek' ? nab + naklady + sd : naklady + sd);
  const dochod = r2(Math.max(0, przychod - koszty));
  const poPieciuLatach = x.rokSprzedazy >= rokBezPodatku;
  if (poPieciuLatach) return { poPieciuLatach, rokBezPodatku, przychod, koszty, dochod, zwolniony: dochod, podstawa: 0, podatek: 0, wydatkiNaZero: 0 };
  const wydatki = Math.min(Math.max(0, x.wydatkiMieszkaniowe ?? 0), przychod);
  const zwolniony = przychod > 0 ? r2((dochod * wydatki) / przychod) : 0;
  const podstawa = Math.round(dochod - zwolniony);
  return { poPieciuLatach, rokBezPodatku, przychod, koszty, dochod, zwolniony, podstawa, podatek: Math.round(podstawa * 0.19), wydatkiNaZero: przychod };
}
