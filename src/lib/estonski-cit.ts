// Estoński CIT (ryczałt od dochodów spółek) – ustawa o CIT (tekst jednolity Dz.U. 2026 poz. 554):
// art. 28j (warunki: m.in. zatrudnienie 3 etatów albo wydatki na 3 umowy cywilne, ≥ 50% przychodów nie z pasywów,
// wspólnicy tylko osoby fizyczne; ust. 2 – start: zatrudnienie nie dotyczy roku rozpoczęcia i 2 kolejnych; ust. 3 – mały
// podatnik w 1. roku: 1 etat), art. 28m (podstawa: podzielony zysk netto, ukryte zyski, wydatki niezwiązane z działalnością),
// art. 28o (10% mały podatnik i rozpoczynający, 20% pozostali), art. 4a pkt 10 (mały podatnik – przychody do 2 mln euro).
// Dywidenda: PIT 19% (art. 30a ust. 1 pkt 4), pomniejszony o 90% (przy 10%) albo 70% (przy 20%) ryczałtu przypadającego
// na wspólnika (art. 30a ust. 19). Klasyczny CIT: 9% mały podatnik / 19% (art. 19 ust. 1) + 19% od dywidendy.
// Model kasowy: z kwoty przeznaczonej do wypłaty W spółka płaci ryczałt i dywidendę – dywidenda D = W / (1 + stawka),
// bo ryczałt obciąża wynik w roku wypłaty (w uproszczeniu MF liczy ryczałt od całego zysku: 20% i 25% łącznie).
import { obliczB2B } from './b2b';

const zl0 = (n: number) => Math.floor(Math.max(0, n) + 0.5);
const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export interface DaneSpolki {
  /** zysk przed opodatkowaniem w roku (przychody minus koszty, w tym pensje pracowników) */
  zysk: number;
  maly: boolean;
  /** jaka część zysku trafia do wspólników (0–1); reszta zostaje w spółce */
  wyplata?: number;
  /** dodatkowe roczne koszty spółki względem JDG: pełna księgowość, ZUS jedynego wspólnika itp. */
  kosztySpolki?: number;
}

export interface WynikSpolki {
  podatekSpolki: number;
  dywidenda: number;
  pitDywidendy: number;
  naReke: number;
  zatrzymane: number;
  /** podatki razem / zysk */
  obciazenie: number;
}

export function estonskiCit(x: DaneSpolki): WynikSpolki {
  const r = x.maly ? 0.1 : 0.2, k = x.maly ? 0.9 : 0.7;
  const dostepne = Math.max(0, x.zysk - (x.kosztySpolki ?? 0));
  const w = dostepne * (x.wyplata ?? 1);
  const dywidenda = r2(w / (1 + r));
  const ryczalt = zl0(dywidenda * r);
  const pit = zl0(Math.max(0, dywidenda * 0.19 - k * ryczalt));
  const zatrzymane = r2(dostepne - w);
  return { podatekSpolki: ryczalt, dywidenda, pitDywidendy: pit, naReke: r2(dywidenda - pit), zatrzymane, obciazenie: x.zysk ? r2(((ryczalt + pit) / x.zysk) * 100) : 0 };
}

export function klasycznyCit(x: DaneSpolki): WynikSpolki {
  const stawka = x.maly ? 0.09 : 0.19;
  const dochod = Math.max(0, x.zysk - (x.kosztySpolki ?? 0));
  const cit = zl0(dochod * stawka);
  const poCit = dochod - cit;
  const dywidenda = r2(poCit * (x.wyplata ?? 1));
  const pit = zl0(dywidenda * 0.19);
  return { podatekSpolki: cit, dywidenda, pitDywidendy: pit, naReke: r2(dywidenda - pit), zatrzymane: r2(poCit - dywidenda), obciazenie: x.zysk ? r2(((cit + pit) / x.zysk) * 100) : 0 };
}

/** JDG z tym samym zyskiem (przychód = zysk, bez kosztów), pełny ZUS z chorobowym. */
export function jdg(zysk: number, forma: 'liniowy' | 'skala', rok = 2027) {
  const w = obliczB2B({ rok, faktura: Math.max(0, zysk) / 12, forma, etap: 'pelny' });
  const podatki = r2(w.spoleczne + w.fp + w.zdrowotna + w.podatek);
  return { naReke: w.naReke, spoleczne: r2(w.spoleczne + w.fp), zdrowotna: w.zdrowotna, podatek: w.podatek, obciazenie: zysk ? r2((podatki / zysk) * 100) : 0 };
}
