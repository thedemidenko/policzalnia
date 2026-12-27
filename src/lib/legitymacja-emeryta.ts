// Ulgi emeryta i rencisty: ulga kolejowa (art. 3, Dz.U. 2024 poz. 380), paszport (Dz.U. 2022 poz. 1499),
// abonament RTV (art. 4, Dz.U. 2025 poz. 1585), leki 65+ i Bilet Seniora PKP Intercity 60+.
import { kosztRoczny, PROG_EMERYTURY } from './abonament';

const PROG = PROG_EMERYTURY[Math.max(...Object.keys(PROG_EMERYTURY).map(Number))];
export type Rtv = 'z-urzedu' | 'wniosek' | 'nie';
export const zwolnienieRtv = (wiek: number, emerytura: number): Rtv => (wiek >= 75 ? 'z-urzedu' : wiek >= 60 && emerytura > 0 && emerytura <= PROG ? 'wniosek' : 'nie');

export function ulgiEmeryta(wiek: number, emerytura: number, rok = 2027) {
  return {
    rtv: zwolnienieRtv(wiek, emerytura), rtvRocznie: kosztRoczny(rok, 'tv', 12), progRtv: PROG,
    paszport: wiek >= 70 ? 0 : 70, leki: wiek >= 65, biletSeniora: wiek >= 60,
  };
}
/** Cena biletu po uldze: 37% z legitymacją i zaświadczeniem albo 30% w Bilecie Seniora. */
export const cenaPoUldze = (cena: number, procent: number) => Math.round(cena * (100 - procent)) / 100;
