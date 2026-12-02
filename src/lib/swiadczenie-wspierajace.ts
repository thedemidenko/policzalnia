// Świadczenie wspierające – ustawa o świadczeniu wspierającym (tekst jednolity Dz.U. 2026 poz. 873):
// art. 3 ust. 2 (od 18 lat, decyzja WZON: 70–100 pkt), art. 4 ust. 1 (procent renty socjalnej wg punktów),
// ust. 2 (zaokrąglenie w górę do pełnych złotych), art. 26 (niepełny miesiąc: ÷ dni miesiąca × dni, w górę do 10 gr),
// art. 6 (ZUS opłaca składki niepracującemu opiekunowi), art. 63 ust. 6 (stare świadczenie pielęgnacyjne, SZO, zasiłek
// dla opiekuna nie przysługują, gdy osoba ma świadczenie wspierające). Renta socjalna = 100% najniższej renty z tytułu
// całkowitej niezdolności do pracy (ustawa o rencie socjalnej art. 6) – kwota z emerytura.json (waloryzacja 1 marca).
// Świadczenie jest wolne od PIT (art. 21 ust. 1 pkt 8e ustawy o PIT).
import dane from '../data/emerytura.json';

export const RENTA_SOCJALNA = dane.minimalna.kwota;
export const RENTA_SOCJALNA_OD = dane.minimalna.od;
export const PROGI: [number, number][] = [[95, 2.2], [90, 1.8], [85, 1.2], [80, 0.8], [75, 0.6], [70, 0.4]];

export const procentWspierajace = (punkty: number) => PROGI.find(([p]) => punkty >= p)?.[1] ?? 0;

export const kwotaWspierajace = (punkty: number, renta = RENTA_SOCJALNA) => {
  const pr = procentWspierajace(punkty);
  return pr ? Math.ceil(Math.round(renta * pr * 100) / 100) : 0;
};

/** Za niepełny miesiąc – w górę do 10 groszy. */
export const zaCzescMiesiaca = (kwota: number, dni: number, dniMiesiaca: number) =>
  Math.ceil(Math.round((kwota / dniMiesiaca) * dni * 1000) / 100) / 10;

/** Następny próg punktowy i dopłata. */
export function nastepnyProg(punkty: number, renta = RENTA_SOCJALNA) {
  const progi = [...PROGI].reverse();
  const n = progi.find(([p]) => p > punkty);
  return n ? { punkty: n[0], kwota: kwotaWspierajace(n[0], renta) } : null;
}

/** Świadczenie pielęgnacyjne (ustawa o świadczeniach rodzinnych art. 17 ust. 3 – waloryzowane z płacą minimalną). */
export const SWIADCZENIE_PIELEGNACYJNE: Record<number, number> = { 2026: 3386, 2027: 3488 };
