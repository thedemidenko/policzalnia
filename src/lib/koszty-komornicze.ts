// Koszty komornicze – ustawa o kosztach komorniczych (tekst jednolity Dz.U. 2024 poz. 377): art. 25 (opłaty stosunkowe
// 150–50 000 zł), art. 27 (10% wyegzekwowanej kwoty; 3%, gdy dłużnik zapłaci komornikowi w miesiąc od zawiadomienia),
// art. 28 (minimum: 150 zł – zapłata w miesiąc; 200 zł – z pensji, konta, wierzytelności, świadczeń albo zapłata po miesiącu;
// 300 zł – inaczej, np. z ruchomości, nieruchomości), art. 29 (umorzenie na wniosek wierzyciela – 5% pozostałej kwoty,
// 100 zł przed doręczeniem zawiadomienia dłużnikowi; 5% obciąża dłużnika, gdy spłacił lub zawarł porozumienie w miesiąc,
// 10% – gdy po miesiącu).
export type Sposob = 'miesiac' | 'pensja' | 'inny';
export const MIN: Record<Sposob, number> = { miesiac: 150, pensja: 200, inny: 300 };
export const MAX = 50000;
const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export function oplataEgzekucyjna(kwota: number, sposob: Sposob) {
  const proc = sposob === 'miesiac' ? 0.03 : 0.1;
  const wartosc = Math.ceil(Math.max(0, kwota) - 1e-9); // art. 21 ust. 5 – wartość świadczenia w górę do pełnego złotego
  const oplata = r2(Math.min(MAX, Math.max(MIN[sposob], wartosc * proc)));
  return { proc, oplata, razem: r2(kwota + oplata) };
}

/** Umorzenie na wniosek wierzyciela (art. 29 ust. 1–2, minimum 200 zł – art. 28 ust. 4). */
export type Umorzenie = 'przed' | 'wMiesiac' | 'poMiesiacu' | 'rezygnacja';
export function oplataUmorzenie(pozostalo: number, tryb: Umorzenie) {
  if (tryb === 'przed') return { oplata: 100, placi: 'wierzyciel' as const };
  const proc = tryb === 'poMiesiacu' ? 0.1 : 0.05;
  return { oplata: r2(Math.min(MAX, Math.max(200, Math.ceil(Math.max(0, pozostalo) - 1e-9) * proc))), placi: tryb === 'rezygnacja' ? ('wierzyciel' as const) : ('dłużnik' as const), proc };
}
