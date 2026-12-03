// Lekka część działu /wskazniki/: formaty i wyliczenia używane też przez widżety w przeglądarce (bez powiatów i historii).
import d from '../data/wskazniki.json';
import dec from '../data/mediana-decyle.json';
import infl from '../data/inflacja.json';
import { rataRowna } from './hipoteczny';

const L30 = d.limit30 as Record<string, number>;
const RR = infl.rr as Record<string, (number | null)[]>;
const r2 = (n: number) => Math.round(n * 100 + 1e-7) / 100;
const grupuj = (s: string) => s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
export const liczba = (n: number, dz = 2) => { const [a, b] = Math.abs(n).toFixed(dz).split('.'); return `${n < 0 ? '−' : ''}${grupuj(a)}${b ? `,${b}` : ''}`; };
export const kwota = (n: number) => `${liczba(n, Math.abs(n - Math.round(n)) < 0.005 ? 0 : 2)} zł`;
export const MIESIAC_DECYLI = dec.miesiac;
export const limitRoku = (rok: number) => L30[rok];
/** Najnowsza inflacja r/r: szybki szacunek, jeśli jest nowszy niż pełne dane. */
export const INFLACJA_RR = d.inflacja_szybki.miesiac > infl.ostatni ? d.inflacja_szybki.rr : r2((RR[infl.ostatni.slice(0, 4)][+infl.ostatni.slice(5) - 1] as number) - 100);
/** Jaki odsetek zatrudnionych zarabia mniej – interpolacja liniowa między decylami GUS (10–90%). */
export const DECYLE = dec.decyle as number[][];
export function percentyl(brutto: number, kol = 0): { od: number; do: number; opis: string } {
  const x = DECYLE.map((w) => w[kol]);
  if (brutto < x[0]) return { od: 0, do: 10, opis: 'poniżej pierwszego decyla' };
  if (brutto === x[0]) return { od: 0, do: 10, opis: 'na poziomie płacy minimalnej (pierwszy decyl)' };
  if (brutto >= x[8]) return { od: 90, do: 100, opis: 'w 10% najlepiej zarabiających' };
  const i = x.findIndex((v, j) => j < 8 && brutto >= v && brutto < x[j + 1]);
  const p = (i + 1) * 10 + ((brutto - x[i]) / (x[i + 1] - x[i])) * 10;
  return { od: p, do: p, opis: `zarabia więcej niż ok. ${Math.round(p)}% zatrudnionych` };
}
/** Miesiąc, w którym pensja przekracza roczny limit 30-krotności (1–12), oraz oszczędność na składkach pracownika. */
export function przekroczenie30(brutto: number, rok: number): { miesiac: number; nadwyzka: number; skladki: number; firma: number } | null {
  const l = L30[rok];
  if (!l || brutto * 12 <= l) return null;
  const nadwyzka = r2(brutto * 12 - l);
  return { miesiac: Math.floor(l / brutto + 1e-9) + 1, nadwyzka, skladki: r2(nadwyzka * 0.1126), firma: r2(nadwyzka * 0.1626) };
}
/** Rata równa kredytu przy oprocentowaniu zmienionym o `pp` punktów procentowych. */
export const rataPrzy = (kw_: number, lata: number, opr: number, pp = 0) => r2(rataRowna(kw_, Math.max(0, opr + pp) / 1200, lata * 12));
/** Realna zmiana pensji: podwyżka % wobec inflacji %. */
export const realnie = (podwyzka: number, inflacja: number) => r2(((1 + podwyzka / 100) / (1 + inflacja / 100) - 1) * 100);
