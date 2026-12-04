// Podatek od czynności cywilnoprawnych – ustawa o PCC (tekst jednolity Dz.U. 2026 poz. 191):
// art. 1 (co podlega, ust. 4 – rzeczy za granicą), art. 2 pkt 4 (sprzedaż z VAT – bez PCC), art. 3 (obowiązek podatkowy),
// art. 4 (kto płaci), art. 6 (podstawa: wartość rynkowa; zamiana lokali – różnica; zniesienie współwłasności – nadwyżka ponad
// udział; dożywocie – wartość nieruchomości; pożyczka – kwota; hipoteka – kwota wierzytelności), art. 7 (stawki),
// art. 9 (zwolnienia: pkt 5 zamiana mieszkań w I grupie, pkt 6 ruchomości do 3000 zł – od 3.11.2026, wcześniej 1000 zł, pkt 10 pożyczki, pkt 17 pierwsze
// mieszkanie), art. 10 (PCC-3 w 14 dni; notariusz – płatnik). Zaokrąglenia do pełnych złotych – art. 63 § 1 Ordynacji.
// Pożyczki w rodzinie: ustawa o podatku od spadków i darowizn art. 4a (najbliższa rodzina), art. 9 ust. 1 pkt 1 (36 120 zł).
import { dodajDni, terminRoboczy } from './kalendarz';
import { KWOTY_WOLNE } from './spadki-darowizny';

export type Czynnosc = 'sprzedaz' | 'pozyczka' | 'zamiana' | 'zniesienie' | 'dozywocie' | 'hipoteka';
export type Przedmiot = 'nieruchomosc' | 'ruchomosc' | 'prawo';
/** najblizsza – małżonek, dzieci, wnuki, rodzice, dziadkowie, pasierb, rodzeństwo, ojczym, macocha (art. 4a);
 *  grupaI – pozostali z I grupy: zięć, synowa, teściowie; inni – pozostali */
export type Relacja = 'najblizsza' | 'grupaI' | 'inni';

export const pelne = (n: number) => Math.floor(Math.max(0, n) + 0.5);
export const LIMIT_POZYCZKI_I = KWOTY_WOLNE.I;

export interface DanePcc {
  czynnosc: Czynnosc;
  przedmiot?: Przedmiot;
  /** wartość rynkowa / kwota pożyczki / kwota wierzytelności */
  wartosc: number;
  /** zamiana: wartość drugiej strony; zniesienie: wartość udziału, który się miało */
  wartosc2?: number;
  /** zamiana mieszkanie na mieszkanie */
  lokale?: boolean;
  /** sprzedaż od firmy z VAT (lub zwolnionej z VAT) – bez PCC */
  zVat?: boolean;
  /** rzecz za granicą i umowa zawarta za granicą */
  zagranica?: boolean;
  /** pierwsze mieszkanie lub dom (art. 9 pkt 17) */
  pierwsze?: boolean;
  relacja?: Relacja;
  /** pożyczka w rodzinie: zgłoszenie PCC-3 w 14 dni i przelew na konto */
  zgloszenie?: boolean;
  /** wcześniejsze pożyczki od tej samej osoby w ciągu 5 lat (do limitu 36 120 zł) */
  wczesniej?: number;
  /** hipoteka na zabezpieczenie wierzytelności o nieustalonej wysokości (np. kredyt bankowy) – 19 zł */
  hipotekaNieustalona?: boolean;
  /** umowa u notariusza – podatek pobiera notariusz */
  notariusz?: boolean;
  data?: string;
}

export interface WynikPcc {
  podstawa: number;
  stawka: number;
  podatek: number;
  zwolnienie: string | null;
  /** czy trzeba złożyć PCC-3 samemu */
  deklaracja: boolean;
  termin: string | null;
  uwagi: string[];
}

