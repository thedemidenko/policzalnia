// Ile gotówki trzeba mieć na start: wkład, koszty transakcji i rezerwa; ile potrwa odkładanie.
import { kosztyZakupu, type Rynek } from './koszty-mieszkania';
import { r2 } from './format';

export interface DaneWkladu { cena: number; procent: number; rynek: Rynek; pierwsze: boolean; /** na wykończenie i rezerwę */ rezerwa: number; mam: number; miesiecznie: number; /** % rocznie po podatku */ zysk: number }
export function planWkladu(x: DaneWkladu) {
  const wklad = r2((x.cena * x.procent) / 100), koszty = kosztyZakupu({ cena: x.cena, rynek: x.rynek, pierwsze: x.pierwsze, kredyt: x.cena - wklad, wycena: 500 }).razem;
  const razem = r2(wklad + koszty + x.rezerwa), g = Math.pow(1 + x.zysk / 100, 1 / 12) - 1;
  let s = x.mam, m = 0;
  while (s < razem && m < 600) { s = s * (1 + g) + x.miesiecznie; m++; }
  return { wklad, koszty, razem, kredyt: r2(x.cena - wklad), miesiace: s >= razem ? m : null };
}
/** Gwarancja w rodzinnym kredycie mieszkaniowym (art. 3 ust. 3b, art. 4a – Dz.U. 2026 poz. 1396): uzupełnia wkład do 20%, do 100 000 zł, razem z wkładem do 200 000 zł; opłata 1%. */
export function gwarancjaRKM(wydatki: number, wklad: number): { gwarancja: number; oplata: number; miesciSie: boolean } {
  const g = Math.max(0, r2(wydatki * 0.2 - wklad));
  return { gwarancja: g, oplata: r2(g * 0.01), miesciSie: g <= 100000 && g + wklad <= 200000 };
}
