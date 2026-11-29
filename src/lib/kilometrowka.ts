// Kilometrówka – zwrot kosztów używania prywatnego pojazdu do celów służbowych:
// rozporządzenie MI z 25.03.2002 (Dz.U. 2002 nr 27 poz. 271 ze zm.; stawki od 17.01.2023 – Dz.U. 2023 poz. 5):
// § 2 – stawki maksymalne za 1 km, § 3 – miesięczny limit km na jazdy lokalne (300/500/700 km wg liczby mieszkańców gminy,
// do 100 tys., do 500 tys., ponad 500 tys.), § 4 – ryczałt = stawka × limit, pomniejszany o 1/22 za każdy roboczy dzień
// nieobecności (choroba, urlop, podróż ≥ 8 h, brak pojazdu). Zwrot do tych kwot jest zwolniony z PIT (art. 21 ust. 1 pkt 23b)
// i nie jest podstawą składek (§ 2 ust. 1 pkt 13 rozporządzenia z 18.12.1998). Rozliczenie według przebiegu – wymaga ewidencji.
import delegacje from '../data/delegacje.json';

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
export type Pojazd = 'do900' | 'pow900' | 'motocykl' | 'motorower';
const ost = delegacje.kilometrowka[delegacje.kilometrowka.length - 1];
export const STAWKI: Record<Pojazd, number> = { do900: ost.do900, pow900: ost.pow900, motocykl: ost.motocykl, motorower: ost.motorower };
export const NAZWY: Record<Pojazd, string> = { do900: 'samochód do 900 cm³', pow900: 'samochód powyżej 900 cm³', motocykl: 'motocykl', motorower: 'motorower' };
export const LIMITY = [
  { km: 300, opis: 'gmina do 100 tys. mieszkańców' },
  { km: 500, opis: 'od 100 tys. do 500 tys. mieszkańców' },
  { km: 700, opis: 'ponad 500 tys. mieszkańców' },
];

export interface WynikKilometrowki {
  kwota: number;
  /** część zwolniona z PIT i ZUS */
  zwolniona: number;
  /** nadwyżka ponad stawki z rozporządzenia – opodatkowana i oskładkowana */
  opodatkowana: number;
  stawkaMax: number;
}

/** Miesięczny ryczałt na jazdy lokalne (§ 4 rozporządzenia). */
export function ryczalt(x: { pojazd: Pojazd; limitKm: number; dniNieobecnosci?: number; stawka?: number }): WynikKilometrowki {
  const max = STAWKI[x.pojazd];
  const stawka = x.stawka && x.stawka > 0 ? x.stawka : max;
  const czesc = Math.max(0, 22 - Math.max(0, Math.round(x.dniNieobecnosci ?? 0))) / 22;
  const kwota = r2(stawka * x.limitKm * czesc);
  const zwolniona = r2(Math.min(stawka, max) * Math.min(x.limitKm, 700) * czesc);
  return { kwota, zwolniona: Math.min(kwota, zwolniona), opodatkowana: r2(Math.max(0, kwota - zwolniona)), stawkaMax: max };
}

/** Zwrot według przejechanych kilometrów (ewidencja przebiegu, podróż służbowa). */
export function przebieg(x: { pojazd: Pojazd; km: number; stawka?: number }): WynikKilometrowki {
  const max = STAWKI[x.pojazd];
  const stawka = x.stawka && x.stawka > 0 ? x.stawka : max;
  const km = Math.max(0, x.km);
  const kwota = r2(km * stawka), zwolniona = r2(km * Math.min(stawka, max));
  return { kwota, zwolniona, opodatkowana: r2(kwota - zwolniona), stawkaMax: max };
}
