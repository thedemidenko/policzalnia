// Komornik zajął konto lub pensję – terminy i kwoty dla dłużnika.
// KPC (t.j. Dz.U. 2026 poz. 468): art. 767 § 4 (skarga na czynność komornika – tydzień), art. 825 pkt 1¹ (umorzenie na wniosek
// dłużnika, gdy roszczenie przedawniło się przed złożeniem wniosku o wszczęcie egzekucji), art. 824 § 1 pkt 4 (umorzenie po
// 6 miesiącach bezczynności wierzyciela), art. 165 § 1 + KC art. 111–115 (liczenie terminów).
// Ustawa o kosztach komorniczych: art. 27 (3% przy zapłacie w miesiąc od doręczenia zawiadomienia, 10% potem).
// Prawo bankowe art. 54: na koncie co miesiąc wolne 75% płacy minimalnej.
import { dodajDni, terminRoboczy } from './kalendarz';
import { dodajMiesiace } from './konsument';
import { oplataEgzekucyjna } from './koszty-komornicze';
import { kwotaWolnaKonta } from './potracenia';
import { dataPrzedawnienia } from './przedawnienie';

export interface DaneKomornika {
  /** dzień doręczenia zawiadomienia o wszczęciu egzekucji (albo o zajęciu) */
  doreczenie: string;
  /** dług do ściągnięcia (z odsetkami i kosztami procesu) */
  kwota: number;
  /** dzień uprawomocnienia wyroku/nakazu albo ostatniej czynności egzekucyjnej przed obecną sprawą – do kontroli przedawnienia */
  ostatnio?: string;
}

/** Termin tygodniowy (art. 112 KC: kończy się w dniu tygodnia odpowiadającym początkowemu) z przesunięciem z art. 115. */
export const terminTygodniowy = (od: string) => terminRoboczy(dodajDni(od, 7));

export function komornik(d: DaneKomornika) {
  const skargaDo = terminTygodniowy(d.doreczenie);
  const splata3Do = terminRoboczy(dodajMiesiace(d.doreczenie, 1));
  const wMiesiac = oplataEgzekucyjna(d.kwota, 'miesiac');
  const pozniej = oplataEgzekucyjna(d.kwota, 'pensja');
  const rok = +d.doreczenie.slice(0, 4);
  const wolneKonto = kwotaWolnaKonta(rok >= 2027 ? 2027 : 2026);
  const przedawnienie = d.ostatnio ? dataPrzedawnienia('wyrok', d.ostatnio) : null;
  // wniosek o wszczęcie egzekucji jest wcześniej niż doręczenie – porównujemy ostrożnie z dniem doręczenia minus 30 dni
  const przedawnionePrzedWnioskiem = !!przedawnienie && przedawnienie < dodajDni(d.doreczenie, -30);
  return {
    skargaDo, splata3Do,
    oplataWMiesiac: wMiesiac.oplata, oplataPozniej: pozniej.oplata,
    oszczednosc: Math.round((pozniej.oplata - wMiesiac.oplata) * 100) / 100,
    wolneKonto, przedawnienie, przedawnionePrzedWnioskiem,
  };
}
