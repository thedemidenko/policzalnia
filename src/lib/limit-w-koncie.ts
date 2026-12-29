// Kredyt odnawialny (limit w koncie): plan samodzielnej spłaty i koszt pozostawienia długu bez zmian.
// Odsetki: od wykorzystanej kwoty, za każdy dzień (umowy PKO/Inteligo i mBanku), tu w uproszczeniu stopa roczna / 12.
// Prowizja za odnowienie: raz na 12 miesięcy, od całego przyznanego limitu, a nie od długu. Zakładamy, że do odnowienia zostało 12 miesięcy.
import { splata, wplataNa } from './karta-kredytowa';

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

/** Odsetki za podaną liczbę dni od wykorzystanej kwoty. */
export const odsetkiDzienne = (kwota: number, oproc: number, dni: number, rok = 365) => r2(kwota * oproc / 100 / rok * dni);

/** Ile razy bank odnowi umowę 12-miesięczną, zanim minie n miesięcy. */
export const odnowienia = (n: number) => Math.max(0, Math.ceil(n / 12) - 1);

export interface DaneLimitu {
  /** dług zaraz po wypłacie, czyli ta część, która nie znika sama */
  dlug: number;
  limit: number;
  /** oprocentowanie roczne w % */
  oproc: number;
  /** prowizja za odnowienie w % limitu */
  prowizja: number;
  miesiace: number;
}

export function planLimitu(d: DaneLimitu) {
  const limit = Math.max(d.limit, d.dlug);
  const wplata = wplataNa(d.dlug, d.oproc, d.miesiace);
  const odsetki = splata({ saldo: d.dlug, oproc: d.oproc, stala: wplata }).odsetki;
  const prowizje = r2(odnowienia(d.miesiace) * limit * d.prowizja / 100);
  const odsetkiBezZmian = r2(d.dlug * d.oproc / 100 / 12 * d.miesiace);
  return { wplata, odsetki, prowizje, koszt: r2(odsetki + prowizje), kosztBezZmian: r2(odsetkiBezZmian + prowizje), rocznie: r2(d.dlug * d.oproc / 100 + limit * d.prowizja / 100) };
}
