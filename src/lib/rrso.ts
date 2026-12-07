// RRSO – rzeczywista roczna stopa oprocentowania (stan prawny XII 2026):
// ustawa o kredycie konsumenckim (t.j. Dz.U. 2025 poz. 1362), załącznik nr 4 – Σ Ck(1+X)^−tk = Σ Dl(1+X)^−Sl,
// czas w latach: rok 365 dni (przestępny 366), równy miesiąc = 1/12 roku; wynik z dokładnością co najmniej do 0,1 pp.
// art. 5 pkt 6–8 – całkowity koszt, całkowita kwota kredytu (bez kredytowanych kosztów), kwota do zapłaty.
// art. 36a – MPKK = K × 10% + K × n/R × 10% (okres ≥ 30 dni), K × 5% (< 30 dni), nie więcej niż 45% K.
// Kodeks cywilny art. 359 § 2¹ – odsetki maksymalne = 2 × (stopa referencyjna NBP + 3,5 pp).
import { odsetkiMaksymalne } from './gotowkowy';
import { rataRowna } from './hipoteczny';

export { odsetkiMaksymalne };

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

/** przepływ: t – lata od pierwszej wypłaty, kwota > 0 – wypłata dla konsumenta, < 0 – spłata lub opłata */
export interface Przeplyw { t: number; kwota: number }

const npv = (p: Przeplyw[], ln1x: number) => p.reduce((s, x) => s + x.kwota * Math.exp(-ln1x * x.t), 0);

/**
 * RRSO jako ułamek (0,1234 = 12,34%). Szukamy ln(1+X) bisekcją – działa też przy chwilówkach z RRSO w tysiącach procent.
 * NaN, gdy przepływy nie mają rozwiązania (np. spłaty mniejsze niż wypłata przy X > −99%).
 */
export function rrso(p: Przeplyw[]): number {
  const wyp = p.filter((x) => x.kwota > 0), spl = p.filter((x) => x.kwota < 0);
  if (!wyp.length || !spl.length) return NaN;
  let lo = -4.6, hi = 12; // X od −99% do ok. 16 mln %
  let flo = npv(p, lo), fhi = npv(p, hi);
  if (Math.sign(flo) === Math.sign(fhi)) return NaN;
  for (let i = 0; i < 200; i++) {
    const m = (lo + hi) / 2, fm = npv(p, m);
    if (Math.sign(fm) === Math.sign(flo)) { lo = m; flo = fm; } else hi = m;
  }
  return Math.exp((lo + hi) / 2) - 1;
}

/** zaokrąglenie RRSO w procentach do 2 miejsc (pkt 3 ppkt 5 załącznika – zwykłe zaokrąglenie) */
export const procent2 = (x: number) => Math.round((x * 100 + 1e-9) * 100) / 100;

const dzienUTC = (iso: string) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / 864e5;
const przestepny = (r: number) => (r % 4 === 0 && r % 100 !== 0) || r % 400 === 0;

/** lata między datami: pełne lata od rocznicy + reszta dni / długość bieżącego roku (365 albo 366) */
export function lataMiedzy(od: string, doD: string): number {
  if (doD < od) return -lataMiedzy(doD, od);
  const r0 = +od.slice(0, 4), md = od.slice(4);
  let pelne = 0;
  const rocznica = (k: number) => {
    let s = `${r0 + k}${md}`;
    if (md === '-02-29' && !przestepny(r0 + k)) s = `${r0 + k}-02-28`;
    return s;
  };
  while (rocznica(pelne + 1) <= doD) pelne++;
  const start = rocznica(pelne), nast = rocznica(pelne + 1);
  return pelne + (dzienUTC(doD) - dzienUTC(start)) / (dzienUTC(nast) - dzienUTC(start));
}

/** MPKK z art. 36a; dni – okres spłaty w dniach */
export function mpkk(K: number, dni: number): number {
  if (dni < 30) return r2(K * 0.05);
  return r2(Math.min(K * 0.45, K * 0.1 + ((K * dni) / 365) * 0.1));
}

export interface Limity {
  mpkk: number;
  /** maksymalne odsetki przy danym harmonogramie (orientacyjnie) */
  odsetkiMax: number;
  /** maksymalny legalny całkowity koszt = MPKK + odsetki maksymalne */
  kosztMax: number;
  /** orientacyjnie najwyższe RRSO dopuszczalne przy tej kwocie i okresie (opłaty pobrane z góry) */
  rrsoMax: number;
}

/** Limity dla kredytu ratalnego (n równych rat miesięcznych): odsetki maksymalne od K, MPKK pobrane przy wypłacie. */
export function limityRat(K: number, n: number, stopaMax: number): Limity {
  const dni = Math.round((n * 365) / 12);
  const m = mpkk(K, dni);
  const rata = rataRowna(K, stopaMax / 100 / 12, n);
  const odsetkiMax = r2(rata * n - K);
  const p: Przeplyw[] = [{ t: 0, kwota: K }, { t: 0, kwota: -m }, ...Array.from({ length: n }, (_, i) => ({ t: (i + 1) / 12, kwota: -rata }))];
  return { mpkk: m, odsetkiMax, kosztMax: r2(m + odsetkiMax), rrsoMax: rrso(p) };
}

