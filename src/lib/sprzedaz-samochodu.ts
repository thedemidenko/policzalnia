// Podatek od sprzedaży samochodu prywatnego (ustawa o PIT, t.j. Dz.U. 2026 poz. 592):
// art. 10 ust. 1 pkt 8 lit. d – przychodem jest odpłatne zbycie rzeczy (innych niż nieruchomości), jeżeli następuje przed
// upływem pół roku, licząc od końca miesiąca, w którym nastąpiło nabycie; dochód = cena sprzedaży − koszt nabycia
// i udokumentowane nakłady; opodatkowanie według skali (12% / 32%) w PIT-36 („odpłatne zbycie rzeczy”), bez zaliczek,
// zeznanie do 30 kwietnia następnego roku. Strata nie daje podatku (dochód 0), ale sprzedaż wykazuje się w PIT-36.
// PCC płaci kupujący (pcc-auto.ts).
import { pit, podatekSkala } from './ikze';
import { pccAuto } from './pcc-auto';
import { terminRoboczy } from './kalendarz';

const pelne = (n: number) => Math.floor(n + 0.5);

/** Pierwszy dzień, od którego sprzedaż jest wolna od PIT (YYYY-MM-DD). */
export function wolnyOd(dataZakupu: string): string {
  const r = +dataZakupu.slice(0, 4), m = +dataZakupu.slice(5, 7) + 7; // pół roku od końca miesiąca nabycia
  const rr = r + Math.floor((m - 1) / 12), mm = ((m - 1) % 12) + 1;
  return `${rr}-${String(mm).padStart(2, '0')}-01`;
}

/** Inne dochody w roku: brak (kwota wolna), w I progu (12%), w II progu (32%). */
export type Prog = 'brak' | '12' | '32';

export interface DaneSprzedazy {
  dataZakupu: string;
  dataSprzedazy: string;
  cenaZakupu: number;
  cenaSprzedazy: number;
  naklady?: number;
  prog?: Prog;
}

export function sprzedazSamochodu(d: DaneSprzedazy) {
  const wolny = wolnyOd(d.dataZakupu);
  const opodatkowana = d.dataSprzedazy < wolny;
  const koszty = d.cenaZakupu + (d.naklady ?? 0);
  const roznica = d.cenaSprzedazy - koszty;
  const dochod = opodatkowana ? Math.max(0, pelne(roznica)) : 0;
  const rok = +d.dataSprzedazy.slice(0, 4);
  const prog = d.prog ?? '12';
  let podatek = 0;
  if (dochod > 0) {
    if (prog === 'brak') podatek = pelne(podatekSkala(dochod, pit(rok)));
    else podatek = pelne(dochod * (prog === '12' ? 0.12 : 0.32));
  }
  const termin = terminRoboczy(`${rok + 1}-04-30`);
  const pcc = pccAuto({ wartosc: d.cenaSprzedazy, sprzedawca: 'osoba', data: d.dataSprzedazy });
  const dniDoWolnej = opodatkowana ? Math.round((Date.parse(wolny) - Date.parse(d.dataSprzedazy)) / 864e5) : 0;
  return { wolny, opodatkowana, koszty, roznica, dochod, podatek, termin, pcc, dniDoWolnej, strata: roznica < 0, rok };
}
