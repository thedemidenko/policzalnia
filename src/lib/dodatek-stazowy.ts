// Dodatek stażowy (za wieloletnią pracę / za wysługę lat) – procent wynagrodzenia zasadniczego.
// Samorząd: ustawa o pracownikach samorządowych art. 38 ust. 1 i 5 + rozporządzenie RM w sprawie wynagradzania
//   pracowników samorządowych § 7 (wypłata od 1. dnia miesiąca po nabyciu prawa; także za dni z zasiłkiem chorobowym/opiekuńczym).
// Urzędy państwowe: ustawa o pracownikach urzędów państwowych art. 22. Służba cywilna: ustawa o służbie cywilnej art. 90.
//   Wszędzie: po 5 latach 5%, +1% za każdy rok, najwyżej 20%.
// Nauczyciele: Karta Nauczyciela art. 33 – 1% za każdy rok pracy, poczynając od 4. roku pracy, najwyżej 20%.
// Sektor prywatny: brak w Kodeksie pracy – tylko z regulaminu, układu lub umowy (tryb „własne zasady”).
// Do stażu od 2026 r. wlicza się też m.in. zlecenia i działalność (KP art. 302¹) – przez odesłania w ustawach.
import { r2 } from './format';
import { obliczMiesiac } from './wynagrodzenie';

export type GrupaStazowa = 'samorzad' | 'urzad' | 'sluzba' | 'nauczyciel' | 'wlasne';

export interface Zasady {
  /** od ilu pełnych lat stażu przysługuje dodatek */
  odLat: number;
  /** procent przy pierwszym progu */
  start: number;
  /** wzrost za każdy kolejny rok */
  krok: number;
  maks: number;
}

export const ZASADY: Record<Exclude<GrupaStazowa, 'wlasne'>, Zasady> = {
  samorzad: { odLat: 5, start: 5, krok: 1, maks: 20 },
  urzad: { odLat: 5, start: 5, krok: 1, maks: 20 },
  sluzba: { odLat: 5, start: 5, krok: 1, maks: 20 },
  // 1% za każdy rok pracy od 4. roku pracy – po 3 pełnych latach 3%
  nauczyciel: { odLat: 3, start: 3, krok: 1, maks: 20 },
};

export const procentStazowy = (lata: number, z: Zasady) =>
  lata < z.odLat ? 0 : Math.min(z.maks, r2(z.start + (Math.floor(lata) - z.odLat) * z.krok));

export interface DaneStazowe {
  grupa: GrupaStazowa;
  zasadnicze: number;
  /** pełne lata i miesiące stażu na dziś */
  lata: number;
  miesiace?: number;
  wlasne?: Zasady;
  rok?: number;
}

export interface WynikStazowy {
  procent: number;
  dodatek: number;
  rocznie: number;
  /** o ile rośnie pensja na rękę (szacunek przy samym wynagrodzeniu zasadniczym) */
  netto: number;
  nastepny: { zaMiesiecy: number; procent: number; dodatek: number } | null;
  /** za ile miesięcy stawka maksymalna (0 – już jest) */
  maksZaMiesiecy: number;
  zasady: Zasady;
}

export function obliczDodatekStazowy(x: DaneStazowe): WynikStazowy {
  const z = x.grupa === 'wlasne' ? (x.wlasne ?? { odLat: 3, start: 3, krok: 1, maks: 20 }) : ZASADY[x.grupa];
  const lata = Math.max(0, Math.floor(x.lata)), mies = Math.min(11, Math.max(0, Math.floor(x.miesiace ?? 0)));
  const procent = procentStazowy(lata, z);
  const dodatek = r2(x.zasadnicze * procent / 100);
  const rok = x.rok ?? 2027;
  const n = (b: number) => obliczMiesiac({ rok, brutto: b, pit2: 300 }).netto;
  const netto = x.zasadnicze > 0 && dodatek > 0 ? r2(n(x.zasadnicze + dodatek) - n(x.zasadnicze)) : 0;
  let nastepny: WynikStazowy['nastepny'] = null;
  for (let l = lata + 1; l <= lata + 60; l++) {
    const p = procentStazowy(l, z);
    if (p > procent) { nastepny = { zaMiesiecy: (l - lata) * 12 - mies, procent: p, dodatek: r2(x.zasadnicze * p / 100) }; break; }
  }
  const lataMaks = z.krok > 0 ? z.odLat + Math.ceil((z.maks - z.start) / z.krok) : z.odLat;
  const maksZaMiesiecy = procent >= z.maks ? 0 : Math.max(0, (lataMaks - lata) * 12 - mies);
  return { procent, dodatek, rocznie: r2(dodatek * 12), netto, nastepny, maksZaMiesiecy, zasady: z };
}
