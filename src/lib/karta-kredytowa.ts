// Karta kredytowa – spłata zadłużenia wpłatami minimalnymi albo stałą kwotą.
// Model: odsetki naliczane co miesiąc od salda (stopa roczna / 12), bez okresu bezodsetkowego (dług już „rolowany”),
// spłata minimalna = % zadłużenia z wyciągu (z odsetkami), nie mniej niż kwota minimalna. Oprocentowanie kart
// zwykle równa się odsetkom maksymalnym z art. 359 § 2¹ Kodeksu cywilnego (2 × (stopa referencyjna NBP + 3,5 pp)).
import { rataRowna } from './hipoteczny';
export { odsetkiMaksymalne } from './gotowkowy';

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
const MAKS_MIES = 1200;

export interface DaneKarty {
  saldo: number;
  /** oprocentowanie roczne w % */
  oproc: number;
  /** spłata minimalna w % zadłużenia */
  minProc?: number;
  /** spłata minimalna nie mniejsza niż (zł) */
  minKwota?: number;
  /** stała wpłata miesięczna zamiast minimalnej */
  stala?: number;
  /** opłata za kartę miesięcznie (zł) */
  oplata?: number;
}

export interface WynikKarty {
  miesiace: number;
  odsetki: number;
  oplaty: number;
  wplaty: number;
  pierwsza: number;
  /** false – wpłata nie pokrywa odsetek, dług nigdy się nie skończy */
  splacony: boolean;
  /** saldo na koniec kolejnych lat */
  lata: { rok: number; saldo: number; odsetki: number }[];
}

export function splata(d: DaneKarty): WynikKarty {
  const r = d.oproc / 100 / 12, minProc = d.minProc ?? 3, minKwota = d.minKwota ?? 50, opl = d.oplata ?? 0;
  let saldo = d.saldo, odsetki = 0, oplaty = 0, wplaty = 0, m = 0, pierwsza = 0, odsRok = 0;
  const lata: WynikKarty['lata'] = [];
  while (saldo > 0.004 && m < MAKS_MIES) {
    m++;
    const ods = r2(saldo * r);
    saldo = r2(saldo + ods + opl);
    odsetki += ods; oplaty += opl; odsRok += ods;
    const plat = Math.min(saldo, d.stala ?? Math.max(minKwota, r2(saldo * minProc / 100)));
    if (m === 1) pierwsza = plat;
    if (plat <= ods + opl && plat < saldo) { lata.push({ rok: Math.ceil(m / 12), saldo, odsetki: r2(odsRok) }); return { miesiace: Infinity, odsetki: r2(odsetki), oplaty: r2(oplaty), wplaty: r2(wplaty), pierwsza, splacony: false, lata }; }
    saldo = r2(saldo - plat); wplaty += plat;
    if (m % 12 === 0 || saldo <= 0.004) { lata.push({ rok: Math.ceil(m / 12), saldo: Math.max(0, saldo), odsetki: r2(odsRok) }); odsRok = 0; }
  }
  return { miesiace: saldo > 0.004 ? Infinity : m, odsetki: r2(odsetki), oplaty: r2(oplaty), wplaty: r2(wplaty), pierwsza, splacony: saldo <= 0.004, lata };
}

/** Stała wpłata, która spłaci dług w n miesięcy. */
export const wplataNa = (saldo: number, oproc: number, n: number, oplata = 0) => Math.ceil(r2((rataRowna(saldo, oproc / 100 / 12, n) + oplata) * 100)) / 100;

/** Najmniejsza wpłata, przy której dług w ogóle maleje (pokrywa odsetki z pierwszego miesiąca). */
export const progMalenia = (saldo: number, oproc: number, oplata = 0) => r2(saldo * oproc / 100 / 12 + oplata);
