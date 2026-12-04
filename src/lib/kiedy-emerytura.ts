// Ile daje późniejsze przejście na emeryturę (osoby urodzone po 1948 r.), w dzisiejszych złotych.
// Ustawa o emeryturach i rentach z FUS (tekst jednolity Dz.U. 2026 poz. 1533): art. 25 (podstawa = zwaloryzowane składki,
// kapitał początkowy, subkonto), art. 26 (emerytura = podstawa / średnie dalsze trwanie życia w wieku przejścia,
// wiek w latach i miesiącach). Każdy miesiąc dłużej to składka 19,52% podstawy więcej na koncie i krótszy dzielnik.
// Bez waloryzacji i bez wydłużania tablic – porównanie „przy dzisiejszych liczbach”.
import { dalszeTrwanie, nettoEmerytury } from './emerytura';
import dane from '../data/emerytura.json';
import stawki from '../data/stawki.json';

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
const SKLADKA = dane.skladka.razem / 100;
const PRZECIETNE = (stawki.lata as Record<string, { prognozowane_przecietne: { wartosc: number } }>)['2026'].prognozowane_przecietne.wartosc;

export interface DaneKiedy {
  /** kapitał na dziś: konto + kapitał początkowy + subkonto (z informacji ZUS, po waloryzacji) */
  kapital: number;
  /** wiek w latach (może być z miesiącami, np. 65.5) */
  wiek: number;
  /** podstawa składek miesięcznie (pensja brutto) */
  pensja: number;
  /** o ile miesięcy później – lista wariantów */
  miesiace?: number[];
}

export interface WariantKiedy { miesiace: number; wiek: number; dzielnik: number; kapital: number; brutto: number; netto: number; wzrost: number }

export function kiedyEmerytura(d: DaneKiedy): WariantKiedy[] {
  const skladka = Math.min(Math.max(0, d.pensja), (PRZECIETNE * 30) / 12) * SKLADKA;
  const lista = d.miesiace ?? [0, 6, 12, 24, 36];
  let baza = 0;
  return lista.map((m, i) => {
    const wiek = d.wiek + m / 12;
    const dzielnik = dalszeTrwanie(wiek);
    const kapital = r2(Math.max(0, d.kapital) + skladka * m);
    const brutto = r2(kapital / dzielnik);
    if (i === 0) baza = brutto;
    return { miesiace: m, wiek, dzielnik, kapital, brutto, netto: nettoEmerytury(brutto), wzrost: baza > 0 ? Math.round(((brutto / baza) - 1) * 1000) / 10 : 0 };
  });
}
