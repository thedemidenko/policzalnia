// Podwyżki w budżetówce 2027: wskaźnik 103,0% i kwoty bazowe – art. 9 ust. 1 ustawy budżetowej na 2027 r. (druk 3150);
// termin i wyrównanie – art. 8 ust. 1 ustawy z 23.12.1999 (t.j. Dz.U. 2024 poz. 1356).
// Samorząd: brak podwyżki z mocy prawa; stawki minimalne Dz.U. 2026 poz. 246, projekt RD364 na 2027 r.
import { r2 } from './format';
import { naReke } from './pierwsza-praca';
import { placaMinimalna } from './wynagrodzenie';

export type Grupa = 'cywilna' | 'inna' | 'samorzad' | 'mundur';
export const WSKAZNIK_2027 = 1.03;
export const KWOTY_BAZOWE = {
  cywilna: { 2022: 2031.96, 2023: 2190.45, 2024: 2628.54, 2025: 2759.97, 2026: 2842.77, 2027: 2928.05 },
  mundur: { 2026: 2259.01, 2027: 2326.78 },
  sluzbaCelna: { 2026: 2522.68, 2027: 2598.36 },
  kierownicze: { 2026: 1935.26, 2027: 1993.32 },
} as const;
/** minimalna pensja zasadnicza w kategoriach I–XX od 1.01.2026 (zał. nr 3) */
export const SAMORZAD_2026 = [4806, 4830, 4850, 4870, 4890, 4910, 4940, 4970, 5000, 5030, 5060, 5090, 5200, 5310, 5410, 5630, 5850, 6070, 6400, 6750];

/** żołnierz/funkcjonariusz: bez składek społecznych, 9% zdrowotnej, koszty 250 zł, PIT-2; I próg podatkowy */
export const nettoMundur = (brutto: number): number => r2(brutto - r2(brutto * 0.09) - Math.max(0, Math.round(Math.max(0, Math.round(brutto - 250)) * 0.12 - 300)));

export interface WynikB { teraz: number; po: number; roznica: number; nettoTeraz: number; nettoPo: number; wyrownanie: number; pewne: boolean; ponizejMinimalnej: boolean }
export function podwyzka(brutto: number, grupa: Grupa): WynikB {
  const min = placaMinimalna(2027), po = Math.max(r2(brutto * WSKAZNIK_2027), grupa === 'mundur' ? 0 : min);
  const n = (b: number, rok: number) => (grupa === 'mundur' ? nettoMundur(b) : naReke(b, rok, { umowa: 'etat', do26: false, pit2: true }));
  const roznica = r2(po - brutto);
  return { teraz: brutto, po, roznica, nettoTeraz: n(brutto, 2026), nettoPo: n(po, 2027), wyrownanie: r2(3 * roznica), pewne: grupa === 'cywilna' || grupa === 'mundur', ponizejMinimalnej: grupa !== 'mundur' && brutto < min };
}
