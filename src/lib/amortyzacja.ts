// Amortyzacja podatkowa środków trwałych – ustawa o PIT (Dz.U. 2026 poz. 592):
// art. 22d ust. 1 – wartość do 10 000 zł można zaliczyć do kosztów jednorazowo; art. 22h ust. 1 pkt 1 – odpisy od miesiąca
// po wprowadzeniu do ewidencji; art. 22i + Wykaz rocznych stawek (załącznik nr 1) – metoda liniowa; art. 22k ust. 1 –
// degresywna (grupy 3–6 i 8 oraz środki transportu bez samochodów osobowych): stawka × 2,0 od wartości netto, z przejściem
// na liniową, gdy ta daje więcej; art. 22k ust. 7 i 12 – jednorazowa de minimis do 50 000 euro (kurs NBP z 1. dnia roboczego
// października roku poprzedniego, zaokrąglony do 1000 zł); art. 23 ust. 1 pkt 4 – odpisy od samochodu osobowego są kosztem
// tylko do wartości 225 000 zł (elektryczny, wodorowy), 150 000 zł (emisja CO2 < 50 g/km) albo 100 000 zł (≥ 50 g/km).
const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export const LIMIT_DE_MINIMIS: Record<number, number> = { 2026: 213000, 2027: 219000 };
export const LIMITY_AUTA = { elektryczny: 225000, niskoemisyjny: 150000, spalinowy: 100000 } as const;
export type Auto = keyof typeof LIMITY_AUTA;
export type Metoda = 'liniowa' | 'degresywna' | 'jednorazowa';

export const RODZAJE = [
  { id: 'komputer', nazwa: 'komputer, laptop, serwer (KŚT 487)', stawka: 30, degresywna: true },
  { id: 'telefon', nazwa: 'telefon komórkowy (KŚT 629)', stawka: 20, degresywna: true },
  { id: 'osobowy', nazwa: 'samochód osobowy (KŚT 741)', stawka: 20, degresywna: false },
  { id: 'ciezarowy', nazwa: 'samochód ciężarowy i dostawczy (KŚT 742)', stawka: 20, degresywna: true },
  { id: 'maszyny', nazwa: 'maszyny i urządzenia ogólnego zastosowania (grupa 4)', stawka: 10, degresywna: true },
  { id: 'wyposazenie', nazwa: 'meble, narzędzia, wyposażenie (grupa 8)', stawka: 20, degresywna: true },
  { id: 'lokal', nazwa: 'budynek lub lokal niemieszkalny (KŚT 1)', stawka: 2.5, degresywna: false },
] as const;

export interface DaneAmortyzacji {
  wartosc: number;
  /** roczna stawka w % */
  stawka: number;
  metoda: Metoda;
  /** miesiąc (1–12) i rok wprowadzenia do ewidencji */
  miesiac: number;
  rok: number;
  /** samochód osobowy – limit wartości dla kosztów */
  auto?: Auto;
}

export interface RokAmortyzacji { rok: number; odpis: number; koszt: number; umorzenie: number; netto: number }
export interface WynikAmortyzacji {
  harmonogram: RokAmortyzacji[];
  /** odpis miesięczny w pierwszym roku */
  miesiecznie: number;
  /** część odpisów, która jest kosztem (samochód osobowy) */
  udzialKosztow: number;
  sumaKosztow: number;
  /** jednorazowo: część ponad limit de minimis amortyzowana liniowo od następnego roku */
  ponadLimit: number;
}

export function obliczAmortyzacje(x: DaneAmortyzacji): WynikAmortyzacji {
  const W = r2(Math.max(0, x.wartosc)), s = Math.max(0, x.stawka) / 100;
  const udzialKosztow = x.auto ? Math.min(1, LIMITY_AUTA[x.auto] / Math.max(W, 1)) : 1;
  const harmonogram: RokAmortyzacji[] = [];
  let umorzenie = 0, rok = x.rok, ponadLimit = 0, miesiecznie = 0, liniowa = x.metoda === 'liniowa';
  const dodaj = (odpis: number) => {
    odpis = r2(Math.min(odpis, W - umorzenie));
    umorzenie = r2(umorzenie + odpis);
    harmonogram.push({ rok, odpis, koszt: r2(odpis * udzialKosztow), umorzenie, netto: r2(W - umorzenie) });
    rok++;
  };
  if (W <= 0 || s <= 0) return { harmonogram, miesiecznie: 0, udzialKosztow, sumaKosztow: 0, ponadLimit: 0 };

  if (x.metoda === 'jednorazowa') {
    const limit = W <= 10000 ? W : LIMIT_DE_MINIMIS[x.rok] ?? LIMIT_DE_MINIMIS[2027];
    ponadLimit = r2(Math.max(0, W - limit));
    miesiecznie = r2(Math.min(W, limit));
    dodaj(Math.min(W, limit));
    liniowa = true;
  } else {
    // pierwszy rok: od miesiąca po wprowadzeniu
    const mies = 12 - Math.min(12, Math.max(1, Math.round(x.miesiac)));
    const roczna = liniowa ? W * s : W * s * 2;
    miesiecznie = r2(roczna / 12);
    // wprowadzenie w grudniu – pierwszy odpis dopiero w styczniu następnego roku
    if (mies > 0) dodaj(r2((roczna * mies) / 12)); else rok++;
  }
  for (let i = 0; i < 200 && umorzenie < W - 0.004; i++) {
    if (!liniowa) {
      const degresywnie = r2((W - umorzenie) * s * 2);
      if (degresywnie >= r2(W * s)) { dodaj(degresywnie); continue; }
      liniowa = true;
    }
    dodaj(r2(W * s));
  }
  return { harmonogram, miesiecznie, udzialKosztow, sumaKosztow: r2(harmonogram.reduce((a, q) => a + q.koszt, 0)), ponadLimit };
}
