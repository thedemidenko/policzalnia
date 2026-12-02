// Akcyza na samochód osobowy – ustawa o podatku akcyzowym (tekst jednolity Dz.U. 2026 poz. 412):
// art. 100 (import, nabycie wewnątrzwspólnotowe, pierwsza sprzedaż auta niezarejestrowanego w Polsce),
// art. 101 ust. 2 (obowiązek: przemieszczenie auta do Polski), art. 104 (podstawa: kwota zapłacona przy nabyciu
// wewnątrzwspólnotowym, wartość celna + cło przy imporcie; ust. 8–10 – zaniżona wartość, biegły przy różnicy ≥ 33%;
// ust. 12–13 – kurs średni NBP z dnia obowiązku, a gdy go nie ma – ostatni wcześniejszy),
// art. 105 (stawki: 3,1%; 18,6% > 2000 cm³; 1,55% hybryda bez wtyczki ≤ 2000 cm³; 9,3% hybryda 2000–3500 cm³),
// art. 106 ust. 2–3 (AKC-U w 14 dni, zapłata w 30 dni, nie później niż rejestracja), art. 109a (elektryk, wodór – zwolnienie),
// art. 110 (przesiedlenie), art. 163a (hybryda plug-in ≤ 2000 cm³ – zwolnienie do 31.12.2029).
// Podstawa i podatek w pełnych złotych – art. 63 § 1 Ordynacji.
import { dodajDni, terminRoboczy } from './kalendarz';

export type Naped = 'spalinowy' | 'hev' | 'phev' | 'ev';
export const KONIEC_ZWOLNIENIA_PHEV = '2029-12-31';

const pelne = (n: number) => Math.floor(Math.max(0, n) + 0.5);

export function stawkaAkcyzy(naped: Naped, pojemnosc: number, data = '2027-01-01'): { stawka: number; zwolnienie: string | null } {
  if (naped === 'ev') return { stawka: 0, zwolnienie: 'Samochód elektryczny lub na wodór jest zwolniony z akcyzy (art. 109a).' };
  if (naped === 'phev' && pojemnosc <= 2000 && data <= KONIEC_ZWOLNIENIA_PHEV)
    return { stawka: 0, zwolnienie: 'Hybryda plug-in z silnikiem do 2000 cm³ jest zwolniona z akcyzy do 31 grudnia 2029 r. (art. 163a).' };
  if (naped === 'hev' && pojemnosc <= 2000) return { stawka: 0.0155, zwolnienie: null };
  if ((naped === 'hev' || naped === 'phev') && pojemnosc > 2000 && pojemnosc <= 3500) return { stawka: 0.093, zwolnienie: null };
  return { stawka: pojemnosc > 2000 ? 0.186 : 0.031, zwolnienie: null };
}

export interface DaneAkcyzy {
  /** kwota zapłacona za auto w walucie */
  cena: number;
  /** kurs średni NBP (1 dla PLN) */
  kurs?: number;
  naped: Naped;
  pojemnosc: number;
  /** dzień przywozu auta do Polski (powstanie obowiązku) */
  data?: string;
}

export function obliczAkcyze(x: DaneAkcyzy) {
  const podstawa = pelne(x.cena * (x.kurs ?? 1));
  const { stawka, zwolnienie } = stawkaAkcyzy(x.naped, x.pojemnosc, x.data);
  const akcyza = pelne(podstawa * stawka);
  const deklaracja = x.data ? terminRoboczy(dodajDni(x.data, 14)) : null;
  const zaplata = x.data ? terminRoboczy(dodajDni(x.data, 30)) : null;
  return { podstawa, stawka, akcyza, zwolnienie, deklaracja, zaplata };
}
