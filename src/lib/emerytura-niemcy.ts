// Emerytura z Niemiec (Deutsche Rentenversicherung) dla osoby mieszkającej w Polsce – szacunek na wartościach 2027 r.
// SGB VI: §50 (staż 5 lat), §77 (0,3% za miesiąc wcześniej), §235/236 (wiek), §69 (punkty). Rentenwert 42,52 € od 1.07.2026,
// Durchschnittsentgelt 2027 (vorläufig) 53 452 €, granica składek 106 200 € (BR-Drs. 576/26, zgoda 20.11.2026).
// Taryfa podatkowa 2026 obowiązuje też w 2027 r., dopóki nie wejdzie EStReformG 2027. Podatek: §1 ust. 3, §22, §32a, §32b, §50 EStG.
// Składka zdrowotna: art. 75 ust. 1a i art. 79 ustawy o świadczeniach opieki zdrowotnej (9%, tylko przy polskiej emeryturze).
import { GRUNDFREIBETRAG_2026, LIMIT_PL_SAMOTNIE, SONDERAUSGABEN_PAUSCH, estTarif2026, estZProgresja } from './podatek-niemcy';

export const RENTENWERT = 42.52;
export const SREDNIA = 53452;
export const GRANICA_SKLADEK = 106200;
/** część opodatkowana przy emeryturze rozpoczętej w 2027 r. (§22 EStG) */
export const CZESC_OPODATKOWANA = 0.845;
const RYCZALT_KOSZTOW = 102;
const gr = (n: number) => Math.round(n * 100) / 100;

/** wiek emerytalny w miesiącach według rocznika (§235 SGB VI; roczniki od 1964 – 67 lat) */
export function wiekEmerytalny(rok: number): number {
  if (rok < 1947) return 65 * 12;
  if (rok <= 1958) return 65 * 12 + (rok - 1946);
  if (rok <= 1963) return 66 * 12 + (rok - 1958) * 2;
  return 67 * 12;
}
export const wiekTekst = (m: number) => `${Math.floor(m / 12)} lat${m % 12 ? ` i ${m % 12} mies.` : ''}`;

export const punktyZaRok = (bruttoMies: number) => Math.min(Math.max(0, bruttoMies) * 12, GRANICA_SKLADEK) / SREDNIA;

export interface Wejscie {
  rokUrodzenia: number;
  lataNiemcy: number;
  /** lata ubezpieczenia w Polsce i innych państwach UE */
  lataPolska: number;
  /** średnia pensja brutto miesięcznie w Niemczech w dzisiejszych euro */
  brutto: number;
  /** przejście w wieku 63 lat zamiast w pełnym wieku */
  od63: boolean;
  /** emerytura z ZUS/KRUS brutto miesięcznie w zł */
  polskaZl: number;
  kurs: number;
}

export interface Wynik {
  status: 'ok' | 'ponizej-roku' | 'brak-stazu';
  /** czy można przejść w wieku 63 lat (35 lat stażu łącznie) */
  mozna63: boolean;
  wiek: number;
  potracenie: number;
  punkty: number;
  brutto: number;
  zdrowotna: number;
  podatekOgraniczony: number;
  /** null – warunki wniosku o pełną kwotę wolną niespełnione */
  podatekNaWniosek: number | null;
  naReke: number;
}

export function emeryturaNiemcy(w: Wejscie): Wynik {
  const staz = w.lataNiemcy + w.lataPolska;
  const status = w.lataNiemcy < 1 ? 'ponizej-roku' : staz < 5 ? 'brak-stazu' : 'ok';
  const pelny = wiekEmerytalny(w.rokUrodzenia);
  const mozna63 = staz >= 35;
  const wczesniej = w.od63 && mozna63 ? Math.max(0, pelny - 63 * 12) : 0;
  const potracenie = wczesniej * 0.003;
  const punkty = punktyZaRok(w.brutto) * Math.max(0, w.lataNiemcy);
  const brutto = status === 'ok' ? gr(punkty * RENTENWERT * (1 - potracenie)) : 0;
  const zdrowotna = w.polskaZl > 0 ? gr(brutto * 0.09) : 0;

  const rocznie = brutto * 12;
  const zve = Math.max(0, rocznie * CZESC_OPODATKOWANA - RYCZALT_KOSZTOW);
  const podatekOgraniczony = zve > 0 ? estTarif2026(zve + GRUNDFREIBETRAG_2026) : 0;
  const polskaRok = (w.polskaZl * 12) / w.kurs;
  const spelnia = polskaRok <= LIMIT_PL_SAMOTNIE || rocznie / (rocznie + polskaRok) >= 0.9;
  const podatekNaWniosek = spelnia ? estZProgresja(Math.max(0, zve - SONDERAUSGABEN_PAUSCH), polskaRok, false) : null;
  const podatek = Math.min(podatekOgraniczony, podatekNaWniosek ?? Infinity);
  return {
    status, mozna63, wiek: pelny - wczesniej, potracenie, punkty: gr(punkty), brutto, zdrowotna,
    podatekOgraniczony, podatekNaWniosek, naReke: gr(brutto - zdrowotna - podatek / 12),
  };
}
