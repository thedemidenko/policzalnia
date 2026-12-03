// Emerytura pomostowa – ustawa o emeryturach pomostowych (tekst jednolity Dz.U. 2024 poz. 1696):
// art. 4 (urodzeni po 1948 r., 15 lat pracy w szczególnych warunkach lub o szczególnym charakterze, wiek 55 K / 60 M,
// staż 20 K / 25 M, praca w tych warunkach po 31.12.2008 r.; warunek pracy przed 1999 r. uchylony), art. 14 (kwota = podstawa
// obliczenia emerytury z art. 25 ustawy o FUS ÷ średnie dalsze trwanie życia dla 60 lat, nie mniej niż najniższa emerytura),
// art. 14 ust. 2 (członkowie OFE – składki z konta × 19,52/12,22), art. 16 (ustaje w dniu nabycia emerytury, najpóźniej w wieku 60 K / 65 M).
import { dalszeTrwanie, MINIMALNA, nettoEmerytury } from './emerytura';

export interface DanePomostowej {
  kobieta: boolean;
  wiek: number;
  rokUrodzenia: number;
  /** lata pracy w szczególnych warunkach / o szczególnym charakterze */
  szczegolne: number;
  /** okresy składkowe i nieskładkowe */
  staz: number;
  /** praca w szczególnych warunkach po 31.12.2008 */
  po2008: boolean;
  /** zwaloryzowany kapitał początkowy */
  kapitalPoczatkowy: number;
  /** zwaloryzowane składki na koncie w ZUS */
  konto: number;
  /** środki na subkoncie */
  subkonto?: number;
  /** członek OFE – składki z konta × 19,52/12,22 (art. 14 ust. 2) */
  ofe?: boolean;
}

export const WSKAZNIK_OFE = 19.52 / 12.22;

export function emeryturaPomostowa(x: DanePomostowej) {
  const wiekMin = x.kobieta ? 55 : 60, stazMin = x.kobieta ? 20 : 25, koniec = x.kobieta ? 60 : 65;
  const warunki = [
    { ok: x.rokUrodzenia > 1948, opis: 'urodzenie po 31 grudnia 1948 r.' },
    { ok: x.szczegolne >= 15, opis: 'co najmniej 15 lat pracy w szczególnych warunkach lub o szczególnym charakterze' },
    { ok: x.wiek >= wiekMin, opis: `wiek co najmniej ${wiekMin} lat` },
    { ok: x.wiek < koniec, opis: `wiek poniżej ${koniec} lat (później przysługuje zwykła emerytura)` },
    { ok: x.staz >= stazMin, opis: `staż co najmniej ${stazMin} lat (składkowy i nieskładkowy)` },
    { ok: x.po2008, opis: 'praca w szczególnych warunkach po 31 grudnia 2008 r.' },
  ];
  const dzielnik = dalszeTrwanie(60);
  const podstawa = Math.round((Math.max(0, x.kapitalPoczatkowy) + Math.max(0, x.konto) * (x.ofe ? WSKAZNIK_OFE : 1) + Math.max(0, x.subkonto ?? 0)) * 100) / 100;
  const wyliczona = Math.round((podstawa / dzielnik) * 100) / 100;
  const brutto = Math.max(wyliczona, MINIMALNA);
  return { warunki, spelnia: warunki.every((w) => w.ok), podstawa, dzielnik, wyliczona, brutto, podwyzszona: wyliczona < MINIMALNA, netto: nettoEmerytury(brutto), koniecWiek: koniec, lataPobierania: Math.max(0, koniec - Math.max(x.wiek, wiekMin)) };
}
