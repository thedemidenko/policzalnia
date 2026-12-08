// Strony „X zł netto ile to brutto”: odwrócenie wyliczeń wynagrodzenia, zlecenia i dzieła (szukanie binarne po groszach).
import { bruttoZNetto, type DaneWynagrodzenia } from './wynagrodzenie';
import { obliczZlecenie, type DaneZlecenia } from './zlecenie';
import { obliczDzielo, type DaneDziela } from './dzielo';

export const KWOTY_NETTO = [4000, 4200, 4500, 5000, 5500, 6000, 6500, 7000, 7500, 8000, 9000, 10000, 12000, 15000];
export const adresNetto = (k: number) => `/praca/kalkulator-wynagrodzen/${k}-netto-ile-to-brutto/`;

const r2 = (x: number) => Math.round(x * 100) / 100;

/** Najmniejsze brutto (z dokładnością do grosza), przy którym f(brutto) ≥ netto; przy remisie – pełna złotówka. f musi być niemalejąca. */
export function odwroc(f: (brutto: number) => number, netto: number): number {
  if (!(netto > 0)) return 0;
  let lo = 0, hi = netto * 2 + 500;
  for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (f(r2(m)) >= netto) hi = m; else lo = m; }
  let b = Math.ceil(hi * 100) / 100;
  while (b > 0.01 && f(r2(b - 0.01)) >= netto) b = r2(b - 0.01);
  const pelna = Math.ceil(b);
  if (pelna !== b && f(pelna) === f(b)) return pelna;
  return r2(b);
}

export const bruttoEtat = (netto: number, x: Omit<DaneWynagrodzenia, 'brutto'>) => bruttoZNetto(netto, x);
export const bruttoZlecenie = (netto: number, x: Omit<DaneZlecenia, 'brutto'>) => odwroc((b) => obliczZlecenie({ ...x, brutto: b }).netto, netto);
export const bruttoDzielo = (netto: number, x: Omit<DaneDziela, 'brutto'>) => odwroc((b) => obliczDzielo({ ...x, brutto: b }).netto, netto);
