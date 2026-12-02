// Opłata sądowa w sprawach o prawa majątkowe – ustawa o kosztach sądowych w sprawach cywilnych (tekst jednolity Dz.U. 2025
// poz. 1228): art. 13 ust. 1 (opłata stała do 20 000 zł), ust. 2 (5% ponad 20 000 zł, najwyżej 100 000 zł – od 23.09.2025),
// art. 13a (konsument kontra bank > 20 000 zł – 1000 zł), art. 18 (apelacja jak pozew), art. 19 (sprzeciw od wyroku zaocznego
// 1/2, pozew w postępowaniu nakazowym i EPU 1/4, zarzuty od nakazu zapłaty 3/4, zażalenie 1/5), art. 21 (w górę do złotego).
export const PROGI_STALE: [number, number][] = [[500, 30], [1500, 100], [4000, 200], [7500, 400], [10000, 500], [15000, 750], [20000, 1000]];
export const MAKS = 100000;

export type Pismo = 'pozew' | 'apelacja' | 'nakazowe' | 'epu' | 'zarzuty' | 'sprzeciw' | 'zazalenie';
export const ULAMKI: Record<Pismo, number> = { pozew: 1, apelacja: 1, nakazowe: 0.25, epu: 0.25, zarzuty: 0.75, sprzeciw: 0.5, zazalenie: 0.2 };

/** Pełna opłata od wartości przedmiotu sporu (WPS). */
export function oplataPelna(wps: number, konsumentBank = false): number {
  const w = Math.ceil(Math.max(0, wps));
  if (w <= 20000) return PROGI_STALE.find(([g]) => w <= g)![1];
  if (konsumentBank) return 1000;
  return Math.min(MAKS, Math.ceil(w * 0.05));
}

export function oplataSadowa(wps: number, pismo: Pismo = 'pozew', konsumentBank = false, konsumentPozwany = false) {
  const pelna = oplataPelna(wps, konsumentBank);
  // art. 19 ust. 4 – zarzuty konsumenta od nakazu w postępowaniu nakazowym: najwyżej 750 zł
  if (pismo === 'zarzuty' && konsumentPozwany) return { pelna, oplata: Math.min(750, Math.max(30, Math.ceil(pelna * 0.75))), wps: Math.ceil(Math.max(0, wps)) };
  // art. 14 ust. 3 – 30 zł to minimalna opłata od pisma
  return { pelna, oplata: Math.max(30, Math.ceil(pelna * ULAMKI[pismo])), wps: Math.ceil(Math.max(0, wps)) };
}
