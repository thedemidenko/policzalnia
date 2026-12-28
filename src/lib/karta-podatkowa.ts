// Karta podatkowa: miesięczne stawki 2026 i 2027 (cz. I i V tabeli) w src/data/karta-podatkowa.json.
// Obniżki: art. 27 ustawy o ryczałcie (t.j. Dz.U. 2025 poz. 843) – 20% (60+ lub niepełnosprawność, bez pracowników),
// 80% (pełny etat, tylko cz. I, nie łączy się z innymi). Odliczenie 19% składki zdrowotnej – art. 31 ust. 1.
// Zdrowotna: 9% płacy minimalnej z 1 stycznia (art. 81 ust. 2z); zwolnienia – art. 82 ust. 8 i 9 ustawy zdrowotnej.
import dane from '../data/karta-podatkowa.json';
import { r2 } from './format';
import { pit, podatekSkala } from './ikze';
import { placaMinimalna } from './wynagrodzenie';

export interface Usluga { id: string; n: string; s27: number[][]; s26: number[][] }
export const USLUGI = dane.uslugi as Usluga[];
export const TAXI = dane.taxi as Usluga[];
export const POPULARNE = ['86', '87', '88', '89', '70', '75', '27', '44', '50', '30', '90a', '92', '19', '24', 'taxi'];
export const usluga = (id: string): Usluga | undefined => [...USLUGI, ...TAXI].find((u) => u.id === id);
export const jestTaxi = (id: string) => id.startsWith('taxi');

export type Ulga = 'brak' | 'wiek' | 'etat';
export interface DaneKarty { id: string; miejsce: number; pracownicy: number; ulga: Ulga; zdrowotna: boolean }
export interface WynikKarty { stawka: number; poObnizce: number; odliczenie: number; podatek: number; zdrowotna: number; razem: number; rok: number; obnizka: number }

export const zdrowotnaKarta = (rok: number): number => r2(placaMinimalna(rok) * 0.09);

export function karta(x: DaneKarty, rok: 2026 | 2027 = 2027): WynikKarty | null {
  const u = usluga(x.id), stawka = u?.[rok === 2027 ? 's27' : 's26'][x.pracownicy]?.[x.miejsce];
  if (!stawka) return null;
  const obnizka = x.pracownicy > 0 ? 0 : x.ulga === 'etat' && !jestTaxi(x.id) ? 0.8 : x.ulga === 'wiek' ? 0.2 : 0;
  const poObnizce = r2(stawka * (1 - obnizka));
  const zdrowotna = x.zdrowotna ? zdrowotnaKarta(rok) : 0;
  const odliczenie = Math.min(poObnizce, r2(zdrowotna * 0.19));
  const podatek = r2(poObnizce - odliczenie);
  const razem = r2(podatek + zdrowotna);
  return { stawka, poObnizce, odliczenie, podatek, zdrowotna, razem, rok: r2(razem * 12), obnizka };
}

/** Roczny dochód (po kosztach i składkach społecznych), od którego karta jest tańsza niż skala (podatek + zdrowotna).
 *  Na skali zdrowotną płaci się zawsze: zwolnienia z art. 82 ust. 8 i 9 dotyczą tylko karty. */
export function progSkala(w: WynikKarty, rok: 2026 | 2027 = 2027): number {
  const p = pit(rok), min = zdrowotnaKarta(rok) * 12;
  const skala = (d: number) => podatekSkala(d, p) + Math.max(min, d * 0.09);
  if (w.rok <= skala(0)) return 0;
  let a = 0, b = 1000000;
  while (b - a > 0.5) { const m = (a + b) / 2; if (skala(m) > w.rok) b = m; else a = m; }
  return Math.round(b);
}
