// Badania okresowe: jak często, według wskazówek metodycznych (zał. 1 do rozporządzenia MZiOS z 30.05.1996,
// t.j. Dz.U. 2023 poz. 607, zm. Dz.U. 2026 poz. 456 i 726), część V, oraz zwolnienie z badań wstępnych (art. 229 § 1¹ KP).
import { dodajMiesiace } from './okresy-miesiace';

export type Stanowisko = 'komputer' | 'fizyczna' | 'nocna' | 'wysokosc' | 'maszyny' | 'kierowca' | 'psychoruchowa' | 'glos' | 'pozycja';

/** Najkrótszy i najdłuższy odstęp między badaniami okresowymi, w miesiącach. Wiek w dniu badania. */
export function coIle(st: Stanowisko, wiek: number): [number, number] {
  const po50 = wiek > 50;
  switch (st) {
    case 'komputer': return [60, 60];
    case 'fizyczna': return po50 ? [36, 36] : [60, 60];
    case 'nocna': case 'pozycja': case 'glos': return [36, 60];
    case 'wysokosc': return po50 ? [12, 24] : wiek < 25 ? [36, 36] : [24, 36];
    case 'maszyny': return po50 ? [24, 36] : [36, 48];
    case 'kierowca': return [30, 60];
    case 'psychoruchowa': return po50 ? [12, 12] : [12, 24];
  }
}

export function nastepneBadanie(st: Stanowisko, wiek: number, ostatnie: string) {
  const [od, doM] = coIle(st, wiek);
  return { od, do: doM, najwczesniej: dodajMiesiace(ostatnie, od), najpozniej: dodajMiesiace(ostatnie, doM) };
}

export interface NowaPraca { tenSamPracodawca: boolean; przerwaDni: number; aktualneOrzeczenie: boolean; teSameWarunki: boolean; niebezpieczna: boolean }

/** Czy przed nową pracą trzeba zrobić badania wstępne? */
export function czyWstepne(d: NowaPraca): boolean {
  if (d.przerwaDni > 30 || !d.teSameWarunki) return true;
  return d.tenSamPracodawca ? false : !d.aktualneOrzeczenie || d.niebezpieczna;
}

/** Badania kontrolne: po niezdolności do pracy z powodu choroby dłuższej niż 30 dni. */
export const czyKontrolne = (dniChoroby: number): boolean => dniChoroby > 30;
