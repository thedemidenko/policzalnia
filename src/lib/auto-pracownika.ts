// Auto prywatne z kilometrówką czy samochód służbowy – bilans pracownika.
// Kilometrówka: rozporządzenie MI z 25.03.2002 (Dz.U. 2002 nr 27 poz. 271, stawki Dz.U. 2023 poz. 5) – patrz kilometrowka.ts.
// Samochód służbowy do celów prywatnych: ustawa o PIT art. 12 ust. 2a–2c (Dz.U. 2026 poz. 592) – 250 zł miesięcznie
//   (moc silnika do 60 kW, elektryczny, wodorowy), 400 zł (pozostałe); część miesiąca – 1/30 za dzień; dopłata pracownika
//   zmniejsza przychód. ZUS wlicza tę wartość do podstawy składek (stanowisko ZUS; składki pracownika 13,71%, zdrowotna 9%).
import { przebieg, ryczalt, type Pojazd } from './kilometrowka';

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export const SPOLECZNE_PRACOWNIKA = 0.1371;
export const ZDROWOTNA = 0.09;

/** Miesięczny koszt pracownika (składki + PIT) od ryczałtu za prywatne jazdy autem służbowym. */
export function kosztAutaSluzbowego(x: { male: boolean; dni?: number; doplata?: number; stawkaPit?: number }) {
  const pelna = x.male ? 250 : 400;
  const dni = x.dni === undefined ? 30 : Math.min(30, Math.max(0, Math.round(x.dni)));
  const wartosc = dni >= 30 ? pelna : r2((pelna / 30) * dni);
  const przychod = Math.max(0, r2(wartosc - Math.max(0, x.doplata ?? 0)));
  const spoleczne = r2(przychod * SPOLECZNE_PRACOWNIKA);
  const zdrowotna = r2((przychod - spoleczne) * ZDROWOTNA);
  const pit = r2((przychod - spoleczne) * (x.stawkaPit ?? 0.12));
  return { wartosc, przychod, spoleczne, zdrowotna, pit, razem: r2(spoleczne + zdrowotna + pit) };
}

export interface DaneAuta {
  /** km służbowe w miesiącu */
  km: number;
  sposob: 'ryczalt' | 'przebieg';
  /** limit km przy ryczałcie (300/500/700) */
  limitKm?: number;
  dniNieobecnosci?: number;
  pojazd: Pojazd;
  /** stawka pracodawcy za 1 km; domyślnie maksymalna */
  stawka?: number;
  /** spalanie l/100 km */
  spalanie: number;
  /** cena paliwa zł/l */
  cenaPaliwa: number;
  /** pozostałe koszty jazdy zł/km – serwis, opony, utrata wartości */
  zuzycie: number;
}

/** Bilans prywatnego auta używanego służbowo: zwrot od pracodawcy minus realny koszt przejechanych km. */
export function bilansKilometrowki(d: DaneAuta) {
  const km = Math.max(0, d.km);
  const zwrot = d.sposob === 'ryczalt'
    ? ryczalt({ pojazd: d.pojazd, limitKm: d.limitKm ?? 300, dniNieobecnosci: d.dniNieobecnosci, stawka: d.stawka })
    : przebieg({ pojazd: d.pojazd, km, stawka: d.stawka });
  const kosztKm = r2((d.spalanie / 100) * d.cenaPaliwa + d.zuzycie);
  const koszt = r2(km * kosztKm);
  // nadwyżka ponad stawki z rozporządzenia jest opodatkowana – liczymy netto przy 12% PIT i składkach
  const nadwyzkaNetto = r2(zwrot.opodatkowana * (1 - SPOLECZNE_PRACOWNIKA) * (1 - ZDROWOTNA - 0.12));
  const naRekeZwrot = r2(zwrot.zwolniona + nadwyzkaNetto);
  return {
    zwrot: zwrot.kwota, zwolniona: zwrot.zwolniona, naRekeZwrot,
    kosztKm, koszt, bilans: r2(naRekeZwrot - koszt),
  };
}
