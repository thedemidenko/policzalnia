// Koszty rozwodu i separacji – liczone z perspektywy osoby, która składa pozew.
// Ustawa o kosztach sądowych w sprawach cywilnych (Dz.U. 2025 poz. 1228): art. 26 ust. 1 (600 zł od pozwu o rozwód i separację),
// art. 26 ust. 2 (w wyroku: opłata stosunkowa od alimentów na małżonka, opłata jak od wniosku o podział majątku i jak od pozwu
// o eksmisję), art. 27 pkt 11 (200 zł – opróżnienie lokalu), art. 37 pkt 3 (100 zł – separacja na zgodne żądanie), art. 38 (podział
// majątku 1000 zł, zgodny projekt 300 zł), art. 18 ust. 2 (apelacja jak pozew), art. 25b ust. 1 (uzasadnienie 100 zł),
// art. 79 ust. 1 pkt 3 lit. b (zwrot połowy opłaty przy rozwodzie/separacji bez orzekania o winie na zgodny wniosek).
// Mediator: rozporządzenie MS z 12.02.2026 (Dz.U. 2026 poz. 170) – § 2 ust. 2: 300 zł pierwsze posiedzenie, 200 zł kolejne, max 900 zł;
// § 2 ust. 1: sprawy majątkowe 2% WPS (min 300, max 4000; ponad 200 000 zł – 4000 + 1% nadwyżki, max 8000).
// Stawki minimalne adwokackie (Dz.U. 2026 poz. 215): § 2 (od wartości), § 4 ust. 1 pkt 1 (rozwód 720 zł), pkt 8 (podział od wartości
// udziału, przy zgodnym wniosku 50%), § 4 ust. 2 (rozwód obejmuje roszczenia łączne poza art. 58 § 2 i 3 KRO).
import { oplataSadowa } from './oplata-sadowa';

export type Sprawa = 'rozwod' | 'separacja' | 'separacja-zgodna';
export type Tryb = 'bez-winy' | 'wina';
export type Podzial = 'brak' | 'w-wyroku' | 'osobno';

export interface DaneRozwodu {
  sprawa: Sprawa;
  tryb: Tryb;
  podzial: Podzial;
  podzialZgodny: boolean;
  majatek: number; // wartość całego majątku wspólnego do podziału
  alimentyMalzonek: number; // miesięcznie, 0 = brak
  eksmisja: boolean;
  mediacjaPosiedzen: number; // 0 = bez mediacji
  uzasadnienie: boolean;
  apelacja: boolean;
  pelnomocnik: number; // honorarium z umowy
}

export const OPLATA_ROZWOD = 600;
export const OPLATA_SEPARACJA_ZGODNA = 100;
export const OPLATA_PODZIAL = 1000;
export const OPLATA_PODZIAL_ZGODNY = 300;
export const OPLATA_EKSMISJA = 200;
export const OPLATA_UZASADNIENIE = 100;
export const STAWKA_ROZWOD = 720;

const PROGI_ADW: [number, number][] = [[500, 90], [1500, 270], [5000, 900], [10000, 1800], [50000, 3600], [200000, 5400], [2000000, 10800], [5000000, 15000]];

/** Stawka minimalna adwokata/radcy od wartości przedmiotu sprawy (§ 2). */
export function stawkaOdWartosci(w: number): number {
  const x = Math.max(0, w);
  return (PROGI_ADW.find(([g]) => x <= g) ?? [0, 25000])[1];
}

/** Wynagrodzenie mediatora skierowanego przez sąd w sprawie niemajątkowej (§ 2 ust. 2–3). */
export function mediatorNiemajatkowa(posiedzen: number): number {
  if (posiedzen <= 0) return 0;
  return Math.min(900, 300 + 200 * (posiedzen - 1));
}

/** Wynagrodzenie mediatora w sprawie majątkowej (§ 2 ust. 1). */
export function mediatorMajatkowa(wps: number): number {
  if (wps <= 200000) return Math.min(4000, Math.max(300, Math.ceil(wps * 0.02)));
  return Math.min(8000, Math.ceil(4000 + (wps - 200000) * 0.01));
}

