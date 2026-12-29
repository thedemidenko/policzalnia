// Zwolnienie dyscyplinarne (art. 52 KP, Dz.U. 2026 poz. 1245): miesiąc na decyzję pracodawcy (art. 52 § 2), 21 dni na pozew
// (art. 264 § 2), odszkodowanie = wynagrodzenie za okres wypowiedzenia z art. 36, a przy umowie na czas określony za czas do jej
// końca, najwyżej za okres wypowiedzenia (art. 58). Dwa tygodnie liczymy jako 2/52 rocznej pensji, dni do końca umowy jako 1/30
// miesiąca – to przybliżenia. Końca 21 dni nie przesuwamy na dzień roboczy: wcześniejsza data jest zawsze bezpieczna.
import { dodajDni } from './kalendarz';
import { dodajMiesiace, dniMiedzy } from './daty';

export type Staz = 'do6m' | 'do3l' | 'od3l';
export interface Dane { pismo: string; wiedza?: string; staz: Staz; brutto: number; koniecUmowy?: string }

/** Wynagrodzenie za okres wypowiedzenia: 2 tygodnie, 1 albo 3 miesiące. */
export const zaWypowiedzenie = (brutto: number, s: Staz) => (s === 'do6m' ? (brutto * 12 * 2) / 52 : s === 'do3l' ? brutto : brutto * 3);

export function dyscyplinarka(x: Dane) {
  const granica = x.wiedza ? dodajMiesiace(x.wiedza, 1) : null;
  const pelne = zaWypowiedzenie(x.brutto, x.staz);
  const doKonca = x.koniecUmowy ? (x.brutto * Math.max(0, dniMiedzy(x.pismo, x.koniecUmowy))) / 30 : Infinity;
  return { pozewDo: dodajDni(x.pismo, 21), granica, spoznione: !!granica && x.pismo > granica, odszkodowanie: Math.min(pelne, doKonca) };
}
