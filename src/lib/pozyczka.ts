// Pożyczka prywatna: PCC (src/lib/pcc.ts), odsetki umowne z limitem z art. 359 § 2¹ KC, podatek pożyczkodawcy 19% (art. 30a ustawy o PIT).
import { obliczPcc, type Relacja } from './pcc';
import { stopaRef } from './odsetki';
import { r2 } from './format';

/** Odsetki ustawowe kapitałowe: stopa referencyjna NBP + 3,5 p.p.; maksymalne: dwa razy tyle. */
export const odsetkiUstawowe = (data: string) => r2(stopaRef(data) + 3.5);
export const odsetkiMaksymalne = (data: string) => r2(2 * odsetkiUstawowe(data));

export interface DanePozyczki { kwota: number; miesiace: number; oprocentowanie: number; splata: 'raz' | 'raty'; relacja: Relacja; wczesniej?: number; zgloszenie?: boolean; data: string }

export function obliczPozyczke(x: DanePozyczki) {
  const n = Math.max(1, Math.floor(x.miesiace));
  const max = odsetkiMaksymalne(x.data);
  const stopa = Math.min(Math.max(0, x.oprocentowanie), max);
  const i = stopa / 1200;
  let rata = 0, odsetki = 0;
  if (x.splata === 'raty') {
    rata = i ? r2((x.kwota * i) / (1 - Math.pow(1 + i, -n))) : r2(x.kwota / n);
    odsetki = i ? r2(rata * n - x.kwota) : 0;
  } else odsetki = r2(x.kwota * i * n);
  const pcc = obliczPcc({ czynnosc: 'pozyczka', wartosc: x.kwota, relacja: x.relacja, wczesniej: x.wczesniej, zgloszenie: x.zgloszenie, data: x.data });
  // odsetki od pożyczki prywatnej: 19% bez kosztów; podstawa i podatek w pełnych złotych
  const pit = Math.round(Math.round(odsetki) * 0.19);
  return { odsetki, rata, razem: r2(x.kwota + odsetki), stopa, ograniczona: x.oprocentowanie > max, pcc: pcc.podatek, zwolnienie: pcc.zwolnienie, pit };
}

/** Czy trzeba złożyć PCC-3: zwolnienie do limitu i do 1000 zł działa bez zgłoszenia. */
export function pozyczkaPcc3(x: Pick<DanePozyczki, 'kwota' | 'relacja' | 'wczesniej' | 'data'>): boolean {
  return obliczPcc({ czynnosc: 'pozyczka', wartosc: x.kwota, relacja: x.relacja, wczesniej: x.wczesniej, zgloszenie: false, data: x.data }).zwolnienie === null;
}
