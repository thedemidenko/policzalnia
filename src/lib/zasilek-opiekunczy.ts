// Zasiłek opiekuńczy – ustawa o świadczeniach pieniężnych z ubezpieczenia społecznego w razie choroby i macierzyństwa
// (tekst jednolity Dz.U. 2026 poz. 854): art. 32 (na kogo), art. 33 (limity 60 / 30 / 14 dni w roku, wspólne bez względu na
// liczbę uprawnionych i dzieci), art. 34 (inny domownik), art. 35 (80% podstawy, za każdy dzień – także wolny, art. 11 ust. 4),
// art. 36 i 47 (podstawa jak przy chorobowym: przeciętne wynagrodzenie z 12 mies. po odliczeniu 13,71%), art. 48 (zlecenie, JDG).
// Brak okresu wyczekiwania – art. 4 dotyczy tylko zasiłku chorobowego.
// Pensja za ten czas: § 11 ust. 2 rozporządzenia MPiPS z 29.05.1996 (Dz.U. 2017 poz. 927) – 1/30 stawki za każdy dzień zasiłku.
import { r2 } from './format';
import { obliczMiesiac } from './wynagrodzenie';

export type Opieka = 'dziecko' | 'niepelnosprawne' | 'rodzina';
export type FormaOpieki = 'uop' | 'zlecenie' | 'jdg';

/** dziecko – zdrowe do 8 lat (zamknięty żłobek, przedszkole, szkoła, choroba niani, poród lub choroba drugiego rodzica)
 *  albo chore do 14 lat; niepelnosprawne – dziecko z orzeczeniem do 18 lat; rodzina – inny chory członek rodziny. */
export const LIMITY: Record<Opieka, number> = { dziecko: 60, niepelnosprawne: 30, rodzina: 14 };
export const SKLADKI = 0.1371;

export type Wykorzystane = Partial<Record<Opieka, number>>;

/** Ile dni zasiłku zostało w roku w danej kategorii (art. 33). Limity są wspólne dla obojga rodziców i wszystkich dzieci.
 *  Gdy opieka dotyczy wyłącznie dzieci z orzeczeniem 14–18 lat i innych członków rodziny – łącznie najwyżej 30 dni
 *  (ZUS stosuje to, gdy nie ma się dzieci poniżej 14 lat). */
export function dniWolneWLimicie(opieka: Opieka, wyk: Wykorzystane = {}, dzieciDo14 = true): number {
  const d = wyk.dziecko ?? 0, n = wyk.niepelnosprawne ?? 0, r = wyk.rodzina ?? 0;
  let wolne = Math.min(LIMITY[opieka] - (wyk[opieka] ?? 0), 60 - d - n - r);
  if (opieka !== 'dziecko' && !dzieciDo14 && d === 0) wolne = Math.min(wolne, 30 - n - r);
  return Math.max(0, wolne);
}

/** Dni kalendarzowe od–do włącznie (zasiłek przysługuje także za weekendy i święta). */
export function dniKalendarzowe(od: string, doDnia: string): { dni: number; weekendowe: number } {
  const a = new Date(`${od}T12:00:00Z`), b = new Date(`${doDnia}T12:00:00Z`);
  if (Number.isNaN(+a) || Number.isNaN(+b) || b < a) return { dni: 0, weekendowe: 0 };
  let dni = 0, weekendowe = 0;
  for (const d = new Date(a); d <= b; d.setUTCDate(d.getUTCDate() + 1)) {
    dni++;
    const w = d.getUTCDay();
    if (w === 0 || w === 6) weekendowe++;
  }
  return { dni, weekendowe };
}

export interface DaneOpiekunczego {
  forma: FormaOpieki;
  /** UoP: przeciętne wynagrodzenie brutto z 12 miesięcy (i stała pensja); zlecenie: przeciętny przychód; JDG: podstawa składki chorobowej */
  brutto: number;
  dni: number;
  opieka: Opieka;
  wykorzystane?: Wykorzystane;
  dzieciDo14?: boolean;
  /** rok – do porównania pensji na rękę */
  rok?: number;
}

export interface WynikOpiekunczego {
  podstawa: number;
  stawkaDzienna: number;
  dniPlatne: number;
  dniPonadLimit: number;
  wolneWLimicie: number;
  zasilek: number;
  zaliczka: number;
  netto: number;
  /** UoP: o ile spada pensja brutto (1/30 za każdy dzień zasiłku) */
  potraceniePensji?: number;
  /** UoP: ile mniej na rękę niż przy normalnej pracy (pensja pomniejszona + zasiłek netto vs pełna pensja) */
  strataNetto?: number;
}

export function obliczZasilekOpiekunczy(x: DaneOpiekunczego): WynikOpiekunczego {
  const podstawa = r2(x.brutto * (1 - SKLADKI));
  const stawkaDzienna = r2(r2(podstawa / 30) * 0.8);
  const wolneWLimicie = dniWolneWLimicie(x.opieka, x.wykorzystane, x.dzieciDo14 ?? true);
  const dni = Math.max(0, Math.floor(x.dni));
  const dniPlatne = Math.min(dni, wolneWLimicie);
  const zasilek = r2(stawkaDzienna * dniPlatne);
  const zaliczka = Math.round(zasilek * 0.12);
  const wynik: WynikOpiekunczego = {
    podstawa, stawkaDzienna, dniPlatne, dniPonadLimit: dni - dniPlatne, wolneWLimicie, zasilek, zaliczka, netto: r2(zasilek - zaliczka),
  };
  if (x.forma === 'uop' && x.brutto > 0) {
    const rok = x.rok ?? 2026;
    const dzienPensji = x.brutto / 30;
    wynik.potraceniePensji = r2(dzienPensji * dni);
    // miesiąc po miesiącu (po 30 dni) – pensja pomniejszona i zasiłek za te dni; dni ponad limit to nieobecność bez zasiłku,
    // też potrącana z pensji
    const pelne = obliczMiesiac({ rok, brutto: x.brutto, pit2: 300 }).netto;
    let strata = 0, zostaloPlatnych = dniPlatne;
    for (let reszta = dni; reszta > 0; reszta -= 30) {
      const w = Math.min(30, reszta), p = Math.min(w, zostaloPlatnych);
      zostaloPlatnych -= p;
      const pensja = Math.max(0, r2(x.brutto - dzienPensji * w));
      const z = r2(stawkaDzienna * p);
      const nettoMiesiaca = (pensja > 0 ? obliczMiesiac({ rok, brutto: pensja, pit2: 300 }).netto : 0) + z - Math.round(z * 0.12);
      strata += pelne - nettoMiesiaca;
    }
    wynik.strataNetto = r2(strata);
  }
  return wynik;
}
