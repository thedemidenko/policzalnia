// Marża i narzut – cena sprzedaży, zysk na sztuce, próg rentowności (stan prawny XII 2026).
// Definicje: marża = zysk / cena sprzedaży netto, narzut = zysk / koszt jednostkowy (zakup + koszty sprzedaży).
// VAT: czynny podatnik liczy marżę od cen netto (VAT naliczony od zakupu odlicza);
// podatnik zwolniony (art. 113 ustawy o VAT) – nie odlicza VAT, więc koszt zakupu jest z VAT, a cena bez VAT;
// procedura marży – ustawa o VAT (t.j. Dz.U. 2026 poz. 1263) art. 120 ust. 4: podstawa = (kwota sprzedaży − kwota nabycia)
// pomniejszona o podatek, czyli VAT = marża × s/(1+s); ust. 10 – towar nabyty m.in. od osoby prywatnej lub zwolnionego;
// faktura z wyrazami „procedura marży – towary używane” (art. 106e ust. 3). Ujemna marża – VAT 0 zł.
// Prowizja platformy liczona od ceny płaconej przez klienta (brutto); dla podatnika VAT zawiera 23% VAT do odliczenia.

export type RozliczenieVat = 'czynny' | 'zwolniony' | 'marza';

export interface DaneM {
  vat: RozliczenieVat;
  /** stawka VAT sprzedaży (0–1) */
  stawka: number;
  /** koszt zakupu sztuki: netto (czynny), z VAT (zwolniony), kwota nabycia (procedura marży) */
  zakup: number;
  /** inne koszty na sztukę – wysyłka, opakowanie, opłata stała (netto u podatnika VAT) */
  inne?: number;
  /** prowizja platformy/płatności (0–1) od ceny brutto */
  prowizja?: number;
}

export interface WynikM {
  cenaBrutto: number;
  cenaNetto: number;
  vat: number;
  /** procedura marży: kwota sprzedaży − kwota nabycia (marża w rozumieniu VAT, z podatkiem) */
  marzaVat: number;
  prowizja: number;
  koszt: number;
  zysk: number;
  /** ułamek, NaN gdy cena 0 */
  marza: number;
  /** ułamek, NaN gdy koszt 0 */
  narzut: number;
}

export const PROWIZJA_VAT = 0.23;
const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
const gora = (n: number) => Math.ceil(n * 100 - 1e-7) / 100;

export const marzaNaNarzut = (m: number) => (m >= 1 ? Infinity : m / (1 - m));
export const narzutNaMarze = (n: number) => (n <= -1 ? -Infinity : n / (1 + n));

/** Wszystko z ceny brutto (dla zwolnionego i procedury marży – cena płacona przez klienta). */
export function zCeny(d: DaneM, cenaBrutto: number, zaokraglaj = true): WynikM {
  const z = zaokraglaj ? r2 : (n: number) => n;
  const P = Math.max(0, cenaBrutto), s = d.vat === 'zwolniony' ? 0 : Math.max(0, d.stawka);
  const zakup = Math.max(0, d.zakup), inne = Math.max(0, d.inne ?? 0), p = Math.max(0, d.prowizja ?? 0);
  let vat = 0, marzaVat = 0;
  if (d.vat === 'czynny') vat = z(P - P / (1 + s));
  if (d.vat === 'marza') { marzaVat = z(P - zakup); vat = marzaVat > 0 ? z((marzaVat * s) / (1 + s)) : 0; }
  const cenaNetto = z(P - vat);
  const prowizja = z(d.vat === 'zwolniony' ? p * P : (p * P) / (1 + PROWIZJA_VAT));
  const koszt = z(zakup + inne + prowizja);
  const zysk = z(cenaNetto - koszt);
  return {
    cenaBrutto: z(P), cenaNetto, vat, marzaVat, prowizja, koszt, zysk,
    marza: cenaNetto > 0 ? zysk / cenaNetto : NaN,
    narzut: koszt > 0 ? zysk / koszt : NaN,
  };
}

/** Cena brutto z ceny netto (czynny podatnik) – dla pozostałych cena jest jedna. */
export const bruttoZNetto = (d: DaneM, netto: number) => (d.vat === 'czynny' ? r2(netto * (1 + d.stawka)) : netto);

function bisekcja(f: (x: number) => number, cel: number, hi = 1e9): number {
  if (!(f(hi) >= cel)) return NaN;
  let lo = 0;
  for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (f(m) >= cel) hi = m; else lo = m; }
  return hi;
}

/** Zaokrąglenie ceny w górę do grosza: czynny – cena netto, pozostali – cena brutto. */
function cenaZaokraglona(d: DaneM, P: number): number {
  if (Number.isNaN(P)) return NaN;
  if (d.vat === 'czynny') return r2(gora(P / (1 + d.stawka)) * (1 + d.stawka));
  return gora(P);
}

/** Cena brutto, przy której marża (zysk / cena netto) wynosi co najmniej m. */
export function cenaDlaMarzy(d: DaneM, m: number): WynikM | null {
  if (!(m < 1)) return null;
  const P = cenaZaokraglona(d, bisekcja((x) => { const w = zCeny(d, x, false); return w.cenaNetto > 0 ? w.zysk / w.cenaNetto : -Infinity; }, m));
  return Number.isNaN(P) ? null : zCeny(d, P);
}

/** Cena brutto, przy której narzut (zysk / koszt) wynosi co najmniej n. */
export function cenaDlaNarzutu(d: DaneM, n: number): WynikM | null {
  const P = cenaZaokraglona(d, bisekcja((x) => { const w = zCeny(d, x, false); return w.koszt > 0 ? w.zysk / w.koszt : Infinity; }, n));
  return Number.isNaN(P) ? null : zCeny(d, P);
}

/** Najwyższy koszt zakupu, przy którym cena brutto P daje marżę co najmniej m. */
export function maksZakup(d: DaneM, P: number, m: number): number {
  const marzaPrzy = (zakup: number) => { const w = zCeny({ ...d, zakup }, P, false); return w.cenaNetto > 0 ? w.zysk / w.cenaNetto : -Infinity; };
  if (marzaPrzy(0) < m) return NaN;
  let lo = 0, hi = P;
  for (let i = 0; i < 100; i++) { const x = (lo + hi) / 2; if (marzaPrzy(x) >= m) lo = x; else hi = x; }
  return Math.floor(lo * 100 + 1e-7) / 100;
}

/** Ile sztuk trzeba sprzedać, by pokryć koszty stałe. */
export const progRentownosci = (kosztyStale: number, zyskNaSztuce: number) =>
  zyskNaSztuce > 0 ? Math.ceil(Math.max(0, kosztyStale) / zyskNaSztuce - 1e-9) : NaN;
