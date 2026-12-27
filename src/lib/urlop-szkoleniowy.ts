// Urlop szkoleniowy: art. 103¹–103⁵ KP (Dz.U. 2026 poz. 1245). 21 dni w ostatnim roku studiów, 6 dni na maturę, egzamin
// zawodowy i eksternistyczny; liczony w dniach pracy z grafiku. Zwrot dodatkowych świadczeń proporcjonalnie (art. 103⁵).
import { czyRoboczy, dodajDni } from './kalendarz';
import { r2 } from './format';

export const DNI_SZKOLENIOWE = { studia: 21, matura: 6, zawodowy: 6, eksternistyczny: 6 } as const;
export type CelNauki = keyof typeof DNI_SZKOLENIOWE;

/** Pierwszy dzień wolnego, gdy ostatnim ma być dzień egzaminu (praca od poniedziałku do piątku, bez świąt). */
export function poczatekUrlopu(egzamin: string, dni: number): string {
  let d = egzamin, zostalo = dni - (czyRoboczy(egzamin) ? 1 : 0), start = egzamin;
  while (zostalo > 0) { d = dodajDni(d, -1); if (czyRoboczy(d)) { zostalo--; start = d; } }
  return start;
}

/** Ile kosztów nauki oddać po odejściu: część za nieprzepracowane miesiące z umowy (najwyżej 36). */
export function zwrotKosztow(koszt: number, miesiaceUmowy: number, przepracowane: number): number {
  const m = Math.min(36, Math.max(0, miesiaceUmowy));
  return m ? r2(koszt * Math.max(0, 1 - Math.max(0, przepracowane) / m)) : 0;
}
