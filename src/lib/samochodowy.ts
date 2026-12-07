// Kredyt samochodowy dla osoby prywatnej (stan prawny XII 2026):
// ustawa o kredycie konsumenckim (t.j. Dz.U. 2025 poz. 1362) – art. 3 (do 255 550 zł), art. 5 pkt 6–7 (całkowity koszt,
// całkowita kwota kredytu bez kredytowanych kosztów), art. 36a (MPKK), załącznik nr 4 (RRSO);
// Kodeks cywilny art. 359 § 2¹ (odsetki maksymalne);
// ustawa o PCC (t.j. Dz.U. 2026 poz. 191) art. 7 ust. 1 pkt 1 lit. a – 2% od wartości rynkowej rzeczy ruchomej,
// art. 9 pkt 6 – zwolnienie do 3000 zł (od 3.11.2026), art. 10 – deklaracja PCC-3 i zapłata w 14 dni.
import { limityRat, rrso, type Przeplyw } from './rrso';

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
const zl0 = (n: number) => Math.round(n + 1e-9);

export const PCC_STAWKA = 0.02;
export const PCC_ZWOLNIENIE = 3000;
export const LIMIT_KONSUMENCKI = 255550;

export interface DaneAuta {
  cena: number;
  /** wkład własny w zł */
  wklad: number;
  /** liczba rat miesięcznych */
  okres: number;
  /** oprocentowanie nominalne, % rocznie */
  oprocentowanie: number;
  /** prowizja, % całkowitej kwoty kredytu */
  prowizja: number;
  /** prowizja doliczona do kredytu (true) czy płacona z góry */
  kredytowana: boolean;
  /** rata balonowa w zł – płatna razem z ostatnią ratą (0 = brak) */
  balon?: number;
  /** roczna składka AC płacona na początku każdego roku umowy (0 = brak) */
  ac?: number;
  /** auto od osoby prywatnej – PCC 2% */
  odOsobyPrywatnej?: boolean;
  /** szacowany spadek wartości auta, % rocznie */
  spadek?: number;
}

export interface Miesiac { m: number; rata: number; odsetki: number; kapital: number; saldo: number }
export interface Rok { rok: number; zaplacono: number; odsetki: number; saldo: number; wartosc: number }

/** rata annuitetowa z balonem B płaconym na końcu (razem z ostatnią ratą) */
export function rataZBalonem(S: number, rRoczna: number, n: number, B: number): number {
  const r = rRoczna / 100 / 12;
  if (n <= 0) return 0;
  if (Math.abs(r) < 1e-12) return (S - B) / n;
  return ((S - B / Math.pow(1 + r, n)) * r) / (1 - Math.pow(1 + r, -n));
}

/** harmonogram: odsetki co miesiąc od salda, ostatnia płatność domyka saldo (z balonem) */
export function harmonogram(S: number, rRoczna: number, n: number, B = 0): Miesiac[] {
  const r = rRoczna / 100 / 12;
  const rata = r2(rataZBalonem(S, rRoczna, n, B));
  let saldo = S;
  const wynik: Miesiac[] = [];
  for (let m = 1; m <= n; m++) {
    const odsetki = r2(saldo * r);
    const placone = m === n ? r2(saldo + odsetki) : rata;
    const kapital = r2(placone - odsetki);
    saldo = r2(saldo - kapital);
    wynik.push({ m, rata: placone, odsetki, kapital, saldo: Math.max(0, saldo) });
  }
  return wynik;
}

