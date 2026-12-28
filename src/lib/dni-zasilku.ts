// Zasiłek dla bezrobotnych: liczenie 365 dni w 18 miesiącach przed rejestracją.
// Ustawa o rynku pracy i służbach zatrudnienia (t.j. Dz.U. 2026 poz. 1575): art. 218 ust. 1 i 2 (okresy, które się liczą; urlopy
// bezpłatne ponad 30 dni łącznie nie), art. 219 (własne wypowiedzenie, dyscyplinarka), art. 220 (zasiłek po 90 dniach),
// art. 240 ust. 2 pkt 1 (okresu zasiłku i stypendium z urzędu pracy nie wlicza się).
import { dodajDni } from './kalendarz';
import { dodajMiesiace } from './okresy-miesiace';

/** [klucz, nazwa w formularzu, czy liczy się do 365 dni] */
export const TYPY = [
  ['etat', 'etat za co najmniej minimalną', true],
  ['zlecenie', 'zlecenie z pełnymi składkami', true],
  ['firma', 'firma z pełnymi składkami', true],
  ['zasilek', 'zasiłek z ZUS po końcu umowy', true],
  ['wychowawczy', 'urlop wychowawczy', true],
  ['renta', 'renta z tytułu niezdolności do pracy', true],
  ['opieka', 'świadczenie pielęgnacyjne', true],
  ['wojsko', 'służba wojskowa lub mundurowa', true],
  ['niski', 'praca poniżej płacy minimalnej', false],
  ['student', 'zlecenie studenta bez składek', false],
  ['ulga', 'firma na niższym ZUS', false],
  ['bezplatny', 'urlop bezpłatny', false],
  ['staz', 'staż lub zasiłek z urzędu pracy', false],
] as const;
export type TypOkresu = (typeof TYPY)[number][0];
export interface Okres { typ: TypOkresu; od: string; do: string }
export type Koniec = 'zwykly' | 'porozumienie' | 'wlasne' | 'dyscyplinarka' | 'zawieszenie';

const ISO = /^20\d\d-\d\d-\d\d$/;
const liczySie = new Map<string, boolean>(TYPY.map(([k, , t]) => [k, t]));

/** 18 miesięcy bezpośrednio przed dniem rejestracji (bez tego dnia). */
export const okno = (rejestracja: string) => ({ od: dodajMiesiace(rejestracja, -18), do: dodajDni(rejestracja, -1) });

/** Dni, które liczą się do zasiłku: każdy dzień raz, a urlop bezpłatny odejmuje się, gdy łącznie trwał ponad 30 dni. */
export function dniUprawniajace(rejestracja: string, okresy: Okres[]): number {
  const o = okno(rejestracja), dni = new Set<string>(), wolne = new Set<string>();
  for (const x of okresy) {
    if (!ISO.test(x.od) || !ISO.test(x.do) || x.do < x.od) continue;
    const cel = x.typ === 'bezplatny' ? wolne : liczySie.get(x.typ) ? dni : null;
    if (!cel) continue;
    const kon = x.do < o.do ? x.do : o.do;
    for (let d = x.od > o.od ? x.od : o.od; d <= kon; d = dodajDni(d, 1)) cel.add(d);
  }
  if (wolne.size > 30) wolne.forEach((d) => dni.delete(d));
  return dni.size;
}

export function sprawdzZasilek({ rejestracja, okresy, koniec }: { rejestracja: string; okresy: Okres[]; koniec: Koniec }) {
  const dni = dniUprawniajace(rejestracja, okresy), wystarczy = dni >= 365;
  const zakaz = koniec === 'wlasne' || koniec === 'dyscyplinarka', czeka = koniec === 'porozumienie' || koniec === 'zawieszenie';
  const prawo = wystarczy && !zakaz;
  // do kiedy można zwlekać z rejestracją, zanim stare dni wypadną z 18 miesięcy
  let najpozniej = '';
  if (prawo) for (let d = rejestracja, i = 0; i < 600 && dniUprawniajace(d, okresy) >= 365; i += 1, d = dodajDni(d, 1)) najpozniej = d;
  return { ...okno(rejestracja), dni, brakuje: Math.max(0, 365 - dni), wystarczy, zakaz, prawo, zasilekOd: prawo ? dodajDni(rejestracja, czeka ? 90 : 0) : '', najpozniej };
}
