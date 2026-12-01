// Urlop wychowawczy – Kodeks pracy art. 186–186⁸ (do 36 miesięcy, do końca roku 6. urodzin, po 1 miesiącu wyłącznie dla
// każdego rodzica); składki emerytalne i rentowe z budżetu państwa (art. 16 ust. 8 ustawy o sus, Dz.U. 2026 poz. 1474), od
// podstawy 60% prognozowanego przeciętnego wynagrodzenia (art. 18 ust. 5b), nie wyższej niż średnia pensja z 12 miesięcy
// przed urlopem i nie niższej niż 75% płacy minimalnej (ust. 14). Składka emerytalna 19,52% trafia na konto w ZUS.
import stawki from '../data/stawki.json';
import { placaMinimalna } from './wynagrodzenie';

const r2 = (n: number) => Math.round(n * 100) / 100;
const prognozowane = (rok: number) => ((stawki as any).lata?.[rok]?.prognozowane_przecietne?.wartosc ?? 10033) as number;

export function podstawaWychowawczego(rok: number, srednia12: number) {
  const max = r2(prognozowane(rok) * 0.6);
  const min = r2(placaMinimalna(rok) * 0.75);
  return r2(Math.max(min, Math.min(max, srednia12)));
}

/** Składka emerytalna (19,52%) odprowadzona przez budżet za `miesiace` urlopu i – dla porównania – przy pracy za `srednia12`. */
export function kapitalWychowawczego(rok: number, srednia12: number, miesiace: number) {
  const podstawa = podstawaWychowawczego(rok, srednia12);
  const urlop = r2(podstawa * 0.1952 * miesiace);
  const praca = r2(srednia12 * 0.1952 * miesiace);
  return { podstawa, urlop, praca, roznica: r2(praca - urlop) };
}
