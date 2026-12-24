// Karta Dużej Rodziny (ustawa z 5.12.2014, t.j. Dz.U. 2024 poz. 1512): art. 4 ust. 1 – rodzic i małżonek rodzica, którzy mają lub mieli
//   na utrzymaniu łącznie co najmniej troje dzieci; ust. 2a–2b – dzieci tylko, gdy w dniu wniosku co najmniej troje spełnia warunki
//   (do 18 lat, do 25 lat w nauce, bez limitu z orzeczeniem o umiarkowanym lub znacznym stopniu).
// Kolej: ulga ustawowa 37% na bilet jednorazowy (art. 4 ust. 4 pkt 5 ustawy o ulgowych przejazdach, t.j. Dz.U. 2024 poz. 380),
//   oferta „Duża Rodzina” PKP Intercity: −30% od ceny bazowej dla co najmniej 2 osób z kartą, łączy się z ulgą ustawową.
// Paliwo: 8 gr na litrze paliwa podstawowego (Orlen, Circle K, Shell – oferty z 2026 r.); sklepy: 5% (POLOmarket, bon w Kauflandzie).
import { r2 } from './format';

export const MIN_DZIECI = 3;
export const ULGA_RODZICA = 0.37;
export const OFERTA_IC = 0.3;
export const RABAT_PALIWO = 0.08;
export const RABAT_SKLEP = 0.05;

export interface Dzieci { do18: number; uczaceLubOrzeczenie: number; pozostale: number }
/** Kto w rodzinie dostanie kartę. */
export function ktoDostanie(d: Dzieci) {
  const spelnia = d.do18 + d.uczaceLubOrzeczenie, razem = spelnia + d.pozostale;
  return { razem, rodzice: razem >= MIN_DZIECI, dzieci: spelnia >= MIN_DZIECI ? spelnia : 0 };
}
/** Cena biletu jednorazowego z ulgą ustawową i ofertą „Duża Rodzina”. */
export const cenaBiletu = (bazowa: number, ulga = 0, oferta = false) => r2(bazowa * (oferta ? 1 - OFERTA_IC : 1) * (1 - ulga));

/** Roczne oszczędności: bilety rodziców (cena bez zniżek, za rok), paliwo (litry na miesiąc), zakupy z rabatem 5% (zł na miesiąc). */
export function oszczednosci(bilety: number, litry: number, zakupy: number) {
  const kolej = r2(Math.max(0, bilety) * ULGA_RODZICA), paliwo = r2(Math.max(0, litry) * 12 * RABAT_PALIWO), sklep = r2(Math.max(0, zakupy) * 12 * RABAT_SKLEP);
  return { kolej, paliwo, sklep, razem: r2(kolej + paliwo + sklep) };
}
