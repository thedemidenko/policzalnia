// Praca w niedzielę: art. 151¹¹ KP – dzień wolny w 6 dni przed lub po, potem do końca okresu rozliczeniowego, inaczej dodatek
// 100% za każdą godzinę. Uchwała SN II PZP 11/05: jeden dodatek; ministerstwo (28.05.2021) i PIP: drugi przy nadgodzinach.
import { dodajDni, dzienTygodnia } from './kalendarz';
import { niedzieleHandlowe } from './dni-wolne';
import { rokPracy } from './dni-robocze';
import { r2 } from './format';

export function zaNiedziele(pensja: number, data: string, godziny: number) {
  const wymiar = rokPracy(+data.slice(0, 4)).miesiace[+data.slice(5, 7) - 1].godziny, stawka = r2(pensja / wymiar), g = r2(stawka * godziny);
  return { wymiar, stawka, godziny: g, dodatek: g, jeden: r2(2 * g), dwa: r2(3 * g) };
}

export const czyNiedziela = (iso: string) => dzienTygodnia(iso) === 0;
export const terminWolnego = (niedziela: string) => ({ od: dodajDni(niedziela, -6), do: dodajDni(niedziela, 6) });
export const czyHandlowa = (iso: string) => niedzieleHandlowe(+iso.slice(0, 4)).includes(iso);
