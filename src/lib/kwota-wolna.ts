// Kwota wolna od podatku (art. 27 ust. 1 ustawy o PIT, t.j. Dz.U. 2026 poz. 592): skala 12% minus 3600 zł do 120 000 zł,
// powyżej 10 800 zł + 32% nadwyżki. 30 000 zł = 3600 zł / 12%. Pomniejszenie zaliczek – art. 31b (PIT-2: 1/12, 1/24, 1/36,
// najwyżej 3 płatników; organ rentowy z urzędu 1/12).
import { obliczRok } from './wynagrodzenie';

export const KWOTA_WOLNA = 30000;
export const KWOTA_ZMNIEJSZAJACA = 3600;
export const PROG = 120000;
export const ZMNIEJSZENIE_MIES = KWOTA_ZMNIEJSZAJACA / 12; // 300 zł
const zl = (n: number) => Math.round(n); // podstawa i podatek zaokrągla się do pełnych złotych (art. 63 Ordynacji)

/** podatek według skali od rocznego dochodu (po odliczeniu składek społecznych) */
export function podatekSkala(dochod: number): number {
  const p = zl(Math.max(0, dochod));
  if (p <= PROG) return Math.max(0, zl(p * 0.12 - KWOTA_ZMNIEJSZAJACA));
  return zl(PROG * 0.12 - KWOTA_ZMNIEJSZAJACA + (p - PROG) * 0.32);
}

/** o ile kwota wolna obniża roczny podatek: 12% dochodu, najwyżej 3600 zł */
export const efektKwotyWolnej = (dochod: number) => Math.min(KWOTA_ZMNIEJSZAJACA, zl(Math.max(0, dochod) * 0.12));

/** emerytura lub renta: ZUS pobiera 12% minus 300 zł (z urzędu), zdrowotna 9% od brutto nie obniża podatku */
export function emerytura(bruttoMies: number, pomniejszenie = ZMNIEJSZENIE_MIES) {
  const b = Math.max(0, bruttoMies);
  const zaliczka = Math.max(0, zl(b * 0.12 - pomniejszenie));
  const zdrowotna = Math.round(b * 0.09 * 100) / 100;
  const podatekRoczny = podatekSkala(b * 12);
  return { zaliczka, zdrowotna, netto: Math.round((b - zaliczka - zdrowotna) * 100) / 100, podatekRoczny, zaliczkiRok: zaliczka * 12 };
}

/** wspólne rozliczenie małżonków (art. 6 ust. 2): podwójny podatek od połowy sumy dochodów */
export function wspolneRozliczenie(dochod1: number, dochod2: number) {
  const odrebnie = podatekSkala(dochod1) + podatekSkala(dochod2);
  const wspolnie = 2 * podatekSkala((Math.max(0, dochod1) + Math.max(0, dochod2)) / 2);
  return { odrebnie, wspolnie, zysk: odrebnie - wspolnie };
}

/** najwyższa pensja brutto (pełne zł), przy której pracownik nie płaci PIT za rok (KUP 250 zł, bez ulg) */
export function pensjaBezPodatku(rok: number): number {
  let lo = 0, hi = 10000;
  while (hi - lo > 1) {
    const m = Math.floor((lo + hi) / 2);
    if (obliczRok({ rok, brutto: m, pit2: 300 }).pit37.podatek > 0) hi = m; else lo = m;
  }
  return lo;
}

/** pensja na etacie: podatek roczny, efekt kwoty wolnej i miesięczna zaliczka z PIT-2 i bez */
export function etat(rok: number, bruttoMies: number, pit2 = ZMNIEJSZENIE_MIES, mlody = false) {
  const z = mlody ? ('mlodzi' as const) : ('brak' as const);
  const a = obliczRok({ rok, brutto: bruttoMies, pit2, zwolnienie: z });
  const bez = obliczRok({ rok, brutto: bruttoMies, pit2: 0, zwolnienie: z });
  const dochod = a.pit37.dochod;
  return {
    dochod,
    podatek: a.pit37.podatek,
    efekt: efektKwotyWolnej(dochod),
    zaliczkaStyczen: a.miesiace[0].zaliczka,
    zaliczkaBezPit2: bez.miesiace[0].zaliczka,
    nettoStyczen: a.miesiace[0].netto,
    roznicaZeznanie: a.pit37.roznica,
  };
}
