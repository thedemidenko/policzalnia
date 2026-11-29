// Renta wdowia – wypłata dwóch świadczeń w zbiegu (art. 95a ustawy o emeryturach i rentach z FUS, Dz.U. 2026 poz. 1533):
// do wyboru 100% renty rodzinnej + udział własnego świadczenia albo 100% własnego świadczenia + udział renty rodzinnej.
// Udział: 15% od 1.07.2025 do 31.12.2026, 25% od 1.01.2027 (art. 13 ustawy z 26.07.2024, Dz.U. 2024 poz. 1243).
// Suma nie może przekroczyć trzykrotności najniższej emerytury (art. 95a ust. 4) – nadwyżka pomniejsza wypłatę (ust. 7).
// Renta rodzinna dla jednej osoby: 85% świadczenia zmarłego (art. 73 ust. 1 pkt 1), nie mniej niż najniższa (art. 85 ust. 2).
import dane from '../data/emerytura.json';
import { nettoEmerytury } from './emerytura';

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
export const NAJNIZSZA = dane.minimalna.kwota;
/** limit świadczeń w zbiegu – 3 × najniższa emerytura (od 1.03.2026 do 28.02.2027: 5935,47 zł) */
export const LIMIT = r2(3 * NAJNIZSZA);
export const udzial = (rok: number) => (rok >= 2027 ? 0.25 : 0.15);

/** Renta rodzinna dla jednej osoby z emerytury (renty) zmarłego małżonka. */
export const rentaRodzinna = (swiadczenieZmarlego: number) => r2(Math.max(swiadczenieZmarlego * 0.85, NAJNIZSZA));

export interface Wariant { pelne: number; czesc: number; suma: number }
export interface WynikRentyWdowiej {
  /** 100% renty rodzinnej + udział własnego świadczenia */
  wariantRodzinna: Wariant;
  /** 100% własnego świadczenia + udział renty rodzinnej */
  wariantWlasne: Wariant;
  lepszy: 'rodzinna' | 'wlasne';
  udzial: number;
  /** suma przed limitem */
  przedLimitem: number;
  pomniejszenie: number;
  brutto: number;
  netto: number;
  /** wyższe z dwóch świadczeń – tyle przysługiwałoby bez renty wdowiej */
  bezZbiegu: number;
  zysk: number;
}

export function obliczRenteWdowia(x: { wlasne: number; rodzinna: number; rok: number }): WynikRentyWdowiej {
  const w = r2(Math.max(0, x.wlasne)), r = r2(Math.max(0, x.rodzinna)), u = udzial(x.rok);
  const wariantRodzinna = { pelne: r, czesc: r2(w * u), suma: 0 };
  wariantRodzinna.suma = r2(wariantRodzinna.pelne + wariantRodzinna.czesc);
  const wariantWlasne = { pelne: w, czesc: r2(r * u), suma: 0 };
  wariantWlasne.suma = r2(wariantWlasne.pelne + wariantWlasne.czesc);
  const lepszy = wariantRodzinna.suma > wariantWlasne.suma ? 'rodzinna' : 'wlasne';
  const przedLimitem = Math.max(wariantRodzinna.suma, wariantWlasne.suma);
  const brutto = r2(Math.min(przedLimitem, LIMIT));
  const bezZbiegu = Math.max(w, r);
  return {
    wariantRodzinna, wariantWlasne, lepszy, udzial: u, przedLimitem, pomniejszenie: r2(przedLimitem - brutto),
    brutto, netto: nettoEmerytury(brutto), bezZbiegu, zysk: r2(brutto - bezZbiegu),
  };
}
