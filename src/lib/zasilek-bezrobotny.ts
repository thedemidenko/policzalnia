// Zasiłek dla bezrobotnych – ustawa z 20.03.2025 o rynku pracy i służbach zatrudnienia (Dz.U. 2025 poz. 620):
// art. 224 ust. 1 – kwota w pierwszych 90 dniach i w kolejnych dniach; ust. 2 – 120% przy co najmniej 20 latach okresów
// uprawniających; art. 225 – okres pobierania 180 albo 365 dni; art. 220 ust. 1 pkt 5 i ust. 2 pkt 3 – po rozwiązaniu umowy
// na mocy porozumienia stron (z wyjątkami) zasiłek przysługuje dopiero po 90 dniach; art. 228 – waloryzacja od 1 czerwca.
// Kwoty od 1.06.2026: obwieszczenie MRPiPS z 2.03.2026 (M.P. 2026 poz. 268). Od zasiłku potrąca się składkę zdrowotną 9%
// i zaliczkę na PIT (12% minus kwota zmniejszająca, jeśli złożono PIT-2).
const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export const KWOTY = [
  { od: '2025-06-01', pierwsze: 1662.0, kolejne: 1305.2, zrodlo: 'art. 224 ust. 1 ustawy (Dz.U. 2025 poz. 620)' },
  { od: '2026-06-01', pierwsze: 1783.9, kolejne: 1400.9, zrodlo: 'M.P. 2026 poz. 268' },
];
export const kwotyNa = (data: string) => [...KWOTY].reverse().find((k) => k.od <= data) ?? KWOTY[0];

export interface DaneZasilku {
  /** data, na którą liczymy kwoty (decyduje waloryzacja) */
  data: string;
  /** co najmniej 20 lat okresów uprawniających (praca, działalność…) */
  staz20: boolean;
  /** okres pobierania: 180 albo 365 dni */
  dni: 180 | 365;
  pit2: boolean;
  /** umowa rozwiązana na mocy porozumienia stron bez wyjątku z art. 220 ust. 1 pkt 5 – zasiłek po 90 dniach, okres skrócony o 90 dni */
  porozumienie?: boolean;
}

export interface Miesiac { brutto: number; zdrowotna: number; podatek: number; netto: number }
export interface WynikZasilku {
  pierwsze: Miesiac;
  kolejne: Miesiac;
  /** suma za cały okres pobierania */
  suma: { brutto: number; netto: number };
  /** dni bez zasiłku od rejestracji (porozumienie stron) */
  karencja: number;
  /** dni, za które zasiłek zostanie wypłacony */
  dniPlatne: number;
  procent: number;
}

const miesiac = (brutto: number, pit2: boolean): Miesiac => {
  const zdrowotna = r2(brutto * 0.09);
  const podatek = Math.max(0, Math.round(Math.round(brutto) * 0.12 - (pit2 ? 300 : 0)));
  return { brutto: r2(brutto), zdrowotna, podatek, netto: r2(brutto - zdrowotna - podatek) };
};

export function obliczZasilek(x: DaneZasilku): WynikZasilku {
  const k = kwotyNa(x.data), p = x.staz20 ? 1.2 : 1;
  const pierwsze = miesiac(k.pierwsze * p, x.pit2), kolejne = miesiac(k.kolejne * p, x.pit2);
  // okres pobierania skraca się o dni bez prawa do zasiłku (art. 225 ust. 3); miesiąc = 30 dni,
  // pierwsze 90 dni posiadania prawa w wyższej kwocie
  const karencja = x.porozumienie ? 90 : 0;
  const platne = x.dni - karencja, mWyzsze = Math.min(90, platne) / 30, mKolejne = Math.max(0, platne - 90) / 30;
  return {
    pierwsze, kolejne, procent: p * 100, karencja, dniPlatne: platne,
    suma: { brutto: r2(mWyzsze * pierwsze.brutto + mKolejne * kolejne.brutto), netto: r2(mWyzsze * pierwsze.netto + mKolejne * kolejne.netto) },
  };
}
