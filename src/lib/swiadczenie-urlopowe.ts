// Świadczenie urlopowe – art. 3 ust. 3–6 ustawy o ZFŚS (t.j. Dz.U. 2024 poz. 288 ze zm. 2026 poz. 25): maks. = odpis
// podstawowy (art. 5 ust. 2, 2a, 3) – 37,5% przeciętnego wynagrodzenia (pomniejszonego o składki) z roku poprzedniego
// albo z jego II półrocza, jeśli wyższe; przy niepełnym etacie proporcjonalnie. Kwoty GUS: M.P. 2025 poz. 148
// (2024: 7140,52 / II półr. 7262,39), M.P. 2026 poz. 232 (2025: 7770,04 / II półr. 7848,60). Na 2027 r. – GUS do 20.02.2027.
export const PRZECIETNE_ZFSS: Record<number, number> = { 2025: 7262.39, 2026: 7848.6 };
export type Rodzaj = 'zwykly' | 'szczegolne' | 'mlodociany1' | 'mlodociany2' | 'mlodociany3';
const PROCENT: Record<Rodzaj, number> = { zwykly: 37.5, szczegolne: 50, mlodociany1: 5, mlodociany2: 6, mlodociany3: 7 };

export const odpisPodstawowy = (rok: number, rodzaj: Rodzaj = 'zwykly') => {
  const baza = PRZECIETNE_ZFSS[rok];
  return baza === undefined ? null : Math.round(baza * PROCENT[rodzaj]) / 100;
};

/** Maksymalne świadczenie urlopowe brutto i netto (bez ZUS, zaliczka PIT wg stawki). */
export function swiadczenieUrlopowe(rok: number, etat = 1, rodzaj: Rodzaj = 'zwykly', stawkaPit = 0.12) {
  const odpis = odpisPodstawowy(rok, rodzaj);
  if (odpis === null) return null;
  const proporcja = rodzaj === 'zwykly' || rodzaj === 'szczegolne' ? etat : 1;
  const brutto = Math.round(odpis * proporcja * 100) / 100;
  const pit = Math.round(brutto * stawkaPit);
  return { odpis, brutto, pit, netto: Math.round((brutto - pit) * 100) / 100 };
}
