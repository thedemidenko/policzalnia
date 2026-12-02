// Stawka godzinowa ↔ pensja miesięczna.
// Wymiar czasu pracy: KP art. 130 (40 h × tygodnie + 8 h × pozostałe dni pn–pt, minus 8 h za każde święto w dniu innym niż
// niedziela) – liczony w src/lib/dni-robocze.ts. Niepełny etat – wymiar proporcjonalnie.
// Płaca minimalna: ustawa o minimalnym wynagrodzeniu za pracę (Dz.U. 2024 poz. 1773) – art. 6 (co się wlicza), art. 7 ust. 3
// (wyrównanie za każdą godzinę przy stawce godzinowej: płaca minimalna ÷ wymiar miesiąca), art. 8 (niepełny etat),
// art. 8a (minimalna stawka godzinowa na zleceniu).
import { r2 } from './format';
import { rokPracy } from './dni-robocze';
import { obliczMiesiac, placaMinimalna } from './wynagrodzenie';
import { obliczZlecenie, stawkaGodzinowaMin } from './zlecenie';

export type UmowaStawki = 'uop' | 'zlecenie';

export const godzinyPelnegoEtatu = (rok: number, miesiac: number) => rokPracy(rok).miesiace[miesiac - 1].godziny;
export const godzinyRoku = (rok: number) => rokPracy(rok).godziny;
/** Przeciętny miesiąc: roczny wymiar ÷ 12 (2026 i 2027: 2008 h → 167,33 h). */
export const sredniaGodzin = (rok: number) => r2(godzinyRoku(rok) / 12);

/** Najniższa stawka za godzinę na etacie w danym miesiącu: płaca minimalna ÷ wymiar pełnego etatu (art. 7 ust. 3). */
export const minimalnaGodzinowaEtat = (rok: number, miesiac: number) => r2(placaMinimalna(rok) / godzinyPelnegoEtatu(rok, miesiac));

export interface UstawieniaStawki {
  rok: number;
  umowa: UmowaStawki;
  /** wymiar etatu (umowa o pracę) */
  etat?: number;
  /** godziny w miesiącu na zleceniu – gdy puste, przyjmujemy wymiar pełnego etatu */
  godzinyZlecenia?: number;
  mlodzi?: boolean;
  ppk?: boolean;
  /** zlecenie: dobrowolna składka chorobowa */
  chorobowe?: boolean;
}

export interface MiesiacStawki {
  miesiac: number;
  godziny: number;
  brutto: number;
  stawka: number;
  /** wyrównanie do płacy minimalnej (umowa o pracę, art. 7) */
  wyrownanie: number;
  netto: number;
  nettoZaGodzine: number;
  koszt: number;
  /** stawka poniżej minimum (zlecenie – art. 8a) */
  ponizejMinimum: boolean;
}

export function godzinyWMiesiacu(u: UstawieniaStawki, miesiac: number): number {
  if (u.umowa === 'zlecenie') return u.godzinyZlecenia && u.godzinyZlecenia > 0 ? u.godzinyZlecenia : godzinyPelnegoEtatu(u.rok, miesiac);
  return r2(godzinyPelnegoEtatu(u.rok, miesiac) * (u.etat ?? 1));
}

function rozlicz(u: UstawieniaStawki, miesiac: number, brutto: number, godziny: number): MiesiacStawki {
  let wyrownanie = 0, ponizejMinimum = false;
  const stawka = godziny ? r2(brutto / godziny) : 0;
  if (u.umowa === 'uop') {
    const min = r2(placaMinimalna(u.rok) * (u.etat ?? 1));
    if (brutto < min - 0.004) wyrownanie = r2(min - brutto);
  } else if (stawka < stawkaGodzinowaMin(u.rok) - 0.004) ponizejMinimum = true;
  const b = r2(brutto + wyrownanie);
  let netto: number, koszt: number;
  if (u.umowa === 'uop') {
    const m = obliczMiesiac({ rok: u.rok, brutto: b, pit2: 300, zwolnienie: u.mlodzi ? 'mlodzi' : 'brak', ppk: !!u.ppk, ppkPracownik: 0.02, ppkPracodawca: 0.015, etat: u.etat ?? 1 });
    netto = m.netto; koszt = m.kosztPracodawcy;
  } else {
    const z = obliczZlecenie({ rok: u.rok, brutto: b, sytuacja: 'brak', chorobowe: !!u.chorobowe, ulgaMlodych: !!u.mlodzi });
    netto = z.netto; koszt = z.kosztZleceniodawcy;
  }
  return { miesiac, godziny, brutto: b, stawka, wyrownanie, netto, nettoZaGodzine: godziny ? r2(netto / godziny) : 0, koszt, ponizejMinimum };
}

/** Stawka za godzinę → wypłata w każdym miesiącu roku (liczba godzin zmienia się co miesiąc). */
export function zGodzinowej(stawka: number, u: UstawieniaStawki): MiesiacStawki[] {
  return Array.from({ length: 12 }, (_, i) => {
    const g = godzinyWMiesiacu(u, i + 1);
    return rozlicz(u, i + 1, r2(stawka * g), g);
  });
}

/** Stała pensja miesięczna → ile wychodzi za godzinę w każdym miesiącu. */
export function zMiesiecznej(pensja: number, u: UstawieniaStawki): MiesiacStawki[] {
  return Array.from({ length: 12 }, (_, i) => rozlicz(u, i + 1, pensja, godzinyWMiesiacu(u, i + 1)));
}

export function podsumujRok(m: MiesiacStawki[]) {
  const s = (k: keyof MiesiacStawki) => r2(m.reduce((a, x) => a + (x[k] as number), 0));
  const godziny = s('godziny'), brutto = s('brutto'), netto = s('netto');
  return { godziny, brutto, netto, koszt: s('koszt'), wyrownanie: s('wyrownanie'), stawka: godziny ? r2(brutto / godziny) : 0, nettoZaGodzine: godziny ? r2(netto / godziny) : 0 };
}