/** Limity dla pożyczki spłacanej jednorazowo po `dni` dniach. */
export function limityJednorazowej(K: number, dni: number, stopaMax: number): Limity {
  const m = mpkk(K, dni);
  const odsetkiMax = r2((K * stopaMax) / 100 * (dni / 365));
  const kosztMax = r2(m + odsetkiMax);
  return { mpkk: m, odsetkiMax, kosztMax, rrsoMax: dni > 0 ? Math.pow((K + kosztMax) / K, 365 / dni) - 1 : NaN };
}

export interface DaneRat {
  /** kwota wypłacona do ręki (całkowita kwota kredytu) */
  kwota: number;
  rata: number;
  liczba: number;
  /** opłaty zapłacone z własnej kieszeni przy wypłacie (prowizja, ubezpieczenie jednorazowe) */
  oplataZGory?: number;
  /** opłata co miesiąc obok raty (ubezpieczenie, prowadzenie konta wymagane do kredytu) */
  oplataMies?: number;
  /** ostatnia rata inna niż pozostałe (np. balonowa); 0/undefined = równa */
  ostatnia?: number;
  /** oprocentowanie nominalne w % – gdy znane, pozwala rozdzielić odsetki i koszty pozaodsetkowe */
  nominalne?: number;
}

export interface WynikRat {
  rrso: number;
  doZaplaty: number;
  koszt: number;
  /** stopa wynikająca z samych rat (bez opłat) – ile „oprocentowania” kryje rata */
  stopaRat: number;
  odsetki: number | null;
  pozaodsetkowe: number | null;
  /** kapitał wynikający z rat przy oprocentowaniu nominalnym (kwota + kredytowane koszty) */
  kapital: number | null;
}

export function zRat(x: DaneRat): WynikRat {
  const n = Math.max(1, Math.round(x.liczba));
  const raty = Array.from({ length: n }, (_, i) => (i === n - 1 && x.ostatnia ? x.ostatnia : x.rata));
  const sumaRat = r2(raty.reduce((s, r) => s + r, 0));
  const zGory = Math.max(0, x.oplataZGory ?? 0), mies = Math.max(0, x.oplataMies ?? 0);
  const p: Przeplyw[] = [{ t: 0, kwota: x.kwota }];
  if (zGory) p.push({ t: 0, kwota: -zGory });
  raty.forEach((r, i) => p.push({ t: (i + 1) / 12, kwota: -(r + mies) }));
  const doZaplaty = r2(sumaRat + zGory + mies * n);
  const samRaty: Przeplyw[] = [{ t: 0, kwota: x.kwota }, ...raty.map((r, i) => ({ t: (i + 1) / 12, kwota: -r }))];
  const efRat = rrso(samRaty);
  const stopaRat = Number.isFinite(efRat) ? (Math.pow(1 + efRat, 1 / 12) - 1) * 12 : NaN;
  let odsetki: number | null = null, pozaodsetkowe: number | null = null, kapital: number | null = null;
  if (x.nominalne !== undefined && x.nominalne >= 0) {
    const r = x.nominalne / 100 / 12;
    kapital = r2(raty.reduce((s, rata, i) => s + rata / Math.pow(1 + r, i + 1), 0));
    odsetki = r2(sumaRat - kapital);
    pozaodsetkowe = r2(Math.max(0, kapital - x.kwota) + zGory + mies * n);
  }
  return { rrso: rrso(p), doZaplaty, koszt: r2(doZaplaty - x.kwota), stopaRat, odsetki, pozaodsetkowe, kapital };
}

/** Pożyczka spłacana jednorazowo (np. chwilówka): kwota wypłacona, kwota do zwrotu, liczba dni. */
export function jednorazowa(kwota: number, doZwrotu: number, dni: number) {
  const koszt = r2(doZwrotu - kwota);
  return { koszt, rrso: kwota > 0 && dni > 0 && doZwrotu > 0 ? Math.pow(doZwrotu / kwota, 365 / dni) - 1 : NaN };
}

/** Dowolny harmonogram z datami: wypłaty (kwota > 0) i spłaty (kwota < 0); czas liczony od pierwszej wypłaty. */
export function zHarmonogramu(pozycje: { data: string; kwota: number }[]) {
  const wyp = pozycje.filter((p) => p.kwota > 0).sort((a, b) => (a.data < b.data ? -1 : 1));
  if (!wyp.length) return { rrso: NaN, wyplacono: 0, splacono: 0, koszt: 0, dni: 0, przeplywy: [] as Przeplyw[] };
  const start = wyp[0].data;
  const przeplywy = pozycje.map((p) => ({ t: lataMiedzy(start, p.data), kwota: p.kwota }));
  const wyplacono = r2(wyp.reduce((s, p) => s + p.kwota, 0));
  const splacono = r2(-pozycje.filter((p) => p.kwota < 0).reduce((s, p) => s + p.kwota, 0));
  const ostatnia = pozycje.reduce((m, p) => (p.data > m ? p.data : m), start);
  return { rrso: rrso(przeplywy), wyplacono, splacono, koszt: r2(splacono - wyplacono), dni: dzienUTC(ostatnia) - dzienUTC(start), przeplywy };
}
