// Podatek od umorzonego kredytu lub długu (osoba prywatna). Źródła: ustawa o PIT (Dz.U. 2026 poz. 592) art. 11 ust. 1, art. 20 ust. 1,
// art. 21 ust. 1 pkt 142, art. 27 ust. 1; rozporządzenie MF z 11.03.2022 (t.j. Dz.U. 2025 poz. 1672, zmiana Dz.U. 2026 poz. 1743) –
// zaniechanie poboru podatku do 31.12.2028 r.; NSA z 27.01.2026 (II FSK 531/23) – samo przedawnienie nie daje przychodu.
import { podatekSkala } from './kwota-wolna';

export const ZANIECHANIE_DO = '2028-12-31';
/** kredyt musi być udzielony przed tym dniem (§ 3 ust. 1 pkt 1 rozporządzenia) */
export const KREDYT_PRZED = '2015-01-15';

export type Umorzenie = 'hipoteka' | 'inny' | 'zwrot' | 'upadlosc' | 'przedawnienie';

export interface WynikUmorzenia { wolne: number; opodatkowane: number; podatek: number; stawki: '' | '12%' | '32%' | '12% i 32%' | 'kwota wolna' }

/**
 * @param kwota umorzona kwota (kapitał, odsetki, prowizje)
 * @param dochod pozostały dochód roczny na skali, po kosztach i składkach społecznych
 * @param udzial jaka część kredytu poszła na cele mieszkaniowe (0–1), tylko dla „hipoteka” (§ 1 ust. 3)
 */
export function podatekOdUmorzenia(rodzaj: Umorzenie, kwota: number, dochod: number, udzial = 1): WynikUmorzenia {
  const k = Math.max(0, kwota), d = Math.max(0, dochod);
  const u = rodzaj === 'inny' ? 0 : rodzaj === 'hipoteka' ? Math.min(1, Math.max(0, udzial)) : 1;
  const wolne = Math.round(k * u);
  const opodatkowane = Math.round(k) - wolne;
  const podatek = podatekSkala(d + opodatkowane) - podatekSkala(d);
  const stawki = !opodatkowane ? '' : !podatek ? 'kwota wolna' : d >= 120000 ? '32%' : d + opodatkowane > 120000 ? '12% i 32%' : '12%';
  return { wolne, opodatkowane, podatek, stawki };
}
