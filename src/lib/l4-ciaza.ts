// L4 w ciąży na etacie: 100% podstawy (art. 92 § 1 pkt 2 KP, art. 11 ust. 2 pkt 1 ustawy zasiłkowej), okres zasiłkowy 270 dni (art. 8),
// pierwsze 33 dni choroby w roku płaci pracodawca (14 po 50. roku życia). Ciąża trwa 40 tygodni (280 dni) do terminu porodu,
// 3. miesiąc liczy się w miesiącach po 28 dni, czyli mija po 84 dniach (art. 177 § 3 KP).
import { dodajDni } from './kalendarz';
import { obliczL4 } from './l4';

const dni = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);

export function l4Ciaza(x: { brutto: number; start: string; termin: string; wczesniej?: number }) {
  const poczatek = dodajDni(x.termin, -280);
  const doPorodu = Math.max(0, dni(x.start, x.termin));
  const wczesniej = Math.max(0, x.wczesniej ?? 0);
  // pracodawca: 33 dni w roku; gdy 31 grudnia nadal płaci pracodawca, od 1 stycznia rusza nowy limit
  const doKoncaRoku = dni(x.start, `${+x.start.slice(0, 4) + 1}-01-01`);
  const zostalo = Math.max(0, 33 - wczesniej);
  const dniPracodawcy = Math.min(doPorodu, zostalo > doKoncaRoku ? doKoncaRoku + 33 : zostalo);
  const w = obliczL4({ forma: 'uop', brutto: x.brutto, dni: 30, przyczyna: 'ciaza' });
  return {
    tydzien: Math.floor(dni(poczatek, x.start) / 7) + 1,
    koniec3mies: dodajDni(poczatek, 84),
    doPorodu,
    dniPracodawcy,
    odZus: dodajDni(x.start, dniPracodawcy),
    limit: dodajDni(x.start, 269),
    wystarczy: doPorodu <= 270,
    dzien: w.stawkaDzienna, miesiac: w.razem, netto: w.nettoMin,
    doPoroduRazem: Math.round(w.stawkaDzienna * Math.min(doPorodu, 270) * 100) / 100,
  };
}
