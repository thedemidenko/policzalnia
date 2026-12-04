// Ile gotówki trzeba przy zakupie mieszkania i na którym etapie.
// Koszty transakcji liczy kosztyZakupu (taksa, PCC, wpisy). Rynek wtórny: zadatek przy umowie przedwstępnej
// (art. 394 KC), reszta wkładu i koszty przy akcie. Rynek pierwotny: opłata rezerwacyjna do 1% ceny
// (art. 32 ust. 2 ustawy deweloperskiej, Dz.U. 2026 poz. 880), wpłaty na mieszkaniowy rachunek powierniczy,
// koszty przy akcie przeniesienia własności.
import { kosztyZakupu, type Rynek } from './koszty-mieszkania';

const r2 = (x: number) => Math.round(x * 100) / 100;

export interface DaneGotowki {
  cena: number;
  rynek: Rynek;
  pierwsze?: boolean;
  /** kredyt jako % ceny (0 = zakup za gotówkę) */
  kredytProc: number;
  /** zadatek przy umowie przedwstępnej, % ceny (rynek wtórny) */
  zadatekProc?: number;
  /** prowizja pośrednika, % ceny netto */
  posrednik?: number;
}

export interface Etap { nazwa: string; kwota: number; opis: string }

export function gotowkaNaZakup(d: DaneGotowki) {
  const cena = Math.max(0, d.cena);
  const kredyt = r2((cena * Math.min(100, Math.max(0, d.kredytProc))) / 100);
  const wlasne = r2(cena - kredyt);
  const k = kosztyZakupu({ cena, rynek: d.rynek, pierwsze: d.pierwsze, kredyt, posrednik: d.posrednik });
  const posrednik = k.pozycje.filter((p) => p.grupa === 'posrednik').reduce((s, p) => s + p.kwota, 0);
  const etapy: Etap[] = [];
  if (d.rynek === 'wtorny') {
    const zadatek = Math.min(wlasne, r2((cena * (d.zadatekProc ?? 10)) / 100));
    etapy.push({ nazwa: 'Umowa przedwstępna', kwota: zadatek, opis: 'zadatek' });
    etapy.push({ nazwa: 'Akt notarialny', kwota: r2(wlasne - zadatek + k.uNotariusza), opis: 'reszta wkładu + koszty u notariusza' });
  } else {
    const rezerwacja = Math.min(wlasne, r2(cena * 0.01));
    if (rezerwacja > 0) etapy.push({ nazwa: 'Rezerwacja', kwota: rezerwacja, opis: 'opłata rezerwacyjna, max 1% ceny' });
    etapy.push({ nazwa: 'Wpłaty w trakcie budowy', kwota: r2(wlasne - rezerwacja), opis: 'na rachunek powierniczy, w transzach' });
    etapy.push({ nazwa: 'Akt przeniesienia', kwota: k.uNotariusza, opis: 'koszty u notariusza' });
  }
  if (posrednik > 0) etapy.push({ nazwa: 'Pośrednik', kwota: r2(posrednik), opis: 'zwykle przy akcie' });
  const razem = r2(etapy.reduce((s, e) => s + e.kwota, 0));
  return { etapy, razem, kredyt, wlasne, koszty: r2(k.razem), uNotariusza: k.uNotariusza };
}