export function kosztyRozwodu(d: DaneRozwodu) {
  const zgodnaSep = d.sprawa === 'separacja-zgodna';
  const tryb: Tryb = zgodnaSep ? 'bez-winy' : d.tryb;
  const oplataPozew = zgodnaSep ? OPLATA_SEPARACJA_ZGODNA : OPLATA_ROZWOD;
  const oplataPodzialu = d.podzial === 'brak' ? 0 : d.podzialZgodny ? OPLATA_PODZIAL_ZGODNY : OPLATA_PODZIAL;

  // co płaci się z pismem wszczynającym
  const naStart = oplataPozew + (d.podzial === 'osobno' ? oplataPodzialu : 0);
  // co sąd pobiera dopiero w wyroku (art. 26 ust. 2)
  const podzialWWyroku = d.podzial === 'w-wyroku' && !zgodnaSep ? oplataPodzialu : 0;
  const alimentyWps = Math.max(0, d.alimentyMalzonek) * 12;
  const oplataAlimenty = alimentyWps > 0 && !zgodnaSep ? oplataSadowa(alimentyWps).oplata : 0;
  const oplataEksmisja = d.eksmisja && !zgodnaSep ? OPLATA_EKSMISJA : 0;

  // zwrot połowy opłaty przy rozwodzie/separacji bez orzekania o winie (z pozwu)
  const zwrot = tryb === 'bez-winy' && !zgodnaSep ? oplataPozew / 2 : 0;
  // pozostała część zwykle dzielona po połowie – druga strona oddaje 1/2 tego, co zostało
  const odDrugiejStrony = tryb === 'bez-winy' && !zgodnaSep ? (oplataPozew - zwrot) / 2 : 0;

  const mediacja = mediacjaKwota(d.mediacjaPosiedzen);
  const uzasadnienie = d.uzasadnienie ? OPLATA_UZASADNIENIE : 0;
  // art. 25b ust. 3 – opłata za uzasadnienie zaliczana na poczet opłaty od apelacji
  const apelacja = d.apelacja ? oplataPozew - uzasadnienie : 0;
  const pelnomocnik = Math.max(0, d.pelnomocnik);
  const podzialOsobno = d.podzial === 'osobno' ? oplataPodzialu : 0;

  // Twój koszt: opłata od pozwu po zwrotach + połowa opłaty za podział + połowa mediatora + własne pisma + pełnomocnik
  const twojKoszt = oplataPozew - zwrot - odDrugiejStrony
    + (podzialWWyroku + podzialOsobno) / 2
    + mediacja / 2 + uzasadnienie + apelacja + pelnomocnik;

  // stawki minimalne – tyle sąd zasądza tytułem zwrotu kosztów zastępstwa
  const udzial = Math.max(0, d.majatek) / 2;
  const stawkaPodzial = d.podzial === 'brak' || udzial <= 0 ? 0 : Math.round(stawkaOdWartosci(udzial) * (d.podzialZgodny ? 0.5 : 1));
  const stawkaMin = (d.sprawa === 'rozwod' ? STAWKA_ROZWOD : 0) + stawkaPodzial;
  // przy rozwodzie z winą: wygrana = druga strona zwraca opłatę i (jeśli masz pełnomocnika) stawkę minimalną
  const wygrana = tryb === 'wina' ? oplataPozew + (pelnomocnik > 0 ? stawkaMin : 0) : 0;
  const przegrana = tryb === 'wina' ? stawkaMin : 0; // jeśli druga strona miała pełnomocnika

  return {
    tryb, oplataPozew, naStart, podzialWWyroku, oplataPodzialu, oplataAlimenty, alimentyWps, oplataEksmisja,
    zwrot, odDrugiejStrony, mediacja, uzasadnienie, apelacja, pelnomocnik, podzialOsobno,
    twojKoszt, stawkaMin, stawkaPodzial, wygrana, przegrana,
  };
}

export function mediacjaKwota(posiedzen: number) {
  return mediatorNiemajatkowa(Math.max(0, Math.floor(posiedzen)));
}
