// Ulga na powrót – art. 21 ust. 1 pkt 152, ust. 39, 43, 44 ustawy o PIT (Dz.U. 2026 poz. 592): zwolnienie przychodu do 85 528 zł
// rocznie (limit wspólny z ulgą dla młodych, 4+ i dla seniorów) przez 4 kolejne lata – od roku przeniesienia miejsca zamieszkania
// do Polski albo od roku następnego (wybór podatnika). Tylko przeprowadzki po 31.12.2021. Koszty uzyskania przychodu i składki
// społeczne odlicza się tylko w części przypadającej na przychód opodatkowany (art. 22 ust. 3b, art. 26).
// Uproszczenie: etat ze stałą pensją, koszty 250 zł miesięcznie, składki 13,71% bez limitu 30-krotności, bez PPK.
import { pit, podatekSkala } from './ikze';
import { LIMIT_ULGI } from './wynagrodzenie';

const r2 = (n: number) => Math.round(n * 100) / 100;

/** Roczny podatek z etatu (n miesięcy pensji brutto) bez ulgi i z ulgą na powrót. */
export function podatekEtat(rok: number, brutto: number, miesiace: number) {
  const p = pit(rok);
  const przychod = r2(brutto * miesiace);
  const spoleczne = r2(przychod * 0.1371);
  const kup = 250 * miesiace;
  const bez = Math.round(podatekSkala(Math.round(Math.max(0, przychod - spoleczne - kup)), p));
  const zwolniony = Math.min(przychod, LIMIT_ULGI);
  const opod = r2(przychod - zwolniony);
  const udzial = przychod > 0 ? opod / przychod : 0;
  const doch = Math.max(0, opod - Math.min(kup, opod) - spoleczne * udzial);
  const z = Math.round(podatekSkala(Math.round(doch), p));
  return { przychod, zwolniony, bez, z, oszczednosc: bez - z };
}

export interface RokUlgi { rok: number; miesiace: number; oszczednosc: number }
export interface Wariant { start: number; lata: RokUlgi[]; suma: number }

/**
 * Dwa warianty ulgi przy przeprowadzce w danym roku i miesiącu (1–12), z pracą w Polsce od miesiąca przeprowadzki:
 * A – od roku przeprowadzki (pierwszy rok niepełny), B – od roku następnego (4 pełne lata).
 */
export function planUlgi(rokPrzeprowadzki: number, miesiac: number, brutto: number, rokStawek = 2026) {
  const wariant = (start: number): Wariant => {
    const lata = [0, 1, 2, 3].map((k) => {
      const rok = start + k;
      const miesiace = rok === rokPrzeprowadzki ? 13 - miesiac : 12;
      return { rok, miesiace, oszczednosc: podatekEtat(rokStawek, brutto, miesiace).oszczednosc };
    });
    return { start, lata, suma: lata.reduce((s, l) => s + l.oszczednosc, 0) };
  };
  return { od: wariant(rokPrzeprowadzki), nastepny: wariant(rokPrzeprowadzki + 1) };
}

export type Obywatelstwo = 'pl' | 'karta' | 'ue' | 'lista' | 'inne';
/** art. 21 ust. 43 pkt 3: obywatelstwo PL / Karta Polaka / UE-EOG-Szwajcaria albo zamieszkanie w kraju z listy (lub 5 lat w PL wcześniej). */
export function sprawdzWarunki(x: { rokPrzeprowadzki: number; latZaGranica: number; obywatelstwo: Obywatelstwo; wczesniej?: boolean }) {
  const powody: string[] = [];
  if (x.rokPrzeprowadzki <= 2021) powody.push('Ulga obejmuje tylko przeprowadzki do Polski po 31 grudnia 2021 r.');
  if (x.latZaGranica < 3) powody.push('Przez 3 pełne lata kalendarzowe przed rokiem powrotu (i od 1 stycznia do dnia przeprowadzki) miejsce zamieszkania musi być poza Polską.');
  if (x.obywatelstwo === 'inne') powody.push('Bez obywatelstwa polskiego, Karty Polaka lub obywatelstwa UE/EOG/Szwajcarii trzeba było mieszkać w UE, EOG, Szwajcarii, Wielkiej Brytanii, USA, Kanadzie, Australii, Japonii, Korei, Izraelu, Chile, Meksyku lub Nowej Zelandii albo wcześniej co najmniej 5 lat w Polsce.');
  if (x.wczesniej) powody.push('Z ulgi można skorzystać tylko raz – przy kolejnym powrocie już nie przysługuje.');
  return { ok: powody.length === 0, powody };
}
