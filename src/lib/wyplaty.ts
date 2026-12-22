// Terminy wypłat świadczeń z ZUS. Stałe dni miesiąca i zasada „wcześniej, nie później” – komunikat ZUS z 27.02.2026
// (emerytury i renty: 1., 6., 10., 15., 20. i 25.; w dzień wolny – ostatni dzień roboczy przed terminem) oraz strona ZUS
// o programie Aktywny Rodzic (żłobek – 20. dnia, pozostałe – ostatni dzień roboczy miesiąca, za miesiąc poprzedni).
// 800 plus: 2., 4., 7., 9., 12., 14., 16., 18., 20. i 22. – harmonogram ZUS podawany przez media; ustawa nie wyznacza dnia.
import { czyRoboczy, czySwieto, dodajDni, dzienTygodnia } from './kalendarz';

export const ROK_WYPLAT = 2027;
export const DNI_EMERYTURA = [1, 6, 10, 15, 20, 25];
export const DNI_800 = [2, 4, 7, 9, 12, 14, 16, 18, 20, 22];
export type Rodzaj = 'emerytura' | '800' | 'rodzic' | 'zlobek';
export interface Swiadczenie { nazwa: string; dni: number[]; krotko: string }
/** dni: 0 = ostatni dzień roboczy miesiąca */
export const SWIADCZENIA: Record<Rodzaj, Swiadczenie> = {
  '800': { nazwa: '800 plus', dni: DNI_800, krotko: '800 plus' },
  emerytura: { nazwa: 'emerytura lub renta z ZUS', dni: DNI_EMERYTURA, krotko: 'Emerytura lub renta' },
  rodzic: { nazwa: 'Aktywny rodzic – „babciowe” i aktywnie w domu', dni: [0], krotko: 'Aktywny rodzic' },
  zlobek: { nazwa: 'Aktywny rodzic – dopłata do żłobka', dni: [20], krotko: 'Aktywnie w żłobku' },
};
export interface Wyplata { termin: string; przelew: string; wczesniej: boolean; powod?: string }

/** Termin w sobotę, niedzielę lub święto → ostatni dzień roboczy przed nim. */
export function roboczyPrzed(iso: string): string {
  let d = iso;
  while (!czyRoboczy(d)) d = dodajDni(d, -1);
  return d;
}
const p2 = (n: number) => String(n).padStart(2, '0');
export function wyplata(rok: number, miesiac: number, dzien: number): Wyplata {
  const ostatni = new Date(Date.UTC(rok, miesiac, 0)).getUTCDate();
  const termin = `${rok}-${p2(miesiac)}-${p2(dzien || ostatni)}`, przelew = roboczyPrzed(termin);
  if (!dzien) return { termin: przelew, przelew, wczesniej: false };
  const wczesniej = przelew !== termin;
  return { termin, przelew, wczesniej, powod: wczesniej ? czySwieto(termin) ?? (dzienTygodnia(termin) === 6 ? 'sobota' : 'niedziela') : undefined };
}
/** Dwanaście wypłat roku dla jednego stałego dnia. */
export const rokWyplat = (dzien: number, rok = ROK_WYPLAT) => Array.from({ length: 12 }, (_, i) => wyplata(rok, i + 1, dzien));
/** Najbliższa wypłata od daty `dzis` (włącznie). */
export function najblizsza(dzien: number, dzis: string): Wyplata {
  let r = +dzis.slice(0, 4), m = +dzis.slice(5, 7);
  for (;;) {
    const w = wyplata(r, m, dzien);
    if (w.przelew >= dzis) return w;
    if (++m > 12) { m = 1; r++; }
  }
}
export const ilePrzesunietych = (dni: number[], rok = ROK_WYPLAT) => dni.reduce((s, d) => s + rokWyplat(d, rok).filter((w) => w.wczesniej).length, 0);
