// Elterngeld (BEEG §§ 2–4a, stan 24.12.2026) i dopłata różnicy przy polskim świadczeniu (art. 68 ust. 2 rozporządzenia 883/2004)

export const EG_MIN = 300;
export const EG_MAX = 1800;
export const EG_DOCHOD_MAX = 2770;
export const EG_LIMIT_DOCHODU = 175_000;
/** projekt reformy (BT-Drs. 21/9748) – urodzenia od 1.11.2027, nieuchwalony */
export const REFORMA = { min: 330, max: 1900, start: 80, dalej: 50, miesiaceStart: 4 };

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

/** § 2 ust. 1–2: procent dochodu netto (67% bazowo, w górę poniżej 1000 €, w dół do 65% powyżej 1200 €) */
export function stawka(netto: number): number {
  const n = Math.max(0, netto);
  if (n < 1000) return Math.min(100, r2(67 + Math.floor((1000 - n) / 2) * 0.1));
  if (n > 1200) return Math.max(65, r2(67 - Math.floor((n - 1200) / 2) * 0.1));
  return 67;
}

export interface DaneEg {
  /** średni miesięczny dochód netto przed porodem (€) */
  netto: number;
  /** średni dochód netto w czasie pobierania (praca do 32 godz./tydz.), € */
  nettoPo?: number;
  /** drugie dziecko do 3 lat albo co najmniej dwoje starszego rodzeństwa do 6 lat */
  rodzenstwo?: boolean;
  /** polskie świadczenie porównywalne za ten sam miesiąc, zł */
  polskieZl?: number;
  kurs?: number;
}

function kwota(netto: number, po: number): number {
  const p = stawka(netto) / 100;
  const baza = Math.min(netto, po > 0 ? EG_DOCHOD_MAX : netto);
  return Math.min(EG_MAX, Math.max(EG_MIN, p * Math.max(0, baza - po)));
}

export function elterngeld(d: DaneEg) {
  const netto = Math.max(0, d.netto);
  const po = Math.max(0, d.nettoPo ?? 0);
  const kurs = d.kurs && d.kurs > 0 ? d.kurs : 4.45;
  const bezPracy = kwota(netto, 0);
  let basis = kwota(netto, po);
  // § 4a ust. 2: Plus najwyżej połowa Basiselterngeld bez dochodu, minimum 150 €
  const surowe = (stawka(netto) / 100) * Math.max(0, Math.min(netto, po > 0 ? EG_DOCHOD_MAX : netto) - po);
  let plus = Math.max(EG_MIN / 2, Math.min(surowe, bezPracy / 2));
  if (d.rodzenstwo) {
    basis += Math.max(75, basis * 0.1);
    plus += Math.max(37.5, plus * 0.1);
  }
  const polskie = Math.max(0, d.polskieZl ?? 0) / kurs;
  return {
    stawka: stawka(netto),
    basis: r2(basis),
    plus: r2(plus),
    doplataBasis: r2(Math.max(0, basis - polskie)),
    doplataPlus: r2(Math.max(0, plus - polskie)),
    polskieEur: r2(polskie),
  };
}

/** ile dostanie jeden rodzic przez m miesięcy: dziś i według projektu reformy (bez pracy w tym czasie) */
export function dzisiajIReforma(netto: number, m: number) {
  const n = Math.max(0, netto);
  const dzis = r2(kwota(n, 0) * m);
  const podw = n < 1000 ? Math.floor((1000 - n) / 2) * 0.1 : 0;
  const ogr = (p: number) => Math.min(REFORMA.max, Math.max(REFORMA.min, (p / 100) * n));
  const a = ogr(Math.min(100, REFORMA.start + podw));
  const b = ogr(REFORMA.dalej + podw);
  const m1 = Math.min(m, REFORMA.miesiaceStart);
  return { dzis, reforma: r2(a * m1 + b * (m - m1)) };
}
