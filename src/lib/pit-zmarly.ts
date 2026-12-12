// Rozliczenie wdowy lub wdowca ze zmarłym małżonkiem (art. 6a ustawy o PIT): żyjący małżonek może złożyć wniosek
// o łączne opodatkowanie, jeśli w roku podatkowym pozostawał w związku małżeńskim i we wspólności majątkowej, a małżonek
// zmarł w trakcie roku albo po jego końcu, przed złożeniem zeznania. Podatek liczy się jak przy wspólnym rozliczeniu
// (art. 6 ust. 2): 2 × podatek od połowy łącznych dochodów. Zmarły: pensja z etatu przez część roku albo emerytura.
import { obliczWspolne, type Osoba, type WynikWR } from './wspolne-rozliczenie';
import { obliczRok } from './wynagrodzenie';

export interface DaneZmarly {
  rok: number;
  /** pensja brutto żyjącego małżonka (etat przez cały rok) */
  brutto: number;
  zmarly: { rodzaj: 'etat' | 'emerytura'; brutto: number; miesiecy: number };
  dzieci?: number;
}

/** Przychód, koszty, składki i zaliczki z części roku (do miesiąca śmierci). */
export function dochodZmarlego(rok: number, z: DaneZmarly['zmarly']): Osoba {
  const m = Math.max(0, Math.min(12, Math.floor(z.miesiecy)));
  if (z.rodzaj === 'emerytura') {
    // emerytura z ZUS: bez kosztów i składek społecznych; zaliczka 12% minus 300 zł kwoty zmniejszającej (PIT-2 w ZUS)
    const zal = Math.max(0, Math.round(Math.round(z.brutto) * 0.12 - 300));
    return { przychod: z.brutto * m, zdrowotna: Math.round(z.brutto * 0.09 * 100) / 100 * m, zaliczki: zal * m };
  }
  const r = obliczRok({ rok, brutto: z.brutto, pit2: 300 }).miesiace.slice(0, m);
  const s = (k: 'brutto' | 'koszty' | 'spoleczne' | 'zdrowotna' | 'zaliczka') => r.reduce((a, x) => a + x[k], 0);
  return { przychod: s('brutto'), koszty: s('koszty'), spoleczne: s('spoleczne'), zdrowotna: s('zdrowotna'), zaliczki: s('zaliczka') };
}

export function wdowaPit(x: DaneZmarly): WynikWR {
  const r = obliczRok({ rok: x.rok, brutto: x.brutto, pit2: 300 });
  const a: Osoba = { przychod: r.suma.brutto, koszty: r.suma.koszty, spoleczne: r.suma.spoleczne, zdrowotna: r.suma.zdrowotna, zaliczki: r.suma.zaliczka };
  return obliczWspolne({ rok: x.rok, tryb: 'malzonkowie', a, b: dochodZmarlego(x.rok, x.zmarly), dzieci: x.dzieci ?? 0 });
}