export function oblicz(x: DaneAuta, stopaMax: number) {
  const n = Math.max(1, Math.round(x.okres));
  const wklad = Math.min(Math.max(0, x.wklad), x.cena);
  const K = r2(x.cena - wklad); // całkowita kwota kredytu
  const prowizja = r2((K * Math.max(0, x.prowizja)) / 100);
  const S = r2(K + (x.kredytowana ? prowizja : 0)); // kapitał do spłaty
  const B = Math.min(Math.max(0, x.balon ?? 0), S);
  const plan = harmonogram(S, x.oprocentowanie, n, B);
  const rata = plan[0]?.rata ?? 0;
  const ostatnia = plan[n - 1]?.rata ?? 0;
  const sumaRat = r2(plan.reduce((s, p) => s + p.rata, 0));
  const odsetki = r2(plan.reduce((s, p) => s + p.odsetki, 0));
  const prowizjaZGory = x.kredytowana ? 0 : prowizja;
  const doZaplaty = r2(sumaRat + prowizjaZGory);
  const koszt = r2(doZaplaty - K);

  const przeplywy: Przeplyw[] = [{ t: 0, kwota: K }];
  if (prowizjaZGory) przeplywy.push({ t: 0, kwota: -prowizjaZGory });
  plan.forEach((p) => przeplywy.push({ t: p.m / 12, kwota: -p.rata }));
  const rrsoBez = rrso(przeplywy);

  const lata = Math.ceil(n / 12);
  const ac = Math.max(0, x.ac ?? 0);
  const kosztAc = r2(ac * lata);
  const zAc = ac ? rrso([...przeplywy, ...Array.from({ length: lata }, (_, i) => ({ t: i, kwota: -ac }))]) : rrsoBez;

  const pcc = x.odOsobyPrywatnej && x.cena > PCC_ZWOLNIENIE ? zl0(zl0(x.cena) * PCC_STAWKA) : 0;
  const spadek = Math.max(0, x.spadek ?? 0) / 100;
  const roczne: Rok[] = Array.from({ length: lata }, (_, i) => {
    const od = i * 12, doM = Math.min(n, (i + 1) * 12);
    const fragment = plan.slice(od, doM);
    return {
      rok: i + 1,
      zaplacono: r2(fragment.reduce((s, p) => s + p.rata, 0)),
      odsetki: r2(fragment.reduce((s, p) => s + p.odsetki, 0)),
      saldo: plan[doM - 1].saldo,
      wartosc: r2(x.cena * Math.pow(1 - spadek, doM / 12)),
    };
  });
  // saldo przed spłatą balonu (koniec umowy, przed ostatnią płatnością) i wartość auta wtedy
  const saldoPrzedBalonem = n > 1 ? plan[n - 2].saldo : S;
  const wartoscNaKoniec = r2(x.cena * Math.pow(1 - spadek, n / 12));

  const limity = limityRat(K, n, stopaMax);
  return {
    K, S, prowizja, prowizjaZGory, B, rata, ostatnia, sumaRat, odsetki, doZaplaty, koszt,
    rrso: rrsoBez, rrsoZAc: zAc, kosztAc, pcc,
    kosztAuta: r2(wklad + doZaplaty + kosztAc + pcc),
    plan, roczne, saldoPrzedBalonem, wartoscNaKoniec,
    mpkk: limity.mpkk, pozaodsetkowe: prowizja, ponadMpkk: r2(Math.max(0, prowizja - limity.mpkk)),
    ponadOdsetki: x.oprocentowanie > stopaMax + 1e-9, konsumencki: K <= LIMIT_KONSUMENCKI,
  };
}
export type WynikAuta = ReturnType<typeof oblicz>;

/** ten sam kredyt jako gotówkowy: bez balonu i bez AC */
export function gotowkowy(K: number, okres: number, oprocentowanie: number, prowizjaProc: number, kredytowana: boolean) {
  const n = Math.max(1, Math.round(okres));
  const prow = r2((K * prowizjaProc) / 100);
  const S = r2(K + (kredytowana ? prow : 0));
  const plan = harmonogram(S, oprocentowanie, n);
  const sumaRat = r2(plan.reduce((s, p) => s + p.rata, 0));
  const doZaplaty = r2(sumaRat + (kredytowana ? 0 : prow));
  const p: Przeplyw[] = [{ t: 0, kwota: K }];
  if (!kredytowana && prow) p.push({ t: 0, kwota: -prow });
  plan.forEach((x) => p.push({ t: x.m / 12, kwota: -x.rata }));
  return { rata: plan[0]?.rata ?? 0, doZaplaty, koszt: r2(doZaplaty - K), rrso: rrso(p) };
}
