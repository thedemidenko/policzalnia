// Sprzedaż na Vinted, OLX, Allegro – DAC7 i PIT.
// Ustawa o wymianie informacji podatkowych z innymi państwami (t.j. Dz.U. 2025 poz. 1379, zm. Dz.U. 2026 poz. 347):
//   art. 75a ust. 1 pkt 24 lit. d (sprzedawca nie jest raportowany przy mniej niż 30 sprzedażach towarów i wynagrodzeniu
//   do 2000 euro), pkt 25 (wynagrodzenie = zapłata minus prowizje i opłaty platformy), ust. 5 (kurs NBP z pierwszego dnia
//   roboczego roku), art. 75b ust. 1 (raport do końca stycznia), art. 75g (kopia dla sprzedawcy w tym samym terminie).
// Ustawa o PIT (t.j. Dz.U. 2026 poz. 592): art. 10 ust. 1 pkt 8 lit. d (sprzedaż rzeczy przed upływem pół roku od końca
//   miesiąca nabycia), art. 24 ust. 6 (dochód = cena minus koszt nabycia i nakłady), art. 5a pkt 6 (działalność:
//   zarobkowa, zorganizowana, ciągła), art. 27 (skala 12/32%, kwota zmniejszająca 3600 zł).
// Prawo przedsiębiorców art. 5 – działalność nierejestrowana: przychód do 225% płacy minimalnej w kwartale
//   (2026: 10 813,50 zł, 2027: 11 137,50 zł); po przekroczeniu – wpis do CEIDG w 7 dni.
const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export type Rok = 2026 | 2027;
/** średni kurs EUR NBP z pierwszego dnia roboczego roku (2026: 2.01.2026, tabela 001/A/NBP/2026); 2027 – szacunek wg kursu z 16.12.2026 (244/A/NBP/2026) */
export const KURS_EUR: Record<Rok, number> = { 2026: 4.2156, 2027: 4.4677 };
export const KURS_PEWNY: Record<Rok, boolean> = { 2026: true, 2027: false };
export const PROG_EUR = 2000;
export const PROG_TRANSAKCJI = 30;
export const LIMIT_KWARTALNY: Record<Rok, number> = { 2026: 10813.5, 2027: 11137.5 };

export type Rodzaj = 'prywatne' | 'handel';
/** brak – brak innych dochodów (kwota wolna dostępna); etat – inne dochody w I progu; prog32 – inne dochody ponad 120 000 zł */
export type Inne = 'brak' | 'etat' | 'prog32';

export interface DaneSprzedazy {
  rok: Rok;
  /** liczba sprzedaży w roku na jednej platformie */
  transakcje: number;
  /** wypłaty z platformy w roku (po prowizjach) */
  wynagrodzenie: number;
  rodzaj: Rodzaj;
  /** prywatne: przychód z rzeczy sprzedanych przed upływem pół roku od końca miesiąca zakupu */
  przychodKrotko?: number;
  /** prywatne: ile te rzeczy kosztowały */
  kosztKrotko?: number;
  /** handel: koszty (zakup towaru, materiały, wysyłka, opakowania) w roku */
  koszty?: number;
  /** handel: najwyższy przychód w jednym kwartale */
  maxKwartal?: number;
  inne?: Inne;
}

export interface WynikSprzedazy {
  progZl: number;
  raport: boolean;
  powodRaportu: string;
  dochod: number;
  podatek: number;
  formularz: string | null;
  limitKwartal: number;
  /** handel: czy mieści się w działalności nierejestrowanej */
  nierejestrowana: boolean | null;
  opis: string;
}

export function podatekZeSkali(dochod: number, inne: Inne): number {
  const d = Math.max(0, dochod);
  if (inne === 'prog32') return Math.round(d * 0.32);
  if (inne === 'etat') return Math.round(d * 0.12);
  return Math.max(0, Math.round(d * 0.12 - 3600));
}

export function sprzedazOnline(x: DaneSprzedazy): WynikSprzedazy {
  const progZl = r2(PROG_EUR * KURS_EUR[x.rok]);
  const t = Math.max(0, Math.floor(x.transakcje));
  const w = Math.max(0, x.wynagrodzenie);
  const raport = t >= PROG_TRANSAKCJI || w > progZl;
  const powodRaportu = !raport
    ? `mniej niż ${PROG_TRANSAKCJI} sprzedaży i do ${progZl.toLocaleString('pl-PL')} zł`
    : t >= PROG_TRANSAKCJI && w > progZl ? 'oba progi przekroczone'
    : t >= PROG_TRANSAKCJI ? `co najmniej ${PROG_TRANSAKCJI} sprzedaży` : `ponad 2000 euro (${progZl.toLocaleString('pl-PL')} zł)`;
  const inne = x.inne ?? 'etat';
  const limitKwartal = LIMIT_KWARTALNY[x.rok];

  if (x.rodzaj === 'prywatne') {
    const dochod = r2(Math.max(0, (x.przychodKrotko ?? 0) - (x.kosztKrotko ?? 0)));
    const podatek = podatekZeSkali(dochod, inne);
    return {
      progZl, raport, powodRaportu, dochod, podatek, formularz: dochod > 0 ? 'PIT-36' : null, limitKwartal, nierejestrowana: null,
      opis: dochod > 0
        ? 'Zysk ze sprzedaży rzeczy przed upływem pół roku od końca miesiąca zakupu wykazujesz w PIT-36 (art. 10 ust. 1 pkt 8 lit. d).'
        : 'Sprzedaż własnych rzeczy po pół roku albo bez zysku – nie ma podatku ani zeznania, nawet gdy platforma przekaże dane fiskusowi.',
    };
  }
  const dochod = r2(Math.max(0, w - Math.max(0, x.koszty ?? 0)));
  const nierejestrowana = (x.maxKwartal ?? w / 4) <= limitKwartal;
  const podatek = podatekZeSkali(dochod, inne);
  return {
    progZl, raport, powodRaportu, dochod, podatek, formularz: nierejestrowana ? 'PIT-36' : 'firma (CEIDG)', limitKwartal, nierejestrowana,
    opis: nierejestrowana
      ? `Handel to działalność. Do ${limitKwartal.toLocaleString('pl-PL')} zł przychodu w kwartale możesz ją prowadzić bez firmy i bez ZUS – dochód wykazujesz w PIT-36.`
      : `Przekroczony limit działalności nierejestrowanej (${limitKwartal.toLocaleString('pl-PL')} zł w kwartale) – w 7 dni trzeba zarejestrować firmę w CEIDG.`,
  };
}
