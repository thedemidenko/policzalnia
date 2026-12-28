// Świadczenie dobry start (300 plus) – rozporządzenie RM z 15.06.2021 (Dz.U. 2021 poz. 1092, zm. Dz.U. 2026 poz. 866):
// § 3 pkt 5 – szkoły (bez zerówki i studiów, § 6 pkt 2); § 4 ust. 2–3 – do 20 lat (24 z orzeczeniem), liczone rocznikowo;
// § 5 – 300 zł, a przy opiece naprzemiennej z orzeczenia sądu po 150 zł; § 26 – wnioski od 1 lipca do 30 listopada,
// późniejsze bez rozpatrzenia; § 27 – wniosek z lipca i sierpnia: wypłata do 30 września, późniejszy: 2 miesiące.
export const DOBRY_START = 300;
export type Placowka = 'szkola' | 'policealna' | 'zerowka' | 'studia';

/** Najstarszy rocznik, który dostanie 300 zł w danym roku kalendarzowym. */
export const najstarszyRocznik = (rok: number, orzeczenie = false) => rok - (orzeczenie ? 24 : 20);

/** Ostatni dzień na wypłatę przy wniosku złożonym danego dnia; null poza terminem naboru. */
export function wyplataDo(wniosek: string): string | null {
  const [r, m, d] = wniosek.split('-').map(Number);
  if (m < 7 || m > 11) return null;
  if (m <= 8) return `${r}-09-30`;
  const rok = m + 2 > 12 ? r + 1 : r, mies = ((m + 1) % 12) + 1;
  const dzien = Math.min(d, new Date(Date.UTC(rok, mies, 0)).getUTCDate());
  return `${rok}-${String(mies).padStart(2, '0')}-${String(dzien).padStart(2, '0')}`;
}

export interface WynikDS { nalezy: boolean; kwota: number; powod: 'ok' | 'placowka' | 'wiek' | 'za-wczesnie' | 'po-terminie'; wyplata: string | null; rocznik: number }

export function dobryStart(d: { rokUrodzenia: number; placowka: Placowka; orzeczenie?: boolean; naprzemienna?: boolean; wniosek: string }): WynikDS {
  const rok = +d.wniosek.slice(0, 4), md = d.wniosek.slice(5);
  const rocznik = najstarszyRocznik(rok, d.orzeczenie);
  const wynik = (powod: WynikDS['powod']): WynikDS => ({ nalezy: powod === 'ok', powod, rocznik, kwota: powod === 'ok' ? (d.naprzemienna ? DOBRY_START / 2 : DOBRY_START) : 0, wyplata: powod === 'ok' ? wyplataDo(d.wniosek) : null });
  if (d.placowka === 'zerowka' || d.placowka === 'studia') return wynik('placowka');
  if (d.rokUrodzenia < rocznik) return wynik('wiek');
  if (md < '07-01') return wynik('za-wczesnie');
  if (md > '11-30') return wynik('po-terminie');
  return wynik('ok');
}
