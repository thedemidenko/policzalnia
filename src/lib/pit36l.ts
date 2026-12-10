// PIT-36L (21) za 2025 i 2026 r. – wyliczenie kluczowych pozycji zeznania z danych z KPiR.
// Wzór: gov.pl/web/finanse/pit-36l (wersja 21, publ. 24.07.2025). PIT (Dz.U. 2026 poz. 592): art. 30c ust. 1–3
// (19%, odliczenia: społeczne, zdrowotna do limitu łącznie z kosztami, IKZE, darowizna lit. d), art. 9 ust. 3 (strata),
// art. 45 ust. 1a pkt 2. Limit zdrowotnej: src/data/stawki.json (2026: 14 100 zł). Zaokrąglenia: Ordynacja art. 63 § 1.
import dane from '../data/stawki.json';
import { r2 } from './format';
import { doZl } from './pit37';

type Rok = { zdrowotna_liniowy_limit_odliczenia?: { wartosc: number | null } };
export const limitZdrowotnej = (rok = 2026) => (dane.lata as Record<string, Rok>)[String(rok)]?.zdrowotna_liniowy_limit_odliczenia?.wartosc ?? 0;

export interface DanePit36L {
  przychod: number;
  /** Koszty z KPiR (łącznie z ewentualną zdrowotną zaliczoną do kosztów). */
  koszty: number;
  /** Część zapłaconej zdrowotnej, którą w ciągu roku wpisano do kosztów. */
  zdrowotnaWKosztach?: number;
  /** Zdrowotna zapłacona w roku i NIE wpisana do kosztów. */
  zdrowotna: number;
  spoleczne: number;
  /** Strata z lat ubiegłych do odliczenia w tym roku (poz. 39). */
  strata?: number;
  /** Odliczenia z PIT/O część B – IKZE, termomodernizacja, darowizna na szkolnictwo zawodowe (poz. 42). */
  pitO?: number;
  /** Suma należnych zaliczek (poz. 32 / 82). */
  zaliczkiNalezne: number;
  /** Suma zaliczek faktycznie wpłaconych (poz. 137). Domyślnie = należne. */
  zaliczkiWplacone?: number;
  rok?: number;
}

const plus = (n?: number) => Math.max(0, n || 0);

export function pit36l(x: DanePit36L) {
  const rok = x.rok ?? 2026, limit = limitZdrowotnej(rok);
  const p28 = r2(plus(x.przychod)), p29 = r2(plus(x.koszty));
  const p30 = r2(plus(p28 - p29)), p31 = r2(plus(p29 - p28));
  const p32 = Math.round(plus(x.zaliczkiNalezne));
  // Odliczenia po kolei, łącznie nie więcej niż dochód (część F).
  let zostalo = p30;
  const wez = (n: number) => { const v = r2(Math.min(plus(n), zostalo)); zostalo = r2(zostalo - v); return v; };
  const p39 = wez(x.strata ?? 0);
  const p40 = wez(x.spoleczne);
  const wolnyLimit = plus(limit - plus(x.zdrowotnaWKosztach));
  const p41 = wez(Math.min(plus(x.zdrowotna), wolnyLimit));
  const p42 = wez(x.pitO ?? 0);
  const p50 = zostalo;
  const p73 = doZl(p50);
  const p74 = r2(p73 * 0.19);
  const p81 = doZl(p74);
  const p82 = p32;
  const p83 = Math.max(0, p81 - p82), p84 = Math.max(0, p82 - p81);
  const p137 = Math.round(plus(x.zaliczkiWplacone ?? x.zaliczkiNalezne));
  const p145 = Math.max(0, p81 - p137), p146 = Math.max(0, p137 - p81);
  return {
    limit, p28, p29, p30, p31, p32, p39, p40, p41, p42, p50, p73, p74, p81, p82, p83, p84, p137, p145, p146,
    /** Zdrowotna ponad limit – przepada, nie odliczysz jej nigdzie. */
    zdrowotnaPrzepada: r2(plus(plus(x.zdrowotna) - plus(limit - plus(x.zdrowotnaWKosztach)))),
    /** Zwrot (+) albo dopłata (−). */
    wynik: p146 - p145,
    /** Maksymalna kwota dla OPP (1,5% podatku należnego, w dół do 10 gr). */
    opp: Math.floor(p81 * 0.015 * 10 + 1e-9) / 10,
  };
}
