// Alimenty w PIT (Dz.U. 2026 poz. 592): art. 20 ust. 1 – przychód z innych źródeł; art. 21 ust. 1 pkt 127:
// lit. a – alimenty na dzieci do 25 lat oraz na dzieci z zasiłkiem pielęgnacyjnym lub rentą socjalną – zwolnione w całości,
// bez względu na podstawę (wyrok, ugoda, dobrowolnie); lit. b – na inne osoby: zwolnione tylko z wyroku lub ugody sądowej,
// do 700 zł miesięcznie. Nadwyżka i alimenty dobrowolne na inne osoby – opodatkowane na skali, w zeznaniu PIT-36.
import { pit, podatekSkala } from './ikze';

export type Odbiorca = 'dziecko' | 'inna-sad' | 'inna-dobrowolnie';
export const LIMIT_MIESIECZNY = 700;

export function alimentyPit(x: { odbiorca: Odbiorca; miesiecznie: number; miesiecy?: number; inneDochody?: number; rok?: number }) {
  const m = Math.max(0, Math.min(12, Math.round(x.miesiecy ?? 12)));
  const kwota = Math.max(0, x.miesiecznie);
  const zwolnionaMies = x.odbiorca === 'dziecko' ? kwota : x.odbiorca === 'inna-sad' ? Math.min(kwota, LIMIT_MIESIECZNY) : 0;
  const zwolnione = Math.round(zwolnionaMies * m * 100) / 100;
  const opodatkowane = Math.round((kwota - zwolnionaMies) * m * 100) / 100;
  const p = pit(x.rok ?? 2026);
  const inne = Math.max(0, x.inneDochody ?? 0);
  // podatek „krańcowy” od alimentów = podatek od (inne + alimenty) − podatek od samych innych dochodów
  const podatek = Math.round(podatekSkala(Math.round(inne + opodatkowane), p)) - Math.round(podatekSkala(Math.round(inne), p));
  return { razem: Math.round(kwota * m * 100) / 100, zwolnione, opodatkowane, podatek: Math.max(0, podatek), pit36: opodatkowane > 0 };
}
