// Zwrot kosztów przy wcześniejszej spłacie kredytu konsumenckiego (art. 49 ustawy, Dz.U. 2025 poz. 1362) – metoda liniowa UOKiK:
// koszt / liczba dni umowy × liczba dni, o które skrócono umowę.
import { r2 } from './format';

const dni = (od: string, doDnia: string) => Math.round((Date.parse(doDnia) - Date.parse(od)) / 86400000);

export interface WynikZwrotu { dniUmowy: number; dniSkrocenia: number; udzial: number; zwrot: number }

/** Null, gdy daty są niepełne albo spłata nie wypada między startem a końcem umowy. */
export function zwrotLiniowy(koszt: number, od: string, koniec: string, splata: string): WynikZwrotu | null {
  if (![od, koniec, splata].every((s) => /^\d{4}-\d\d-\d\d$/.test(s ?? '')) || !(koszt > 0)) return null;
  const dniUmowy = dni(od, koniec), dniSkrocenia = dni(splata, koniec);
  if (dniUmowy <= 0 || dniSkrocenia <= 0 || dniSkrocenia > dniUmowy) return null;
  const udzial = dniSkrocenia / dniUmowy;
  return { dniUmowy, dniSkrocenia, udzial, zwrot: r2(koszt * udzial) };
}
