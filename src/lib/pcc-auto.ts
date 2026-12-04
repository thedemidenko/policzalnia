// PCC przy kupnie samochodu – ustawa o podatku od czynności cywilnoprawnych (tekst jednolity Dz.U. 2026 poz. 191):
// art. 7 ust. 1 pkt 1 lit. a – 2% od sprzedaży rzeczy ruchomych; art. 6 ust. 1 pkt 1 i ust. 2 – podstawa: wartość rynkowa
// (przeciętne ceny z uwzględnieniem stanu i zużycia); art. 9 pkt 6 – zwolnienie, gdy podstawa nie przekracza 3000 zł (od 3.11.2026, Dz.U. 2026 poz. 1354; wcześniej 1000 zł);
// art. 2 pkt 4 – brak PCC, gdy sprzedaż jest opodatkowana VAT albo sprzedawca jest z niego zwolniony (zakup od firmy);
// art. 1 ust. 4 – auto za granicą i umowa zawarta za granicą: poza PCC; art. 4 pkt 1 – płaci kupujący; art. 10 ust. 1 –
// deklaracja PCC-3 i zapłata w 14 dni. Podstawa i podatek w pełnych złotych (art. 63 Ordynacji), termin przesunięty na
// dzień roboczy (art. 12 § 5 Ordynacji).
import { dodajDni, terminRoboczy } from './kalendarz';

/** próg zwolnienia z art. 9 pkt 6 – 3000 zł dla umów od 3 listopada 2026 r., wcześniej 1000 zł */
export const progZwolnienia = (data?: string) => (data && data < '2026-11-03' ? 1000 : 3000);

export type Sprzedawca = 'osoba' | 'firma';
export interface DanePcc {
  wartosc: number;
  sprzedawca: Sprzedawca;
  /** umowa zawarta za granicą na auto znajdujące się za granicą */
  zagranica?: boolean;
  /** data zawarcia umowy (YYYY-MM-DD) */
  data?: string;
}

const pelne = (n: number) => Math.floor(n + 0.5);

export function pccAuto(x: DanePcc) {
  const podstawa = pelne(Math.max(0, x.wartosc));
  let powod: 'firma' | 'zagranica' | 'zwolnienie' | null = null;
  if (x.sprzedawca === 'firma') powod = 'firma';
  else if (x.zagranica) powod = 'zagranica';
  else if (podstawa <= progZwolnienia(x.data)) powod = 'zwolnienie';
  const podatek = powod ? 0 : pelne(podstawa * 0.02);
  const termin = x.data ? terminRoboczy(dodajDni(x.data, 14)) : null;
  return { podstawa, podatek, powod, termin };
}
