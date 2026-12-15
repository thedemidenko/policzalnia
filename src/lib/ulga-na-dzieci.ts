// Ulga na dzieci – art. 27f ustawy o PIT (t.j. Dz.U. 2026 poz. 592), rozliczenie za 2026 r.:
// ust. 1 – miesięcznie 92,67 zł na 1. i 2. dziecko, 166,67 zł na 3., 225 zł na 4. i kolejne
// (rocznie 1112,04 / 2000,04 / 2700 zł); liczy się każdy miesiąc, w którym rodzic choćby przez jeden dzień sprawował władzę rodzicielską.
// Przy jednym małoletnim dziecku limit dochodów (z kosztami i składkami społecznymi odjętymi): 112 000 zł – małżonkowie przez
// cały rok łącznie i samotny rodzic, 56 000 zł – pozostali; limitu nie ma przy dziecku z orzeczeniem o niepełnosprawności.
// Dziecko pełnoletnie do 25 lat uczące się – gdy jego dochody (bez renty rodzinnej) nie przekroczyły 12-krotności renty
// socjalnej (za 2026 r.: 12 × 1978,49 = 23 741,88 zł); z zasiłkiem pielęgnacyjnym lub rentą socjalną – bez limitu wieku.
// Ust. 2b–2d – niewykorzystana ulga wraca do wysokości składek społecznych i zdrowotnej (u małżonków – łącznie obojga).
// Ulgę odlicza się tylko od podatku według skali.
import { pit, podatekSkala } from './ikze';
import stawki from '../data/stawki.json';

export type StatusDziecka = 'maloletnie' | 'uczace' | 'niepelnosprawne';
export type Sytuacja = 'malzenstwo' | 'samotny' | 'inny';
export interface Dziecko { status: StatusDziecka; od: number; do: number; dochod?: number }
export interface DaneUlgi { sytuacja: Sytuacja; dzieci: Dziecko[]; bruttoA: number; bruttoB?: number; rok?: number }

export const STAWKI_MIES = [92.67, 92.67, 166.67, 225];
export const ROCZNIE = [1112.04, 1112.04, 2000.04, 2700];
export const LIMIT_DZIECKA = 23741.88;
export const LIMIT_JEDNO = { malzenstwo: 112000, samotny: 112000, inny: 56000 } as const;

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
const stawkaDla = (k: number) => STAWKI_MIES[Math.min(k, 4) - 1];

export interface Rozliczenie { brutto: number; spoleczne: number; zdrowotna: number; dochod: number; podatek: number }

/** Etat przez cały rok: koszty 3000 zł, składki pracownika z limitem 30-krotności, PIT ze skali po kwocie zmniejszającej. */
export function rozliczEtat(brutto: number, rok = 2026): Rozliczenie {
  const lim = (stawki.lata as Record<string, { limit_30_krotnosci?: { wartosc: number } }>)[String(rok)]?.limit_30_krotnosci?.wartosc ?? 282600;
  const spoleczne = r2(Math.min(brutto, lim) * 0.1126 + brutto * 0.0245);
  const koszty = Math.min(3000, Math.max(0, brutto - spoleczne));
  const dochod = Math.max(0, r2(brutto - koszty - spoleczne));
  const zdrowotna = r2(Math.max(0, brutto - spoleczne) * 0.09);
  return { brutto, spoleczne, zdrowotna, dochod, podatek: Math.round(podatekSkala(Math.round(dochod), pit(rok))) };
}

export interface WynikDziecka extends Dziecko { uprawnione: boolean; powod?: string; kwota: number; miesiace: number }
export interface WynikUlgi {
  dzieci: WynikDziecka[];
  miesieczne: number[];
  ulga: number;
  limitDochodu: number | null;
  dochodDoLimitu: number;
  przekroczony: boolean;
  utraconaLimitem: number;
  a: Rozliczenie; b: Rozliczenie | null;
  odliczonaA: number; odliczonaB: number; zwrot: number; limitZwrotu: number; przepada: number; korzysc: number;
}

export function obliczUlge(x: DaneUlgi): WynikUlgi {
  const rok = x.rok ?? 2026;
  const a = rozliczEtat(x.bruttoA, rok);
  const b = x.sytuacja === 'malzenstwo' ? rozliczEtat(x.bruttoB ?? 0, rok) : null;
  const dochodDoLimitu = r2(a.dochod + (b?.dochod ?? 0));
  const limit = LIMIT_JEDNO[x.sytuacja];

  const dzieci: WynikDziecka[] = x.dzieci.map((d) => {
    const od = Math.min(12, Math.max(1, Math.round(d.od))), doM = Math.min(12, Math.max(od, Math.round(d.do)));
    if (d.status === 'uczace' && (d.dochod ?? 0) > LIMIT_DZIECKA) return { ...d, od, do: doM, uprawnione: false, powod: 'dochód dziecka ponad limit', kwota: 0, miesiace: 0 };
    return { ...d, od, do: doM, uprawnione: true, kwota: 0, miesiace: 0 };
  });

  const miesieczne: number[] = [];
  let utraconaLimitem = 0;
  let przekroczony = false;
  for (let m = 1; m <= 12; m++) {
    const akt = dzieci.filter((d) => d.uprawnione && m >= d.od && m <= d.do);
    let suma = 0;
    akt.forEach((d, i) => { const s = stawkaDla(i + 1); d.kwota = r2(d.kwota + s); d.miesiace++; suma += s; });
    // jedno dziecko w miesiącu (bez orzeczenia) – limit dochodu
    if (akt.length === 1 && akt[0].status !== 'niepelnosprawne' && dochodDoLimitu > limit) {
      przekroczony = true; utraconaLimitem = r2(utraconaLimitem + suma);
      akt[0].kwota = r2(akt[0].kwota - suma); suma = 0;
    }
    miesieczne.push(r2(suma));
  }
  dzieci.forEach((d) => { if (d.uprawnione && d.kwota <= 0 && d.miesiace) { d.uprawnione = false; d.powod = 'dochód rodziców ponad limit'; } });
  const ulga = r2(miesieczne.reduce((s, v) => s + v, 0));

  // najpierw od podatku tego, kto płaci więcej, potem od drugiego; reszta wraca do sumy składek
  const [p1, p2] = b && b.podatek > a.podatek ? [b, a] : [a, b];
  const od1 = Math.min(ulga, p1.podatek);
  const od2 = p2 ? Math.min(ulga - od1, p2.podatek) : 0;
  const odliczonaA = p1 === a ? od1 : od2, odliczonaB = p1 === a ? od2 : od1;
  const limitZwrotu = r2(a.spoleczne + a.zdrowotna + (b ? b.spoleczne + b.zdrowotna : 0));
  const reszta = r2(ulga - od1 - od2);
  const zwrot = r2(Math.min(reszta, limitZwrotu));
  return {
    dzieci, miesieczne, ulga, limitDochodu: limit, dochodDoLimitu, przekroczony, utraconaLimitem,
    a, b, odliczonaA: r2(odliczonaA), odliczonaB: r2(odliczonaB), zwrot, limitZwrotu, przepada: r2(reszta - zwrot), korzysc: r2(od1 + od2 + zwrot),
  };
}
