// Wypadek przy pracy i w drodze do pracy – ustawa wypadkowa (t.j. Dz.U. 2025 poz. 1644):
// art. 8–9 (zasiłek 100% od pierwszego dnia), art. 12 (20% przeciętnego wynagrodzenia za 1% uszczerbku), art. 14 (odszkodowanie dla rodziny).
// Kwoty od 1.04.2026 do 31.03.2027: obwieszczenie MRPiPS z 10.03.2026 (M.P. 2026 poz. 292). Wypadek w drodze: tylko 100% chorobowego (art. 92 KP,
// art. 11 ustawy zasiłkowej), bez jednorazowego odszkodowania z ZUS.
import { r2 } from './format';

export const ODSZKODOWANIE_2026 = {
  od: '2026-04-01', do: '2027-03-31',
  zaProcent: 1781,
  niesamodzielnosc: 31162,
  malzonekLubDziecko: 160264,
  innyCzlonek: 80132,
  kazdyKolejny: 31162,
} as const;

/** Odszkodowanie za stały lub długotrwały uszczerbek; niesamodzielnosc = całkowita niezdolność do pracy i do samodzielnej egzystencji. */
export function odszkodowanieZaUszczerbek(procent: number, niesamodzielnosc = false): number {
  const p = Math.min(100, Math.max(0, Math.round(procent)));
  return p * ODSZKODOWANIE_2026.zaProcent + (niesamodzielnosc ? ODSZKODOWANIE_2026.niesamodzielnosc : 0);
}

/** Odszkodowanie dla rodziny (art. 14): razem dla wszystkich uprawnionych. */
export function odszkodowanieDlaRodziny(x: { malzonek: boolean; dzieci: number; inni: number }): number {
  const o = ODSZKODOWANIE_2026;
  const dzieci = Math.max(0, Math.floor(x.dzieci)), inni = Math.max(0, Math.floor(x.inni));
  if (x.malzonek || dzieci > 0) {
    const dodatkoweDzieci = x.malzonek ? dzieci : dzieci - 1;
    return o.malzonekLubDziecko + dodatkoweDzieci * o.kazdyKolejny + inni * o.kazdyKolejny;
  }
  return inni === 0 ? 0 : o.innyCzlonek + (inni - 1) * o.kazdyKolejny;
}

/** Zasiłek przed podatkiem za podaną liczbę dni: po wypadku (100%) i przy zwykłej chorobie (80%); pracownik. */
export function zasilekPoWypadku(brutto: number, dni: number) {
  const dzien = r2(r2(brutto * (1 - 0.1371)) / 30);
  const d = Math.min(182, Math.max(0, Math.round(dni)));
  return { dni: d, wypadek: r2(dzien * d), choroba: r2(r2(dzien * 0.8) * d) };
}
