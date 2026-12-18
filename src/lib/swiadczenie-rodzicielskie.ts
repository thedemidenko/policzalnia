// Świadczenie rodzicielskie („kosiniakowe”) – art. 17c i art. 24 ust. 9 ustawy o świadczeniach rodzinnych
// (tekst jednolity Dz.U. 2026 poz. 1240):
//   ust. 3 – 52 tygodnie przy jednym dziecku, 65/67/69/71 przy 2/3/4/5+ dzieciach z jednego porodu;
//   ust. 3a – wydłużenie o tydzień za każdy tydzień pobytu wcześniaka w szpitalu;
//   ust. 4 – od dnia porodu; ust. 5 – 1000 zł miesięcznie; ust. 6 – przy zasiłku dla bezrobotnych różnica
//   (1000 zł minus zasiłek po zaliczce na PIT); ust. 7 – niepełny miesiąc: kwota / dni miesiąca × dni, w górę do 10 gr;
//   art. 24 ust. 9 – wniosek w 3 miesiące od porodu → od miesiąca urodzenia; później → od miesiąca wniosku.

export const KWOTA = 1000;
export const TYGODNIE: Record<number, number> = { 1: 52, 2: 65, 3: 67, 4: 69, 5: 71 };

const DZIEN = 86400000;
const parse = (s: string) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
const dniWMiesiacu = (y: number, m: number) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
const wGore10gr = (x: number) => Math.ceil(Math.round(x * 1000) / 100) / 10;

/** Dzień, w którym mija termin 3 miesięcy od porodu (ten sam dzień miesiąca, a gdy go brak – ostatni dzień miesiąca). */
export function terminWniosku(porod: string): string {
  const d = new Date(parse(porod));
  const y = d.getUTCFullYear(), m = d.getUTCMonth() + 3, dzien = d.getUTCDate();
  const ost = dniWMiesiacu(y, m);
  return iso(Date.UTC(y, m, Math.min(dzien, ost)));
}

export interface DaneSR {
  porod: string;
  /** liczba dzieci z jednego porodu (1–5+) */
  dzieci?: number;
  /** tygodnie wydłużenia za pobyt wcześniaka w szpitalu (art. 17c ust. 3a) */
  wydluzenie?: number;
  /** data złożenia wniosku; brak = w terminie */
  wniosek?: string;
  /** miesięczny zasiłek dla bezrobotnych matki po zaliczce na PIT (ust. 6) */
  zasilekBezrobotny?: number;
}
export interface MiesiacSR { miesiac: string; dni: number; kwota: number; wyplacone: boolean }
export interface WynikSR {
  tygodnie: number;
  od: string;
  do: string;
  termin: string;
  wTerminie: boolean;
  kwotaMiesieczna: number;
  miesiace: MiesiacSR[];
  suma: number;
  utracone: number;
}

export function swiadczenieRodzicielskie(d: DaneSR): WynikSR {
  const n = Math.min(5, Math.max(1, Math.round(d.dzieci ?? 1)));
  const tygodnie = TYGODNIE[n] + Math.max(0, Math.round(d.wydluzenie ?? 0));
  const start = parse(d.porod);
  const koniec = start + (tygodnie * 7 - 1) * DZIEN;
  const termin = terminWniosku(d.porod);
  const wTerminie = !d.wniosek || parse(d.wniosek) <= parse(termin);
  let odKiedy = start;
  if (!wTerminie) {
    const w = new Date(parse(d.wniosek!));
    odKiedy = Math.max(start, Date.UTC(w.getUTCFullYear(), w.getUTCMonth(), 1));
  }
  const kwotaMiesieczna = Math.max(0, Math.round((KWOTA - Math.max(0, d.zasilekBezrobotny ?? 0)) * 100) / 100);
  const miesiace: MiesiacSR[] = [];
  let t = Date.UTC(new Date(start).getUTCFullYear(), new Date(start).getUTCMonth(), 1);
  while (t <= koniec) {
    const dt = new Date(t), y = dt.getUTCFullYear(), m = dt.getUTCMonth();
    const dm = dniWMiesiacu(y, m);
    const a = Math.max(t, start), b = Math.min(Date.UTC(y, m, dm), koniec);
    const dni = Math.round((b - a) / DZIEN) + 1;
    const kwota = dni === dm ? kwotaMiesieczna : wGore10gr((kwotaMiesieczna / dm) * dni);
    miesiace.push({ miesiac: `${y}-${String(m + 1).padStart(2, '0')}`, dni, kwota, wyplacone: b >= odKiedy });
    t = Date.UTC(y, m + 1, 1);
  }
  const r2 = (x: number) => Math.round(x * 100) / 100;
  const suma = r2(miesiace.filter((x) => x.wyplacone).reduce((s, x) => s + x.kwota, 0));
  const utracone = r2(miesiace.filter((x) => !x.wyplacone).reduce((s, x) => s + x.kwota, 0));
  return { tygodnie, od: iso(start), do: iso(koniec), termin, wTerminie, kwotaMiesieczna, miesiace, suma, utracone };
}
