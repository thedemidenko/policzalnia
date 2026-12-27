// Zwrot kaucji mieszkaniowej: art. 6 ust. 1, 3 i 4, art. 19a, 19e, 19f i 19j ustawy o ochronie praw lokatorów
// (Dz.U. 2023 poz. 725); odsetki za opóźnienie – art. 481 KC.
import { r2 } from './format';
import { obliczOdsetki } from './odsetki';
import { dodajMiesiace } from './okresy-miesiace';

export type RodzajNajmu = 'zwykly' | 'okazjonalny' | 'instytucjonalny';
export const LIMIT_KAUCJI: Record<RodzajNajmu, number> = { zwykly: 12, okazjonalny: 6, instytucjonalny: 6 };

export interface DaneKaucji { wplacona: number; czynszPoczatek: number; czynszTeraz: number; potracenia?: number; wyprowadzka?: string; dzien?: string }

/** Kwota po waloryzacji: czynsz z dnia zwrotu × krotność z dnia wpłaty, nie mniej niż wpłata. */
export function zwaloryzowana(wplacona: number, czynszPoczatek: number, czynszTeraz: number): number {
  if (!(czynszPoczatek > 0) || !(czynszTeraz > 0)) return r2(wplacona);
  return Math.max(r2(wplacona), r2((wplacona / czynszPoczatek) * czynszTeraz));
}

export function zwrotKaucji(d: DaneKaucji) {
  const pelna = zwaloryzowana(d.wplacona, d.czynszPoczatek, d.czynszTeraz);
  const doZwrotu = Math.max(0, r2(pelna - (d.potracenia ?? 0)));
  const termin = d.wyprowadzka ? dodajMiesiace(d.wyprowadzka, 1) : '';
  const poTerminie = !!termin && !!d.dzien && d.dzien > termin;
  const odsetki = poTerminie && doZwrotu > 0 ? obliczOdsetki(doZwrotu, termin, d.dzien!, 'opoznienie').odsetki : 0;
  return { pelna, doZwrotu, termin, poTerminie, odsetki, razem: r2(doZwrotu + odsetki) };
}
