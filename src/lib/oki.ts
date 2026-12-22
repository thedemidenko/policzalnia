// Osobiste konto inwestycyjne (OKI) – ustawa z 3 lipca 2026 r. (Dz.U. 2026 poz. 1098), od 1.01.2027.
// Art. 23 (średnia wartość: suma dziennych wycen / dni roku – OKI-IN, Dz.U. 2026 poz. 1569, § 7 pkt 8), art. 25 i 43 (stawka),
// art. 26 (zwolnienia: 25 000 zł oszczędności w ramach łącznych 100 000 zł; najpierw oszczędności), art. 63 Ordynacji (pełne złote).
export const LIMIT_OSZCZEDNOSCI = 25000;
export const LIMIT_LACZNY = 100000;
export const STAWKA_2027 = 0.0085;
/** od 2028 r.: 19% stopy referencyjnej NBP z 31.10 poprzedniego roku, w dół do 0,01%, co najmniej 0,1% */
export const stawkaOki = (stopaNbp: number) => Math.max(0.1, Math.floor(stopaNbp * 19 + 1e-9) / 100) / 100;
export const BELKA = 0.19;

const zl = (n: number) => Math.floor(n + 0.5 + 1e-9);

export interface Srednie {
  /** lokaty i konta w zł, obligacje skarbowe oszczędnościowe */
  oszczednosci: number;
  /** polskie akcje, obligacje w zł, fundusze i ETF-y z co najmniej 70% takich aktywów */
  polskie: number;
  /** pozostałe: zagraniczne akcje, globalne ETF-y, waluty */
  zagraniczne: number;
}

/** podstawa podatku w podziale na grupy (art. 26 ust. 1 i 2) */
export function podstawaOki(s: Srednie): Srednie & { zwolnione: number } {
  const zwO = Math.min(s.oszczednosci, LIMIT_OSZCZEDNOSCI);
  const zwP = Math.min(s.polskie, LIMIT_LACZNY - zwO);
  return { oszczednosci: s.oszczednosci - zwO, polskie: s.polskie - zwP, zagraniczne: s.zagraniczne, zwolnione: zwO + zwP };
}

export function podatekOki(s: Srednie, stawka = STAWKA_2027): number {
  const b = podstawaOki(s);
  return zl(zl(b.oszczednosci + b.polskie + b.zagraniczne) * stawka);
}

/** średnia roczna kwoty trzymanej na OKI przez część roku */
export const sredniaRoczna = (kwota: number, dni: number, dniRoku = 365) => (kwota * Math.min(dni, dniRoku)) / dniRoku;

export interface Portfel extends Srednie {
  stopaO: number;
  stopaP: number;
  stopaZ: number;
  lata: number;
  /** stopa referencyjna NBP przyjęta od 2028 r. */
  stopaNbp: number;
}
export interface Grupa { oki: number; zwykle: number }
export interface WynikOki {
  podatekRok1: number;
  /** suma podatku od wartości przez cały okres */
  podatekOki: number;
  podatekBelki: number;
  oszczednosci: Grupa;
  polskie: Grupa;
  zagraniczne: Grupa;
  okiRazem: number;
  zwykleRazem: number;
}

/**
 * Porównanie „kup i trzymaj” z wpłatą na początku 2027 r. Oszczędności: odsetki raz w roku (poza OKI Belka co roku).
 * Inwestycje: poza OKI Belka raz, przy sprzedaży na końcu. Podatek OKI pobieramy z kapitału na koniec każdego roku.
 */
export function porownajOki(p: Portfel): WynikOki {
  const k = { o: p.oszczednosci, p: p.polskie, z: p.zagraniczne };
  const r = { o: p.stopaO / 100, p: p.stopaP / 100, z: p.stopaZ / 100 };
  let suma = 0, rok1 = 0;
  for (let i = 0; i < p.lata; i++) {
    const sr = { oszczednosci: k.o, polskie: k.p * (1 + r.p / 2), zagraniczne: k.z * (1 + r.z / 2) };
    const b = podstawaOki(sr), st = i === 0 ? STAWKA_2027 : stawkaOki(p.stopaNbp);
    const t = podatekOki(sr, st);
    if (i === 0) rok1 = t;
    suma += t;
    k.o = Math.max(0, k.o * (1 + r.o) - b.oszczednosci * st);
    k.p = Math.max(0, k.p * (1 + r.p) - b.polskie * st);
    k.z = Math.max(0, k.z * (1 + r.z) - b.zagraniczne * st);
  }
  const n = p.lata;
  const brO = p.oszczednosci * Math.pow(1 + r.o * (1 - BELKA), n);
  const poBelce = (kap: number, s: number) => { const w = kap * Math.pow(1 + s, n); return w - Math.max(0, w - kap) * BELKA; };
  const zP = poBelce(p.polskie, r.p), zZ = poBelce(p.zagraniczne, r.z);
  const belkaO = p.oszczednosci > 0 ? ((brO - p.oszczednosci) / (1 - BELKA)) * BELKA : 0;
  const belkaI = (kap: number, s: number) => Math.max(0, kap * Math.pow(1 + s, n) - kap) * BELKA;
  return {
    podatekRok1: rok1, podatekOki: suma, podatekBelki: belkaO + belkaI(p.polskie, r.p) + belkaI(p.zagraniczne, r.z),
    oszczednosci: { oki: k.o, zwykle: brO }, polskie: { oki: k.p, zwykle: zP }, zagraniczne: { oki: k.z, zwykle: zZ },
    okiRazem: k.o + k.p + k.z, zwykleRazem: brO + zP + zZ,
  };
}
