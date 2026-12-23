// Zasiłek pielęgnacyjny – ustawa o świadczeniach rodzinnych (Dz.U. 2026 poz. 1240): art. 16 (komu, wyłączenia), art. 3 pkt 7
// (instytucja = m.in. DPS, jeśli NIEODPŁATNIE zapewnia pełne utrzymanie; ZOL nie jest wymieniony), art. 24 ust. 2 i 2a (od kiedy).
// Kwota: 215,84 zł od 1.11.2019 (Dz.U. 2018 poz. 1497), utrzymana od 1.11.2024 (Dz.U. 2024 poz. 1238).
// Weryfikacja 2027 (art. 18–19): propozycja do 15.05, uzgodnienia do 15.06, kwoty do 15.08.
export const ZASILEK = 215.84;
export const ZASILEK_ROCZNIE = Math.round(ZASILEK * 12 * 100) / 100;

export type Sytuacja = 'dziecko' | 'znaczny' | 'umiarkowany21' | 'umiarkowany' | 'lekki' | '75';
export type Miejsce = 'dom' | 'zol' | 'dps-platny' | 'dps-darmowy';
export type Powod = 'orzeczenie' | 'dodatek' | 'placowka' | null;

/** Dlaczego zasiłek nie przysługuje; null = przysługuje */
export function przeszkoda(s: Sytuacja, dodatek: boolean, miejsce: Miejsce): Powod {
  if (s === 'umiarkowany' || s === 'lekki') return 'orzeczenie';
  if (dodatek) return 'dodatek';
  if (miejsce === 'dps-darmowy') return 'placowka';
  return null;
}

/** Ostatni dzień 3-miesięcznego terminu od wydania orzeczenia (gdy brak takiego dnia – ostatni dzień miesiąca) */
export function termin3Miesiace(orzeczenie: string): string {
  const [r, m, d] = orzeczenie.split('-').map(Number);
  const ostatni = new Date(Date.UTC(r, m + 3, 0)).getUTCDate();
  return new Date(Date.UTC(r, m + 2, Math.min(d, ostatni))).toISOString().slice(0, 10);
}

/** Od którego miesiąca przysługuje zasiłek i ile wyniesie wyrównanie za miesiące przed wnioskiem w gminie */
export function odKiedy(wniosekOrzeczenie: string, orzeczenie: string, wniosekGmina: string) {
  const termin = termin3Miesiace(orzeczenie);
  const wTerminie = wniosekGmina <= termin;
  const indeks = (d: string) => +d.slice(0, 4) * 12 + +d.slice(5, 7) - 1;
  const wstecz = Math.max(0, indeks(wniosekGmina) - indeks(wniosekOrzeczenie));
  const od = (wTerminie ? wniosekOrzeczenie : wniosekGmina).slice(0, 7);
  const kwota = Math.round(wstecz * ZASILEK * 100) / 100;
  return { termin, wTerminie, od, miesiace: wTerminie ? wstecz : 0, wyrownanie: wTerminie ? kwota : 0, utracone: wTerminie ? 0 : kwota };
}
