// Zaświadczenie o dochodach z urzędu skarbowego: który dokument, opłata i termin.
// Podstawy: Ordynacja podatkowa art. 12 i 306a (7 dni), ustawa o opłacie skarbowej art. 2 ust. 1 pkt 1 i załącznik
// (17 zł zaświadczenie, 17 zł pełnomocnictwo; rodzina zwolniona), formularz wniosku MF (od 15 lutego, po złożeniu PIT).
import { dodajDni, terminRoboczy } from './kalendarz';

export type Cel = 'stypendium' | 'swiadczenia' | 'krus' | 'alimenty' | 'bank' | 'zagranica' | 'inny';
export type Pelnomocnik = 'sam' | 'rodzina' | 'obcy';

export const OPLATA = 17;
export const DNI = 7;

/** Cele zwolnione z opłaty skarbowej (art. 2 ust. 1 pkt 1 lit. a, b, c, g). */
export const ZWOLNIONE: Record<Cel, boolean> = {
  stypendium: true, swiadczenia: true, krus: true, alimenty: true, bank: false, zagranica: false, inny: false,
};

export interface Wejscie {
  cel: Cel;
  /** rok podatkowy, którego dotyczy zaświadczenie */
  rok: number;
  kto: Pelnomocnik;
  /** dzień złożenia wniosku (ISO) */
  data: string;
}

export interface Wynik {
  /** pierwszy dzień, w którym wniosek ma sens (ISO) */
  odKiedy: string;
  zaWczesnie: boolean;
  /** dzień, od którego liczymy 7 dni (ISO) */
  zlozenie: string;
  /** ostatni dzień na wydanie zaświadczenia albo odmowę (ISO) */
  termin: string;
  zwolnione: boolean;
  oplata: number;
  oplataPelnomocnictwa: number;
  razem: number;
}

export function terminZaswiadczenia(zlozenie: string): string {
  return terminRoboczy(dodajDni(zlozenie, DNI));
}

export function zaswiadczenie(w: Wejscie): Wynik {
  const odKiedy = `${w.rok + 1}-02-15`;
  const zaWczesnie = w.data < odKiedy;
  const zlozenie = zaWczesnie ? odKiedy : w.data;
  const zwolnione = ZWOLNIONE[w.cel];
  const oplata = zwolnione ? 0 : OPLATA;
  const oplataPelnomocnictwa = w.kto === 'obcy' && !zwolnione ? OPLATA : 0;
  return { odKiedy, zaWczesnie, zlozenie, termin: terminZaswiadczenia(zlozenie), zwolnione, oplata, oplataPelnomocnictwa, razem: oplata + oplataPelnomocnictwa };
}
