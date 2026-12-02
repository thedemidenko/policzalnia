// Renta z tytułu niezdolności do pracy – ustawa o emeryturach i rentach z FUS (tekst jednolity Dz.U. 2026 poz. 1533):
// art. 57–58 (warunki: niezdolność, staż 1–5 lat zależnie od wieku, przy > 30 latach 5 lat w ostatnim dziesięcioleciu),
// art. 62 (całkowita: 24% kwoty bazowej + 1,3% podstawy za rok składkowy + 0,7% za nieskładkowy + 0,7% za lata brakujące
// do 25, ale tylko od wniosku do 60. roku życia; częściowa – 75%), art. 5 ust. 2 (nieskładkowe najwyżej 1/3 składkowych),
// art. 15 (podstawa = wskaźnik wysokości podstawy × kwota bazowa, wskaźnik najwyżej 250%), art. 19 i komunikat Prezesa GUS
// (M.P. 2026 poz. 191): kwota bazowa od 1.03.2026 – 7770,04 zł. Najniższa renta – emerytura.json (1978,49 / 1483,87).
import dane from '../data/emerytura.json';
import { nettoEmerytury } from './emerytura';

export const KWOTA_BAZOWA = 7770.04;
export const NAJNIZSZA_CALKOWITA = dane.minimalna.kwota;
export const NAJNIZSZA_CZESCIOWA = 1483.87;
const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export const wymaganyStaz = (wiek: number) => (wiek <= 20 ? 1 : wiek <= 22 ? 2 : wiek <= 25 ? 3 : wiek <= 30 ? 4 : 5);

export interface DaneRenty {
  /** wskaźnik wysokości podstawy w % (Twoje zarobki do przeciętnej krajowej), najwyżej 250 */
  wskaznik: number;
  /** lata składkowe i nieskładkowe (mogą być ułamkowe – pełne miesiące) */
  skladkowe: number;
  nieskladkowe?: number;
  /** wiek w dniu wniosku */
  wiek: number;
  czesciowa?: boolean;
  kwotaBazowa?: number;
}

export function obliczRente(x: DaneRenty) {
  const kb = x.kwotaBazowa ?? KWOTA_BAZOWA;
  const wsk = Math.min(250, Math.max(0, x.wskaznik)) / 100;
  const podstawa = r2(kb * wsk);
  const s = Math.max(0, Math.floor(x.skladkowe * 12) / 12);
  const n = Math.min(Math.max(0, Math.floor((x.nieskladkowe ?? 0) * 12) / 12), s / 3);
  const hip = Math.max(0, Math.min(25 - (s + n), 60 - x.wiek));
  const czesci = {
    bazowa: r2(kb * 0.24),
    skladkowe: r2(podstawa * 0.013 * s),
    nieskladkowe: r2(podstawa * 0.007 * n),
    hipotetyczne: r2(podstawa * 0.007 * hip),
  };
  const calkowita = r2(czesci.bazowa + czesci.skladkowe + czesci.nieskladkowe + czesci.hipotetyczne);
  const wyliczona = x.czesciowa ? r2(calkowita * 0.75) : calkowita;
  const najnizsza = x.czesciowa ? NAJNIZSZA_CZESCIOWA : NAJNIZSZA_CALKOWITA;
  const brutto = Math.max(wyliczona, najnizsza);
  return { podstawa, lataHipotetyczne: r2(hip), nieskladkoweUwzglednione: r2(n), czesci, wyliczona, najnizsza, brutto, podwyzszona: wyliczona < najnizsza, netto: nettoEmerytury(brutto), wymaganyStaz: wymaganyStaz(x.wiek), stazOk: s + n >= wymaganyStaz(x.wiek) };
}
