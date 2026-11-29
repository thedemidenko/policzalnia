// Podatek od spadków i darowizn – ustawa z 28.07.1983 (tekst jednolity Dz.U. 2026 poz. 478):
// art. 4a – zwolnienie najbliższej rodziny (małżonek, zstępni, wstępni, pasierb, rodzeństwo, ojczym, macocha) po zgłoszeniu
// w 6 miesięcy (SD-Z2; bez zgłoszenia przy akcie notarialnym albo wartości do kwoty wolnej I grupy), inaczej jak I grupa;
// art. 9 ust. 1 – kwoty wolne: I 36 120 zł, II 27 090 zł, III 5733 zł; ust. 2 – sumowanie nabyć od tej samej osoby z roku
// nabycia i 5 lat wstecz, z potrąceniem podatku zapłaconego wcześniej; art. 14 – grupy; art. 15 ust. 1 – skale (progi
// 10 278 zł i 20 556 zł), ust. 2 – zasiedzenie 7%, ust. 4 – 20% przy darowiźnie ujawnionej dopiero w toku kontroli.
// Podstawę i podatek zaokrągla się do pełnych złotych (art. 63 Ordynacji podatkowej).
export type Grupa = 'zero' | 'I' | 'II' | 'III';

export const KWOTY_WOLNE: Record<Exclude<Grupa, 'zero'>, number> = { I: 36120, II: 27090, III: 5733 };
// stawki i kwoty stałe dokładnie jak w tabeli art. 15 ust. 1 (np. 308,30 zł, a nie 3% × 10 278 = 308,34 zł)
const SKALE: Record<Exclude<Grupa, 'zero'>, { stawki: [number, number, number]; stale: [number, number] }> = {
  I: { stawki: [0.03, 0.05, 0.07], stale: [308.3, 822.2] },
  II: { stawki: [0.07, 0.09, 0.12], stale: [719.5, 1644.5] },
  III: { stawki: [0.12, 0.16, 0.2], stale: [1233.4, 2877.9] },
};
export const PROGI = [10278, 20556];

/** Podatek według skali od nadwyżki ponad kwotę wolną (art. 15 ust. 1). */
export function podatekZeSkali(grupa: Exclude<Grupa, 'zero'>, nadwyzka: number): number {
  const { stawki: [a, b, c], stale: [s1, s2] } = SKALE[grupa], [p1, p2] = PROGI, n = Math.max(0, nadwyzka);
  const p = n <= p1 ? n * a : n <= p2 ? s1 + (n - p1) * b : s2 + (n - p2) * c;
  return Math.round(p * 100) / 100;
}

export interface DaneDarowizny {
  grupa: Grupa;
  /** czysta wartość nabycia (wartość rynkowa minus długi i ciężary) */
  wartosc: number;
  /** wartość nabyta wcześniej od tej samej osoby w roku nabycia i 5 latach wstecz */
  wczesniej?: number;
  /** podatek zapłacony od tych wcześniejszych nabyć */
  podatekWczesniej?: number;
  /** grupa zerowa: czy zgłoszono nabycie w terminie (albo nie było takiego obowiązku) */
  zgloszenie?: boolean;
  /** darowizna ujawniona dopiero w toku kontroli lub postępowania – stawka 20% */
  sankcja?: boolean;
}

export interface WynikDarowizny {
  zwolniona: boolean;
  /** grupa, według której liczono (zerowa bez zgłoszenia → I) */
  grupaLiczona: Exclude<Grupa, 'zero'> | null;
  podstawa: number;
  kwotaWolna: number;
  nadwyzka: number;
  podatek: number;
  /** efektywna stawka od wartości nabycia */
  stawka: number;
}

export function obliczDarowizne(x: DaneDarowizny): WynikDarowizny {
  const podstawa = Math.round(Math.max(0, x.wartosc) + Math.max(0, x.wczesniej ?? 0));
  if (x.sankcja) {
    const podatek = Math.round(Math.max(0, x.wartosc) * 0.2);
    return { zwolniona: false, grupaLiczona: null, podstawa: Math.round(x.wartosc), kwotaWolna: 0, nadwyzka: Math.round(x.wartosc), podatek, stawka: 20 };
  }
  if (x.grupa === 'zero' && x.zgloszenie !== false) {
    return { zwolniona: true, grupaLiczona: null, podstawa, kwotaWolna: 0, nadwyzka: 0, podatek: 0, stawka: 0 };
  }
  const g: Exclude<Grupa, 'zero'> = x.grupa === 'zero' ? 'I' : x.grupa;
  const kwotaWolna = KWOTY_WOLNE[g];
  const nadwyzka = Math.max(0, podstawa - kwotaWolna);
  const podatek = Math.max(0, Math.round(podatekZeSkali(g, nadwyzka) - Math.max(0, x.podatekWczesniej ?? 0)));
  return { zwolniona: false, grupaLiczona: g, podstawa, kwotaWolna, nadwyzka, podatek, stawka: x.wartosc > 0 ? Math.round((podatek / x.wartosc) * 1000) / 10 : 0 };
}
