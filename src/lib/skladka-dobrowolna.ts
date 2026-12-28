// Dobrowolne ubezpieczenie zdrowotne: art. 68 ustawy o świadczeniach (Dz.U. 2025 poz. 1461).
// Podstawa: przeciętne wynagrodzenie w sektorze przedsiębiorstw z wypłatami z zysku z poprzedniego kwartału (art. 5 pkt 31), składka 9% (art. 79).
import { r2 } from './format';
import { dodajMiesiace } from './daty';

/** [pierwszy dzień kwartału, podstawa] – obwieszczenia Prezesa GUS w Monitorze Polskim; nowy wiersz ok. 20–22 stycznia, kwietnia, lipca i października */
export const PODSTAWY: [string, number][] = [
  ['2025-01-01', 8549.18], // M.P. 2025 poz. 84
  ['2025-04-01', 8736.49], // M.P. 2025 poz. 364
  ['2025-07-01', 8919.94], // M.P. 2025 poz. 688
  ['2025-10-01', 8854.61], // M.P. 2025 poz. 1118
  ['2026-01-01', 9228.64], // M.P. 2026 poz. 117
  ['2026-04-01', 9278.19], // M.P. 2026 poz. 406
  ['2026-07-01', 9396.33], // M.P. 2026 poz. 720
  ['2026-10-01', 9386.28], // M.P. 2026 poz. 1032
];
export const PODSTAWA = PODSTAWY[PODSTAWY.length - 1][1];
export const skladka = (podstawa = PODSTAWA) => r2(podstawa * 0.09);

/** progi art. 68 ust. 8: [miesiące przerwy, część podstawy, najwięcej rat według NFZ] */
const PROGI: [number, number, number][] = [[120, 2, 12], [60, 1.5, 9], [24, 1, 6], [12, 0.5, 3], [3, 0.2, 1]];

/** ostatni: ostatni dzień ubezpieczenia, start: pierwszy dzień z nowej umowy */
export function dobrowolne(ostatni: string, start: string, podstawa = PODSTAWA) {
  const prog = PROGI.find(([m]) => start > dodajMiesiace(ostatni, m));
  const nastepny = [...PROGI].reverse().find(([m]) => start <= dodajMiesiace(ostatni, m));
  const mies = skladka(podstawa), oplata = prog ? r2(podstawa * prog[1]) : 0;
  return {
    skladka: mies, oplata, raty: prog?.[2] ?? 0,
    pierwszyRok: r2(mies * 12 + oplata),
    /** ostatni dzień startu, przy którym opłata nie wzrośnie, i opłata po nim */
    prog: nastepny ? { dzien: dodajMiesiace(ostatni, nastepny[0]), oplata: r2(podstawa * nastepny[1]) } : null,
  };
}
