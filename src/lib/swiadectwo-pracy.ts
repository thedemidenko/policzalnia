// Świadectwo pracy (Kodeks pracy, t.j. Dz.U. 2026 poz. 1245): art. 97 § 1 – wydanie w dniu ustania stosunku pracy, a przy
//   obiektywnej przeszkodzie wysyłka w ciągu 7 dni; § 2¹ – 14 dni na wniosek o sprostowanie i 14 dni na sąd po odmowie;
//   rozporządzenie Dz.U. 2024 poz. 1016 § 7 – 7 dni na odpowiedź; art. 99 – odszkodowanie najwyżej za 6 tygodni bez pracy,
//   liczone jak ekwiwalent za urlop (rozporządzenie Dz.U. 2017 poz. 927, § 2 ust. 1 pkt 9).
import { wspolczynnik } from './ekwiwalent';
import { dodajDni, terminRoboczy } from './kalendarz';
import { r2 } from './format';

export const DNI_WYSYLKI = 7, DNI_SPROSTOWANIA = 14, DNI_ODPOWIEDZI = 7, DNI_SADU = 14, MAKS_TYGODNI = 6;
/** Termin w dniach od zdarzenia; koniec w sobotę lub święto przechodzi na dzień roboczy (art. 115 KC w zw. z art. 300 KP). */
const po = (iso: string, dni: number) => terminRoboczy(dodajDni(iso, dni));

export const terminWysylki = (ostatniDzien: string) => po(ostatniDzien, DNI_WYSYLKI);
export const terminSprostowania = (otrzymanie: string) => po(otrzymanie, DNI_SPROSTOWANIA);
export const terminOdpowiedzi = (wniosek: string) => po(wniosek, DNI_ODPOWIEDZI);
export const terminSadu = (odmowa: string) => po(odmowa, DNI_SADU);

/** Najwyższe odszkodowanie za tygodnie bez pracy z powodu braku lub błędu świadectwa (brutto, pensja stała). */
export function odszkodowanie(pensja: number, tygodnie: number, rok: number, etat = 1) {
  const uznane = Math.min(MAKS_TYGODNI, Math.max(0, tygodnie));
  const zaDzien = r2(Math.max(0, pensja) / wspolczynnik(rok, etat));
  return { uznane, zaDzien, kwota: r2(zaDzien * uznane * 5) };
}
