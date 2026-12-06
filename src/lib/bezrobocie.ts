// Utrata pracy – rejestracja w PUP, zasiłek i ubezpieczenie zdrowotne.
// Ustawa o rynku pracy i służbach zatrudnienia (t.j. Dz.U. 2026 poz. 1575): art. 218 (zasiłek od dnia rejestracji, 365 dni
// pracy w 18 miesiącach), art. 219 (brak prawa: własne wypowiedzenie – poza przeprowadzką i art. 55 KP; dyscyplinarka),
// art. 220 ust. 1 pkt 5 i ust. 2 pkt 3 (porozumienie stron – zasiłek po 90 dniach, wyjątki), art. 225 (180/365 dni, skrócenie),
// art. 226 (ponowna rejestracja w 14 dni – reszta zasiłku), art. 233 (dodatek aktywizacyjny 50% przez połowę okresu).
// Ustawa o świadczeniach opieki zdrowotnej art. 67 ust. 2: ubezpieczenie wygasa 30 dni po ustaniu obowiązku.
import { dodajDni } from './kalendarz';
import { obliczZasilek } from './zasilek-bezrobotny';

export type Sposob = 'pracodawca' | 'terminowa' | 'porozumienieZakład' | 'porozumienie' | 'wlasne' | 'wlasnePrzeprowadzka' | 'art55' | 'dyscyplinarka';

export interface DaneBezrobocia {
  /** ostatni dzień pracy */
  koniec: string;
  sposob: Sposob;
  /** co najmniej 365 dni pracy z minimalną pensją w ostatnich 18 miesiącach */
  okres365: boolean;
  staz20: boolean;
  /** 365 dni zasiłku: niepełnosprawność, KDR, 50+ z 20 latami, samotny rodzic… */
  dluzszy: boolean;
  /** dzień rejestracji w PUP (domyślnie dzień po ostatnim dniu pracy) */
  rejestracja?: string;
  pit2?: boolean;
}

export function planBezrobocia(d: DaneBezrobocia) {
  const rejestracja = d.rejestracja ?? dodajDni(d.koniec, 1);
  const zdrowotneDo = dodajDni(d.koniec, 30);
  const bezPrawa = d.sposob === 'wlasne' || d.sposob === 'dyscyplinarka';
  const karencja = d.sposob === 'porozumienie' ? 90 : 0;
  const prawo = d.okres365 && !bezPrawa;
  let powod: string;
  if (!d.okres365) powod = 'brak 365 dni pracy w ostatnich 18 miesiącach';
  else if (d.sposob === 'wlasne') powod = 'własne wypowiedzenie (art. 219 ust. 1 pkt 1)';
  else if (d.sposob === 'dyscyplinarka') powod = 'rozwiązanie bez wypowiedzenia z winy pracownika (art. 219 ust. 1 pkt 2)';
  else if (karencja) powod = 'porozumienie stron – zasiłek po 90 dniach (art. 220 ust. 1 pkt 5)';
  else powod = 'zasiłek od dnia rejestracji (art. 218)';
  const z = obliczZasilek({ data: rejestracja, staz20: d.staz20, dni: d.dluzszy ? 365 : 180, pit2: d.pit2 ?? true, porozumienie: karencja > 0 });
  return {
    prawo, powod, rejestracja, zdrowotneDo,
    zarejestrujDo: zdrowotneDo,
    zasilekOd: prawo ? dodajDni(rejestracja, karencja) : null,
    dniPlatne: prawo ? z.dniPlatne : 0,
    netto90: prawo ? z.pierwsze.netto : 0,
    nettoPozniej: prawo ? z.kolejne.netto : 0,
    sumaNetto: prawo ? z.suma.netto : 0,
  };
}