export function obliczPcc(x: DanePcc): WynikPcc {
  const uwagi: string[] = [];
  let podstawa = pelne(x.wartosc), stawka = 0, zwolnienie: string | null = null, staly = 0;
  const p = x.przedmiot ?? 'nieruchomosc';
  const stawkaPrzedmiotu = p === 'prawo' ? 0.01 : 0.02;

  switch (x.czynnosc) {
    case 'sprzedaz':
      stawka = stawkaPrzedmiotu;
      if (x.zVat) zwolnienie = 'Sprzedaż od firmy opodatkowana VAT (lub z niego zwolniona) nie podlega PCC (art. 2 pkt 4).';
      else if (x.zagranica && p !== 'nieruchomosc') zwolnienie = 'Rzecz za granicą i umowa zawarta za granicą – poza PCC (art. 1 ust. 4).';
      else if (p === 'ruchomosc' && podstawa <= (x.data && x.data < '2026-11-03' ? 1000 : 3000)) zwolnienie = x.data && x.data < '2026-11-03' ? 'Sprzedaż rzeczy ruchomej o wartości do 1000 zł jest zwolniona (art. 9 pkt 6, przepis sprzed 3 listopada 2026 r.).' : 'Sprzedaż rzeczy ruchomej o wartości do 3000 zł jest zwolniona (art. 9 pkt 6).';
      else if (p === 'nieruchomosc' && x.pierwsze) zwolnienie = 'Pierwsze mieszkanie lub dom – zwolnienie (art. 9 pkt 17), jeśli żaden kupujący nie miał wcześniej takiego prawa ani udziału.';
      break;
    case 'pozyczka': {
      stawka = 0.005;
      const r = x.relacja ?? 'inni', wczesniej = Math.max(0, x.wczesniej ?? 0);
      if (r === 'najblizsza') {
        const wolne = Math.max(0, LIMIT_POZYCZKI_I - wczesniej);
        if (podstawa <= wolne) zwolnienie = `Pożyczka od najbliższej rodziny do ${LIMIT_POZYCZKI_I.toLocaleString('pl-PL')} zł (z wcześniejszymi z 5 lat) jest zwolniona (art. 9 pkt 10 lit. c).`;
        else if (x.zgloszenie) zwolnienie = 'Pożyczka od najbliższej rodziny ponad limit jest zwolniona, bo zgłosisz ją na PCC-3 w 14 dni i pieniądze przyjdą przelewem (art. 9 pkt 10 lit. b).';
        else { podstawa = pelne(podstawa - wolne); uwagi.push('Bez zgłoszenia PCC-3 w 14 dni (albo bez przelewu na konto) zwolnienie ponad limit nie działa – podatek liczymy od nadwyżki. Gdy pożyczkę ujawni się dopiero w kontroli, stawka wynosi 20%.'); }
      } else if (r === 'grupaI') {
        const wolne = Math.max(0, LIMIT_POZYCZKI_I - wczesniej);
        if (podstawa <= wolne) zwolnienie = `Pożyczka w I grupie podatkowej do ${LIMIT_POZYCZKI_I.toLocaleString('pl-PL')} zł (z wcześniejszymi z 5 lat) jest zwolniona (art. 9 pkt 10 lit. c).`;
        else { podstawa = pelne(podstawa - wolne); uwagi.push('Zięć, synowa i teściowie nie należą do „najbliższej rodziny”, więc ponad limit zwolnienia nie ma – podatek od nadwyżki.'); }
      } else if (podstawa <= 1000) zwolnienie = 'Pożyczka do 1000 zł jest zwolniona (art. 9 pkt 10 lit. d).';
      break;
    }
    case 'zamiana': {
      stawka = stawkaPrzedmiotu;
      const w2 = pelne(x.wartosc2 ?? 0);
      if (x.lokale) {
        podstawa = Math.abs(podstawa - w2);
        if (x.relacja === 'najblizsza' || x.relacja === 'grupaI') zwolnienie = 'Zamiana mieszkań lub domów między osobami z I grupy podatkowej jest zwolniona (art. 9 pkt 5).';
      } else podstawa = Math.max(podstawa, w2);
      break;
    }
    case 'zniesienie':
      stawka = stawkaPrzedmiotu;
      podstawa = pelne(Math.max(0, x.wartosc - (x.wartosc2 ?? 0)));
      if (!podstawa) zwolnienie = 'Podatek płaci się tylko od wartości otrzymanej ponad swój udział – tu jej nie ma.';
      break;
    case 'dozywocie':
      stawka = 0.02;
      break;
    case 'hipoteka':
      if (x.hipotekaNieustalona) { staly = 19; stawka = 0; }
      else stawka = 0.001;
      break;
  }

  const podatek = zwolnienie ? 0 : staly || pelne(podstawa * stawka);
  const notariusz = !!x.notariusz || (x.czynnosc === 'sprzedaz' && p === 'nieruchomosc') || x.czynnosc === 'dozywocie';
  const pozyczkaZgloszenie = x.czynnosc === 'pozyczka' && !!zwolnienie && x.relacja === 'najblizsza' && podstawa > Math.max(0, LIMIT_POZYCZKI_I - (x.wczesniej ?? 0));
  const deklaracja = !notariusz && (podatek > 0 || pozyczkaZgloszenie);
  const termin = deklaracja && x.data ? terminRoboczy(dodajDni(x.data, 14)) : null;
  return { podstawa, stawka, podatek, zwolnienie, deklaracja, termin, uwagi };
}
