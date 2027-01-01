// Umowa przedwstępna sprzedaży mieszkania: koszt u notariusza i ostatni dzień na pozew.
// Taksa: rozporządzenie MS (Dz.U. 2024 poz. 1566, zm. Dz.U. 2026 poz. 1370) § 6 pkt 1 – ½ stawki, § 12 – wypisy, § 15c – wniosek do KW 300 zł.
// Wpis roszczenia: ustawa o kosztach sądowych w sprawach cywilnych (t.j. Dz.U. 2025 poz. 1228) art. 43 pkt 3 – 150 zł.
// Kodeks cywilny (t.j. Dz.U. 2026 poz. 795): art. 390 § 3 – roszczenia przedawniają się z upływem roku od dnia, w którym umowa
//   przyrzeczona miała być zawarta; art. 112 – sposób liczenia; art. 118 zd. 2 – termin krótszy niż 2 lata nie przesuwa się na koniec roku.
import { r2 } from './format';
import { obliczTakse } from './taksa-notarialna';
import { VAT, WNIOSEK_KW } from './koszty-mieszkania';
import { dodajMiesiace } from './daty';

export const OPLATA_ROSZCZENIE = 150;
export const WYPISY = 2;
export const STRONY = 8;

/** Maksymalny koszt notarialnej umowy przedwstępnej brutto (2 wypisy po 8 stron); `roszczenie` – wniosek i wpis roszczenia w księdze. */
export function kosztNotarialnej(cena: number, roszczenie = false) {
  const t = obliczTakse({ czynnosc: 'przedwstepna', wartosc: cena, wypisy: WYPISY, stronAktu: STRONY });
  const wpis = roszczenie ? r2(WNIOSEK_KW * (1 + VAT)) + OPLATA_ROSZCZENIE : 0;
  return { taksa: t.taksa, akt: t.razem, wpis, razem: r2(t.razem + wpis) };
}

/** Ostatni dzień, w którym roszczenia z umowy przedwstępnej nie są jeszcze przedawnione. */
export const ostatniDzienPozwu = (terminUmowy: string) => dodajMiesiace(terminUmowy, 12);
