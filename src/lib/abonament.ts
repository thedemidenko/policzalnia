// Abonament RTV – ustawa o opłatach abonamentowych (Dz.U. 2025 poz. 1585): art. 3 ust. 4 – płatność z góry do 25. dnia
// miesiąca; art. 4 – zwolnienia; art. 5 ust. 3 – za niezarejestrowany odbiornik 30-krotność miesięcznej opłaty.
// Stawki 2027: rozporządzenia KRRiT z 13.05.2026 (Dz.U. 2026 poz. 664 i 665); 2026: Dz.U. 2025 poz. 885.
export type Odbiornik = 'tv' | 'radio';
export const OKRESY = [1, 2, 3, 6, 12] as const;
export const STAWKI_RTV: Record<number, Record<Odbiornik, Record<number, number>>> = {
  2026: { tv: { 1: 30.5, 2: 59.2, 3: 87.8, 6: 173.8, 12: 329.4 }, radio: { 1: 9.5, 2: 18.4, 3: 27.4, 6: 54.1, 12: 102.6 } },
  2027: { tv: { 1: 34.5, 2: 67.0, 3: 99.4, 6: 196.7, 12: 372.6 }, radio: { 1: 10.8, 2: 21.0, 3: 31.1, 6: 61.6, 12: 116.7 } },
};

/** Roczny koszt przy płaceniu z góry za okresy po `okres` miesięcy. */
export const kosztRoczny = (rok: number, o: Odbiornik, okres: number) => Math.round(STAWKI_RTV[rok][o][okres] * (12 / okres) * 100) / 100;
/** Opłata za używanie niezarejestrowanego odbiornika (art. 5 ust. 3). */
export const kara = (rok: number, o: Odbiornik) => Math.round(STAWKI_RTV[rok][o][1] * 30 * 100) / 100;
/** Próg emerytury do zwolnienia 60+ – 50% przeciętnego wynagrodzenia z poprzedniego roku (art. 4 ust. 1 pkt 6). */
export const PROG_EMERYTURY: Record<number, number> = { 2026: 4451.78 };
