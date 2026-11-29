// Waloryzacja emerytur i rent od 1 marca 2027 r. oraz 13. i 14. emerytura.
// Waloryzacja procentowa: świadczenie × wskaźnik (ustawa o FUS art. 88–94); wskaźnik na 2027 r. poznamy w lutym – do tego czasu
// warianty: 103,48% (propozycja rządu, ustawowe minimum), 103,68% (szacunek po danych GUS z listopada), 103,96% (prognoza MRPiPS).
// 13. emerytura – kwota najniższej emerytury od 1 marca (ustawa o dodatkowym rocznym świadczeniu, Dz.U. 2024 poz. 891, art. 5),
// wypłata w kwietniu. 14. emerytura – najniższa emerytura, gdy świadczenie ≤ 2900 zł; powyżej pomniejszona o nadwyżkę ponad
// 2900 zł, a gdy wyszłoby mniej niż 50 zł – nie przysługuje (Dz.U. 2025 poz. 183, art. 3). Bez potrąceń i egzekucji; podatek
// i zdrowotna jak od emerytury.
import { MINIMALNA, nettoEmerytury } from './emerytura';

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
export const WARIANTY = [
  { wskaznik: 103.48, opis: 'propozycja rządu (minimum ustawowe)' },
  { wskaznik: 103.68, opis: 'szacunek po danych GUS z listopada' },
  { wskaznik: 103.96, opis: 'prognoza MRPiPS z projektu budżetu' },
];
export const PROG_14 = 2900;

export interface WynikWaloryzacji {
  przed: { brutto: number; netto: number };
  po: { brutto: number; netto: number };
  podwyzka: { brutto: number; netto: number };
  najnizsza: number;
  /** 13. emerytura brutto i przyrost netto w miesiącu wypłaty */
  trzynasta: { brutto: number; netto: number };
  czternasta: { brutto: number; netto: number };
}

/** Kwota netto dodatkowego świadczenia wypłaconego razem z emeryturą (różnica netto). */
const nettoDodatku = (emerytura: number, dodatek: number) => (dodatek > 0 ? r2(nettoEmerytury(emerytura + dodatek) - nettoEmerytury(emerytura)) : 0);

export function czternasta(swiadczenie: number, najnizsza: number): number {
  const k = swiadczenie <= PROG_14 ? najnizsza : r2(najnizsza - (swiadczenie - PROG_14));
  return k < 50 ? 0 : r2(k);
}

export function obliczWaloryzacje(emerytura: number, wskaznik: number): WynikWaloryzacji {
  const przed = r2(Math.max(0, emerytura)), po = r2((przed * wskaznik) / 100);
  const najnizsza = r2((MINIMALNA * wskaznik) / 100);
  const k13 = najnizsza, k14 = czternasta(po, najnizsza);
  return {
    przed: { brutto: przed, netto: nettoEmerytury(przed) },
    po: { brutto: po, netto: nettoEmerytury(po) },
    podwyzka: { brutto: r2(po - przed), netto: r2(nettoEmerytury(po) - nettoEmerytury(przed)) },
    najnizsza,
    trzynasta: { brutto: k13, netto: nettoDodatku(po, k13) },
    czternasta: { brutto: k14, netto: nettoDodatku(po, k14) },
  };
}
