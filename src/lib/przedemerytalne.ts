// Świadczenie przedemerytalne – ustawa z 30.04.2004 (t.j. Dz.U. 2026 poz. 115).
// art. 2 ust. 1 – warunki (pkt 1–6), ust. 3 – po 180 dniach zasiłku dla bezrobotnych, wniosek w 30 dni;
// art. 3 – kwota (waloryzowana jak emerytury); art. 4 – ustaje z dniem 60/65 lat; art. 5 – zmniejszenie powyżej 25%
// przeciętnego wynagrodzenia, zawieszenie powyżej 70%, kwota gwarantowana.
// Kwoty od 1.03.2026 do 28.02.2027 – komunikat ZUS (zus.pl, wskaźniki „emerytury i renty”): świadczenie 1993,76 zł,
// gwarantowane 996,88 zł, dopuszczalna kwota przychodu 2225,90 zł, graniczna 6232,50 zł (25% i 70% przeciętnego wynagrodzenia z 2025 r.).
import { nettoEmerytury } from './emerytura';

const r2 = (x: number) => Math.round(Math.round(x * 1e6) / 1e4) / 100;

export const KWOTA = 1993.76;
export const GWARANTOWANA = 996.88;
export const DOPUSZCZALNA = 2225.9;
export const GRANICZNA = 6232.5;
export const OKRES_KWOT = '1.03.2026-28.02.2027';

export type Plec = 'k' | 'm';
export type Przyczyna = 'likwidacja' | 'zwolnienie' | 'upadlosc-firmy' | 'renta' | 'opieka';

export interface DanePrzedemerytalne {
  plec: Plec;
  wiek: number; // wiek w dniu utraty pracy / ustania świadczenia
  staz: number; // lata okresów składkowych i nieskładkowych
  przyczyna: Przyczyna;
  miesiacePracy: number; // u ostatniego pracodawcy (pkt 1, 2, 5, 6) albo lat działalności ×12 (pkt 3) albo lat renty ×12 (pkt 4) albo dni opieki /30 (pkt 4a)
  przychod: number; // planowany miesięczny przychód z dorabiania (brutto)
}

export interface Warunek { punkt: string; opis: string; spelniony: boolean; brakuje: string[] }

export interface WynikPrzedemerytalne {
  warunki: Warunek[];
  prawo: boolean;
  punkt: string | null;
  brutto: number; // po uwzględnieniu przychodu
  netto: number;
  pelneBrutto: number;
  stan: 'pelne' | 'zmniejszone' | 'zawieszone';
  latDoEmerytury: number;
  wiekEmerytalny: number;
}

const lata = (plec: Plec, k: number, m: number) => (plec === 'k' ? k : m);

