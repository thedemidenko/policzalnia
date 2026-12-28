// Pensja nauczyciela: stawka zasadnicza + wysługa + wychowawstwo + dodatek wiejski.
// Stawki 2026: rozporządzenie z 18.03.2026 (Dz.U. 2026 poz. 379). 2027: PROGNOZA (stawki 2026 +3%) do czasu nowego rozporządzenia.
// Wysługa: art. 33 KN (1% za rok, od 4. roku, maks. 20%). Wychowawstwo min. 300 zł: art. 34a. Dodatek wiejski 10%: art. 54 ust. 5.
// Godzina ponadwymiarowa: art. 35 ust. 3a–3b (stawka / pensum × 4,16 po zaokrągleniu do pełnych godzin).
import { r2 } from './format';
import { naReke } from './pierwsza-praca';

export type Stopien = 'poczatkujacy' | 'mianowany' | 'dyplomowany';
export const STAWKI_2026: Record<'mgr' | 'inne', Record<Stopien, number>> = {
  mgr: { poczatkujacy: 5308, mianowany: 5469, dyplomowany: 6397 },
  inne: { poczatkujacy: 5178, mianowany: 5311, dyplomowany: 5567 },
};
export const WZROST_2027 = 1.03;
export const KWOTA_BAZOWA = { 2026: 5597.86, 2027: 5765.8 } as const;
export const WSKAZNIK: Record<Stopien, number> = { poczatkujacy: 1.227696, mianowany: 1.44, dyplomowany: 1.84 };

export interface DaneN { stopien: Stopien; mgr: boolean; lata: number; wychowawca: boolean; wies: boolean; pensum?: number; do26?: boolean }
export interface PensjaN { zasadnicza: number; wysluga: number; wychowawstwo: number; wiejski: number; brutto: number; netto: number; godzina: number }

export const stawka = (rok: 2026 | 2027, s: Stopien, mgr: boolean): number => {
  const x = STAWKI_2026[mgr ? 'mgr' : 'inne'][s];
  return rok === 2026 ? x : Math.round(x * WZROST_2027);
};
export const procentWyslugi = (lata: number): number => (lata < 3 ? 0 : Math.min(20, Math.floor(lata)));
export const srednie = (rok: 2026 | 2027, s: Stopien): number => r2(KWOTA_BAZOWA[rok] * WSKAZNIK[s]);
/** pensum × 4,16; do pół godziny w dół, powyżej w górę */
export const godzinyMiesiaca = (pensum: number): number => { const g = r2(pensum * 4.16); return g - Math.floor(g) > 0.5 ? Math.ceil(g) : Math.floor(g); };

export function pensja(rok: 2026 | 2027, d: DaneN): PensjaN {
  const zasadnicza = stawka(rok, d.stopien, d.mgr);
  const wysluga = r2(zasadnicza * procentWyslugi(d.lata) / 100), wychowawstwo = d.wychowawca ? 300 : 0, wiejski = d.wies ? r2(zasadnicza * 0.1) : 0;
  const brutto = r2(zasadnicza + wysluga + wychowawstwo + wiejski);
  // koszty i składki jak na etacie; różnica lat to tylko stawka, nie podatki (PIT 2027 bez zmian)
  return { zasadnicza, wysluga, wychowawstwo, wiejski, brutto, netto: naReke(brutto, rok, { umowa: 'etat', do26: !!d.do26, pit2: true }), godzina: r2(zasadnicza / godzinyMiesiaca(d.pensum ?? 18)) };
}
