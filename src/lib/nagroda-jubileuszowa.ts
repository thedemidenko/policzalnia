// Nagroda jubileuszowa – ta sama skala w ustawach: o pracownikach samorządowych (art. 38 ust. 2, Dz.U. 2024 poz. 1135),
// o pracownikach urzędów państwowych (art. 23 ust. 1, Dz.U. 2025 poz. 1459), o służbie cywilnej (art. 91 ust. 1, Dz.U. 2026
// poz. 590), Karta Nauczyciela (art. 47 ust. 1, Dz.U. 2026 poz. 515). Bez składek ZUS (§ 2 ust. 1 pkt 1 rozporządzenia
// o podstawie wymiaru składek, Dz.U. 2025 poz. 316) – więc i bez zdrowotnej; zaliczka PIT 12% (32% po przekroczeniu progu).
export const PROGI_JUBILEUSZOWE: [number, number][] = [[20, 75], [25, 100], [30, 150], [35, 200], [40, 300], [45, 400]];

export const procentNagrody = (lata: number) => PROGI_JUBILEUSZOWE.find(([l]) => l === lata)?.[1] ?? 0;

/** Nagroda brutto i netto (bez ZUS, zaliczka PIT wg stawki). */
export function nagrodaJubileuszowa(wynagrodzenie: number, procent: number, stawkaPit = 0.12) {
  const brutto = Math.round(wynagrodzenie * procent) / 100;
  const pit = Math.round(brutto * stawkaPit);
  return { brutto, pit, netto: Math.round((brutto - pit) * 100) / 100 };
}

/** Najbliższy jubileusz przy stażu lata + miesiące; null, gdy staż ≥ 45 lat. */
export function nastepnyJubileusz(stazLata: number, stazMiesiace = 0) {
  const mies = stazLata * 12 + stazMiesiace;
  const p = PROGI_JUBILEUSZOWE.find(([l]) => l * 12 > mies);
  if (!p) return null;
  const brak = p[0] * 12 - mies;
  return { lata: p[0], procent: p[1], brakMiesiecy: brak, przyEmeryturze: brak < 12 };
}
