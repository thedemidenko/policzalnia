// Kolejne orzeczenie o niepełnosprawności lub jej stopniu (ustawa o rehabilitacji, t.j. Dz.U. 2026 poz. 884):
// art. 6ba ust. 1 – wniosek nie wcześniej niż 2 miesiące przed upływem ważności; ust. 2 – o stopień po orzeczeniu dziecięcym 3 miesiące;
// art. 6bb ust. 1 – przy wniosku złożonym w okresie ważności stare orzeczenie działa do dnia wydania kolejnego ostatecznego,
//   nie dłużej niż do ostatniego dnia szóstego miesiąca po dacie ważności. Ust. 2 (wyjątek dla kończących 16 lat) uchylono – Dz.U. 2024 poz. 1494.
import { dniWMiesiacu, dodajMiesiace } from './daty';

export type Rodzaj = 'dorosly' | 'dziecko' | 'szesnascie';
export type Stan = 'za-wczesnie' | 'teraz' | 'po-terminie';

export function kolejneOrzeczenie(x: { rodzaj: Rodzaj; wazneDo: string; dzis: string }): { od: string; najdluzej: string; stan: Stan } {
  const od = dodajMiesiace(x.wazneDo, x.rodzaj === 'szesnascie' ? -3 : -2);
  const m = dodajMiesiace(x.wazneDo.slice(0, 7) + '-01', 6);
  const najdluzej = `${m.slice(0, 7)}-${String(dniWMiesiacu(+m.slice(0, 4), +m.slice(5, 7))).padStart(2, '0')}`;
  return { od, najdluzej, stan: x.dzis < od ? 'za-wczesnie' : x.dzis > x.wazneDo ? 'po-terminie' : 'teraz' };
}
