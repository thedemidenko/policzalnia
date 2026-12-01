// Dodatek pielęgnacyjny – ustawa o emeryturach i rentach z FUS (Dz.U. 2026 poz. 1533) art. 75: dla emeryta lub rencisty
// całkowicie niezdolnego do pracy i samodzielnej egzystencji albo po 75. roku życia; nie przysługuje w ZOL i ZPO (chyba że
// ponad 2 tygodnie w miesiącu poza placówką); waloryzowany jak emerytury od 1 marca. Od 1.03.2026: 366,68 zł (M.P. 2026 poz. 220).
// Zwolniony z PIT (art. 21 ust. 1 pkt 8 ustawy o PIT).
export const DODATEK_2026 = 366.68;
export const pielegnacyjny2027 = (wskaznik: number) => Math.round(DODATEK_2026 * wskaznik) / 100;
