// Ulga internetowa – ostatnie lata (stan prawny XII 2026):
// ustawa o PIT (t.j. Dz.U. 2026 poz. 592) art. 26 ust. 1 pkt 6a (do 760 zł rocznie), ust. 6h (dwa kolejne lata, jeśli wcześniej
// nie korzystano), ust. 7 pkt 4 (dokument); art. 30c ust. 2 – na podatku liniowym ulgi nie ma; ustawa o ryczałcie art. 11 ust. 1.
// Likwidacja: ustawa z 22.10.2026 r. (Dz.U. 2026 poz. 1541) – uchyla pkt 6a od dochodów 2027 r.; art. 5 – kto pierwszy raz
// odliczy za 2026 r., zachowuje odliczenie za 2027 r.

export const LIMIT = 760;

export type Forma = 'skala' | 'skala32' | 'ryczalt' | 'liniowy';
/** rok, za który pierwszy raz odliczono ulgę; null – nigdy */
export type Pierwszy = null | 2025 | 'wczesniej';

export interface DaneUI {
  pierwszy: Pierwszy;
  /** wydatki na internet zapłacone w 2026 r. (zł) */
  wydatki: number;
  forma: Forma;
  /** stawka ryczałtu (np. 0.085) */
  stawkaRyczaltu?: number;
}

export interface WynikUI {
  za2026: boolean;
  kwota: number;
  oszczednosc: number;
  za2027: boolean;
  powod?: string;
}

export function stawka(forma: Forma, stawkaRyczaltu = 0.085): number {
  return forma === 'skala32' ? 0.32 : forma === 'ryczalt' ? stawkaRyczaltu : forma === 'liniowy' ? 0 : 0.12;
}

export function ulgaInternetowa(x: DaneUI): WynikUI {
  if (x.forma === 'liniowy') return { za2026: false, kwota: 0, oszczednosc: 0, za2027: false, powod: 'Na podatku liniowym ulgi internetowej nie ma – można ją odliczyć tylko na skali (PIT-36, PIT-37) i ryczałcie (PIT-28).' };
  if (x.pierwszy === 'wczesniej') return { za2026: false, kwota: 0, oszczednosc: 0, za2027: false, powod: 'Ulga przysługuje tylko w dwóch kolejnych latach i tylko komuś, kto wcześniej z niej nie korzystał. Po odliczeniu za lata do 2024 r. nie wraca.' };
  const kwota = Math.min(LIMIT, Math.max(0, Math.round(x.wydatki * 100) / 100));
  const oszczednosc = Math.round(kwota * stawka(x.forma, x.stawkaRyczaltu) * 100) / 100;
  if (x.pierwszy === 2025) return { za2026: kwota > 0, kwota, oszczednosc, za2027: false, powod: 'Za 2026 r. to drugi i ostatni rok ulgi – za 2027 r. już jej nie odliczysz.' };
  return {
    za2026: kwota > 0, kwota, oszczednosc, za2027: kwota > 0,
    powod: kwota > 0 ? 'Pierwsze odliczenie za 2026 r. zachowuje ulgę jeszcze w zeznaniu za 2027 r. – to ostatnia taka możliwość.' : 'Bez wydatków zapłaconych w 2026 r. nie ma czego odliczyć, a od 2027 r. nie da się zacząć korzystać z ulgi.',
  };
}