export function warunkiPrzedemerytalne(d: DanePrzedemerytalne): Warunek[] {
  const w: Warunek[] = [];
  const dodaj = (punkt: string, opis: string, wymagania: [boolean, string][]) => {
    const brakuje = wymagania.filter(([ok]) => !ok).map(([, t]) => t);
    w.push({ punkt, opis, spelniony: brakuje.length === 0, brakuje });
  };
  const p = d.plec;
  const prac6 = [d.miesiacePracy >= 6, 'co najmniej 6 miesięcy pracy u tego pracodawcy'] as [boolean, string];
  if (d.przyczyna === 'likwidacja') {
    dodaj('art. 2 ust. 1 pkt 1', 'likwidacja lub niewypłacalność pracodawcy', [
      prac6,
      [d.wiek >= lata(p, 56, 61), `wiek co najmniej ${lata(p, 56, 61)} lat`],
      [d.staz >= lata(p, 20, 25), `staż co najmniej ${lata(p, 20, 25)} lat`],
    ]);
    dodaj('art. 2 ust. 1 pkt 6', 'likwidacja lub niewypłacalność pracodawcy, długi staż (bez progu wieku)', [
      prac6,
      [d.staz >= lata(p, 34, 39), `staż co najmniej ${lata(p, 34, 39)} lat do końca poprzedniego roku`],
    ]);
  }
  if (d.przyczyna === 'zwolnienie' || d.przyczyna === 'likwidacja') {
    dodaj('art. 2 ust. 1 pkt 2', 'zwolnienie z przyczyn dotyczących zakładu pracy', [
      prac6,
      [d.wiek >= lata(p, 55, 60), `wiek co najmniej ${lata(p, 55, 60)} lat`],
      [d.staz >= lata(p, 30, 35), `staż co najmniej ${lata(p, 30, 35)} lat`],
    ]);
    dodaj('art. 2 ust. 1 pkt 5', 'zwolnienie z przyczyn dotyczących zakładu pracy, długi staż (bez progu wieku)', [
      prac6,
      [d.staz >= lata(p, 35, 40), `staż co najmniej ${lata(p, 35, 40)} lat`],
    ]);
  }
  if (d.przyczyna === 'upadlosc-firmy') {
    dodaj('art. 2 ust. 1 pkt 3', 'upadłość własnej działalności', [
      [d.miesiacePracy >= 24, 'co najmniej 24 miesiące nieprzerwanej działalności z opłaconymi składkami'],
      [d.wiek >= lata(p, 56, 61), `wiek co najmniej ${lata(p, 56, 61)} lat`],
      [d.staz >= lata(p, 20, 25), `staż co najmniej ${lata(p, 20, 25)} lat`],
    ]);
  }
  if (d.przyczyna === 'renta') {
    dodaj('art. 2 ust. 1 pkt 4', 'ustanie renty z tytułu niezdolności do pracy', [
      [d.miesiacePracy >= 60, 'renta pobierana nieprzerwanie co najmniej 5 lat'],
      [d.wiek >= lata(p, 55, 60), `wiek co najmniej ${lata(p, 55, 60)} lat`],
      [d.staz >= lata(p, 20, 25), `staż co najmniej ${lata(p, 20, 25)} lat`],
    ]);
  }
  if (d.przyczyna === 'opieka') {
    dodaj('art. 2 ust. 1 pkt 4a', 'ustanie świadczenia pielęgnacyjnego, SZO lub zasiłku dla opiekuna', [
      [d.miesiacePracy >= 12, 'świadczenie pobierane nieprzerwanie co najmniej 365 dni'],
      [d.wiek >= lata(p, 55, 60), `wiek co najmniej ${lata(p, 55, 60)} lat`],
      [d.staz >= lata(p, 20, 25), `staż co najmniej ${lata(p, 20, 25)} lat`],
    ]);
  }
  return w;
}

/** Kwota po uwzględnieniu przychodu (art. 5 ust. 2–5). */
export function kwotaPrzyPrzychodzie(przychod: number): { brutto: number; stan: WynikPrzedemerytalne['stan'] } {
  const p = Math.max(0, przychod);
  if (p <= DOPUSZCZALNA) return { brutto: KWOTA, stan: 'pelne' };
  if (p > GRANICZNA) return { brutto: 0, stan: 'zawieszone' };
  return { brutto: r2(Math.max(GWARANTOWANA, KWOTA - (p - DOPUSZCZALNA))), stan: 'zmniejszone' };
}

export function swiadczeniePrzedemerytalne(d: DanePrzedemerytalne): WynikPrzedemerytalne {
  const warunki = warunkiPrzedemerytalne(d);
  const ok = warunki.find((w) => w.spelniony) ?? null;
  const k = kwotaPrzyPrzychodzie(d.przychod);
  const wiekEmerytalny = d.plec === 'k' ? 60 : 65;
  return {
    warunki, prawo: !!ok, punkt: ok?.punkt ?? null,
    brutto: k.brutto, netto: k.brutto > 0 ? nettoEmerytury(k.brutto) : 0, pelneBrutto: KWOTA, stan: k.stan,
    latDoEmerytury: Math.max(0, wiekEmerytalny - d.wiek), wiekEmerytalny,
  };
}
