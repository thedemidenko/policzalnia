// Pierwsza praca: pierwsza (niepełna) wypłata, pełna pensja na rękę, urlop do końca roku i pierwszy dzień płatnego L4.
// Pensja za część miesiąca: § 12 rozporządzenia z 29.05.1996 (t.j. Dz.U. 2017 poz. 927) – stawka miesięczna minus stawka/godziny
// miesiąca × godziny nieprzepracowane (przy pracy pn.–pt. wychodzi proporcja dni roboczych). Termin: art. 85 § 2–3 KP.
// Urlop: art. 153 § 1 KP. L4: art. 4 ust. 1 i 3 ustawy zasiłkowej – po 30 dniach, absolwent do 90 dni od dyplomu od razu.
import { r2 } from './format';
import { czySwieto, dodajDni, dzienTygodnia } from './kalendarz';
import { zakres } from './dni-robocze';
import { obliczUrlop } from './urlop';
import { obliczMiesiac } from './wynagrodzenie';
import { obliczZlecenie } from './zlecenie';

export type Umowa = 'etat' | 'zlecenie' | 'student';
export interface DanePP { brutto: number; start: string; umowa: Umowa; do26: boolean; pit2?: boolean; absolwent?: boolean }
export interface WynikPP {
  dniPrzepracowane: number; dniMiesiaca: number;
  bruttoPierwsza: number; nettoPierwsza: number; nettoPelna: number;
  /** najpóźniejszy dzień wypłaty na etacie; na zleceniu termin wynika z umowy */
  termin: string | null;
  urlop: number | null; urlopZaRok: number | null; l4Od: string | null;
}

/** Najpóźniej 10. dzień następnego miesiąca, a gdy to dzień wolny – dzień wcześniejszy. */
export function terminWyplaty(start: string): string {
  const [r, m] = start.split('-').map(Number);
  let d = `${m === 12 ? r + 1 : r}-${String((m % 12) + 1).padStart(2, '0')}-10`;
  while ([0, 6].includes(dzienTygodnia(d)) || czySwieto(d)) d = dodajDni(d, -1);
  return d;
}

export function naReke(brutto: number, rok: number, d: Pick<DanePP, 'umowa' | 'do26' | 'pit2'>): number {
  const pit2 = d.pit2 ? 300 : 0;
  if (d.umowa === 'etat') return obliczMiesiac({ rok, brutto, pit2, zwolnienie: d.do26 ? 'mlodzi' : 'brak' }).netto;
  // zwolnienie ucznia i studenta ze składek kończy się z 26. urodzinami
  return obliczZlecenie({ rok, brutto, pit2, sytuacja: d.umowa === 'student' && d.do26 ? 'student' : 'brak', ulgaMlodych: d.do26 }).netto;
}

export function pierwszaPraca(d: DanePP): WynikPP {
  const [r, m] = d.start.split('-').map(Number), ostatni = new Date(Date.UTC(r, m, 0)).toISOString().slice(0, 10);
  const dniMiesiaca = zakres(`${d.start.slice(0, 8)}01`, ostatni).dniRobocze, dniPrzepracowane = zakres(d.start, ostatni).dniRobocze;
  const termin = terminWyplaty(d.start), rok = +termin.slice(0, 4);
  const bruttoPierwsza = r2((d.brutto * dniPrzepracowane) / dniMiesiaca), etat = d.umowa === 'etat';
  return {
    dniPrzepracowane, dniMiesiaca, bruttoPierwsza,
    nettoPierwsza: naReke(bruttoPierwsza, rok, d), nettoPelna: naReke(d.brutto, rok, d),
    termin: etat ? termin : null,
    urlop: etat ? obliczUrlop({ rok: r, tryb: 'pierwsza', od: d.start }).dni : null,
    urlopZaRok: etat ? 20 : null,
    l4Od: etat ? (d.absolwent ? d.start : dodajDni(d.start, 30)) : null,
  };
}
