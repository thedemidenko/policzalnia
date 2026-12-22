// Kindergeld (§ 62–66 EStG) i zbieg z 800 plus (art. 68 rozporządzenia 883/2004, Merkblatt KG 52 EU, stan 01.2026)

export type RokKg = 2026 | 2027;
/** kwota miesięczna na każde dziecko; 2027 – projekt Einkommensteuerreformgesetz 2027 (rząd 2.09.2026), stan 20.12.2026: w parlamencie */
export const KINDERGELD: Record<RokKg, number> = { 2026: 259, 2027: 267 };
export const KINDERGELD_PEWNY: Record<RokKg, boolean> = { 2026: true, 2027: false };
export const SWIADCZENIE_800 = 800;

/** dni wypłaty 2027 wg końcówki numeru Kindergeld (Familienkasse, arbeitsagentur.de/familie-und-kinder/auszahlungstermine) */
export const TERMINY_2027: Record<number, number[]> = {
  0: [8, 3, 3, 5, 5, 3, 5, 4, 3, 5, 4, 3],
  1: [11, 5, 4, 8, 10, 8, 6, 6, 7, 6, 5, 6],
  2: [12, 9, 5, 12, 11, 9, 7, 9, 8, 8, 8, 7],
  3: [14, 11, 8, 13, 12, 10, 9, 10, 10, 11, 10, 8],
  4: [15, 12, 9, 14, 13, 14, 12, 12, 13, 12, 11, 9],
  5: [18, 15, 10, 15, 14, 15, 13, 16, 15, 13, 12, 10],
  6: [19, 16, 11, 16, 19, 16, 15, 17, 16, 15, 15, 13],
  7: [22, 17, 15, 20, 24, 17, 16, 18, 17, 18, 16, 14],
  8: [25, 18, 16, 21, 25, 18, 19, 19, 20, 19, 19, 15],
  9: [26, 19, 19, 22, 26, 22, 20, 20, 21, 20, 22, 16],
};

export function terminy2027(koncowka: number): Date[] {
  const k = Math.min(9, Math.max(0, Math.floor(koncowka)));
  return TERMINY_2027[k].map((d, m) => new Date(2027, m, d));
}

/**
 * Sytuacja rodziny:
 *  'de-praca-pl-dom'  – rodzic pracuje w Niemczech, drugi mieszka z dzieckiem w Polsce i nie pracuje (pierwszeństwo: Niemcy)
 *  'de-praca-pl-praca' – jeden rodzic pracuje w Niemczech, drugi w Polsce, dziecko w Polsce (pierwszeństwo: Polska)
 *  'samotny-de'       – rodzic mieszka z dzieckiem w Polsce i sam pracuje w Niemczech (pierwszeństwo: Niemcy)
 *  'bez-pracy'        – nikt nie pracuje ani nie ma renty, dziecko w Polsce (tylko Polska, bez dopłat z Niemiec)
 */
export type Sytuacja = 'de-praca-pl-dom' | 'de-praca-pl-praca' | 'samotny-de' | 'bez-pracy';

export interface DaneKg {
  sytuacja: Sytuacja;
  dzieciMlodsze: number; // do 18 lat
  dzieciStarsze?: number; // 18–24 lata w nauce
  rok?: RokKg;
  kurs: number; // zł za 1 €
  inneZl?: number; // inne polskie świadczenia rodzinne na dziecko (np. zasiłek rodzinny), zł/mies.
}

export const pierwszenstwo = (s: Sytuacja): 'DE' | 'PL' => (s === 'de-praca-pl-praca' || s === 'bez-pracy' ? 'PL' : 'DE');

const r2 = (n: number) => Math.round(n * 100) / 100;

/** miesięcznie na jedno dziecko: ile płacą Niemcy (€) i Polska (zł) */
export function naDziecko(s: Sytuacja, kgEur: number, plZl: number, kurs: number) {
  if (s === 'bez-pracy') return { de: 0, pl: r2(plZl) };
  if (pierwszenstwo(s) === 'DE') return { de: kgEur, pl: r2(Math.max(0, plZl - kgEur * kurs)) };
  return { de: r2(Math.max(0, kgEur - plZl / kurs)), pl: r2(plZl) };
}

export function kindergeld800(d: DaneKg) {
  const kg = KINDERGELD[d.rok ?? 2026];
  const inne = Math.max(0, d.inneZl ?? 0);
  const k = d.kurs > 0 ? d.kurs : 4.45;
  const m = Math.max(0, Math.floor(d.dzieciMlodsze)), st = Math.max(0, Math.floor(d.dzieciStarsze ?? 0));
  const mlodsze = naDziecko(d.sytuacja, kg, SWIADCZENIE_800 + inne, k);
  // 800 plus kończy się z 18. urodzinami; Kindergeld do 25 lat przy nauce
  const starsze = naDziecko(d.sytuacja, d.sytuacja === 'bez-pracy' ? 0 : kg, inne, k);
  const deEur = r2(m * mlodsze.de + st * starsze.de);
  const plZl = r2(m * mlodsze.pl + st * starsze.pl);
  return { kg, pierwszenstwo: pierwszenstwo(d.sytuacja), mlodsze, starsze, deEur, plZl, razemZl: r2(deEur * k + plZl) };
}
