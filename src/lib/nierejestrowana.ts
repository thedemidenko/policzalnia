// Działalność nierejestrowana – art. 5 Prawa przedsiębiorców (tekst jednolity Dz.U. 2026 poz. 1484):
// przychód należny w żadnym kwartale nie przekracza 225% płacy minimalnej, brak firmy w ostatnich 60 miesiącach.
// Po przekroczeniu – działalność gospodarcza od dnia przekroczenia, wniosek do CEIDG w 7 dni (ust. 3–4).
// PIT: przychody z innych źródeł (art. 20 ust. 1ba ustawy o PIT), skala w PIT-36, bez zaliczek w ciągu roku.
import stawki from '../data/stawki.json';
import { pit, podatekSkala } from './ikze';

/** Limit kwartalny przychodu: 225% płacy minimalnej z danego roku (do groszy). */
export function limitKwartalny(rok: number): number {
  const lata = stawki.lata as unknown as Record<string, { placa_minimalna: { wartosc: number } }>;
  return Math.round(lata[rok].placa_minimalna.wartosc * 2.25 * 100) / 100;
}

export interface WynikKwartalu {
  limit: number;
  suma: number;
  /** indeks miesiąca kwartału (0–2), w którym przekroczono limit, albo -1 */
  przekroczenie: number;
  zapas: number;
}

/** Sprawdza przychody z kolejnych miesięcy kwartału z limitem. */
export function sprawdzKwartal(rok: number, przychody: number[]): WynikKwartalu {
  const limit = limitKwartalny(rok);
  let suma = 0, przekroczenie = -1;
  przychody.forEach((p, m) => { suma += Math.max(0, p); if (przekroczenie < 0 && suma > limit) przekroczenie = m; });
  return { limit, suma: Math.round(suma * 100) / 100, przekroczenie, zapas: Math.round((limit - suma) * 100) / 100 };
}

export type InneDochody = 'brak' | 'prog12' | 'prog32';

/** Podatek roczny od dochodu z działalności nierejestrowanej (skala; przy innych dochodach – stawka krańcowa). */
export function podatekNierejestrowana(rok: number, dochod: number, inne: InneDochody): number {
  const d = Math.max(0, Math.round(dochod));
  if (inne === 'prog12') return Math.round(d * 0.12);
  if (inne === 'prog32') return Math.round(d * 0.32);
  return Math.round(podatekSkala(d, pit(rok)));
}
