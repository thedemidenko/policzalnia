// Odprawy pracownicze:
// – emerytalna lub rentowa: jednomiesięczne wynagrodzenie (art. 92¹ KP), raz w życiu;
// – przy zwolnieniu z przyczyn niedotyczących pracownika (grupowym, a w firmach od 20 osób także indywidualnym): 1, 2 albo
//   3 miesięczne wynagrodzenia przy zatrudnieniu u pracodawcy < 2 lat, od 2 do 8 lat, ponad 8 lat; najwyżej 15-krotność
//   minimalnego wynagrodzenia z dnia rozwiązania (art. 8 i 10 ustawy z 13.03.2003, Dz.U. 2026 poz. 1195);
// – pośmiertna: 1, 3 albo 6 miesięcznych wynagrodzeń przy zatrudnieniu < 10 lat, ≥ 10 lat, ≥ 15 lat, dzielona po równo;
//   jedna osoba uprawniona dostaje połowę (art. 93 KP).
// Wynagrodzenie liczy się jak ekwiwalent za urlop (§ 2 ust. 1 pkt 7 i 8 rozporządzenia z 29.05.1996; art. 8 ust. 3 ustawy):
// składniki stałe w bieżącej wysokości + średnia składników zmiennych. Odprawy emerytalne i z tytułu rozwiązania umowy nie są
// oskładkowane (§ 2 ust. 1 pkt 2 i 3 rozporządzenia z 18.12.1998), podlegają PIT; odprawa pośmiertna jest zwolniona z PIT
// (art. 21 ust. 1 pkt 7 ustawy o PIT).
import { placaMinimalna } from './wynagrodzenie';
import { staz } from './wypowiedzenie';

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
export type RodzajOdprawy = 'emerytalna' | 'zwolnienie' | 'posmiertna';

export interface DaneOdprawy {
  rodzaj: RodzajOdprawy;
  /** miesięczne wynagrodzenie: składniki stałe + średnia zmiennych */
  wynagrodzenie: number;
  /** początek pracy u pracodawcy i dzień rozwiązania umowy (śmierci) */
  start: string;
  koniec: string;
  /** liczba członków rodziny uprawnionych do odprawy pośmiertnej */
  uprawnieni?: number;
  /** stawka zaliczki na PIT: 12% albo 32% (po przekroczeniu progu) */
  stawkaPit?: number;
}

export interface WynikOdprawy {
  miesiecy: number;
  /** odprawa przed limitem */
  pelna: number;
  /** limit 15-krotności płacy minimalnej (tylko zwolnienia) */
  limit: number | null;
  brutto: number;
  podatek: number;
  netto: number;
  /** kwota na jedną osobę (odprawa pośmiertna) */
  naOsobe: number;
  staz: { lata: number; miesiace: number; dni: number };
}

export function miesiaceOdprawy(rodzaj: RodzajOdprawy, s: { lata: number; miesiace: number; dni: number }): number {
  if (rodzaj === 'emerytalna') return 1;
  const mies = s.lata * 12 + s.miesiace;
  if (rodzaj === 'zwolnienie') return mies < 24 ? 1 : mies > 96 || (mies === 96 && s.dni > 0) ? 3 : 2;
  return mies >= 180 ? 6 : mies >= 120 ? 3 : 1;
}

export function obliczOdprawe(x: DaneOdprawy): WynikOdprawy {
  const s = staz(x.start, x.koniec);
  const miesiecy = miesiaceOdprawy(x.rodzaj, s);
  const pelna = r2(Math.max(0, x.wynagrodzenie) * miesiecy);
  const limit = x.rodzaj === 'zwolnienie' ? r2(15 * placaMinimalna(+x.koniec.slice(0, 4))) : null;
  let brutto = limit !== null ? Math.min(pelna, limit) : pelna;
  const n = Math.max(1, Math.round(x.uprawnieni ?? 1));
  if (x.rodzaj === 'posmiertna' && n === 1) brutto = r2(brutto / 2);
  const podatek = x.rodzaj === 'posmiertna' ? 0 : Math.round(brutto * (x.stawkaPit ?? 0.12));
  return {
    miesiecy, pelna, limit, brutto: r2(brutto), podatek, netto: r2(brutto - podatek),
    naOsobe: x.rodzaj === 'posmiertna' ? r2(brutto / n) : r2(brutto), staz: s,
  };
}

// Odprawa emerytalna w przepisach szczególnych (wyższa niż 1 pensja z art. 92¹ KP); wynagrodzenie jak ekwiwalent za urlop:
// – nauczyciel: art. 87 Karty Nauczyciela (Dz.U. 2026 poz. 515) – po 10/15/20 latach pracy 2/3/6 pensji;
// – pracownik samorządowy: art. 38 ust. 3 ustawy o pracownikach samorządowych (Dz.U. 2024 poz. 1135) – jak wyżej;
// – urzędnik państwowy: art. 28 ustawy o pracownikach urzędów państwowych (Dz.U. 2025 poz. 1459) – po 10/15/20 latach w urzędach;
// – członek korpusu służby cywilnej: art. 94 ustawy o służbie cywilnej (Dz.U. 2026 poz. 590) – 3 pensje, po 20 latach w SC 6.
// Przy stażu poniżej 10 lat w trzech pierwszych grupach przyjmuje się odprawę z Kodeksu pracy (1 pensja).
export type SektorOdprawy = 'kp' | 'nauczyciel' | 'samorzad' | 'urzednik' | 'sc';
export function pensjeEmerytalnej(sektor: SektorOdprawy, lata: number): number {
  if (sektor === 'kp') return 1;
  if (sektor === 'sc') return lata >= 20 ? 6 : 3;
  return lata >= 20 ? 6 : lata >= 15 ? 3 : lata >= 10 ? 2 : 1;
}
