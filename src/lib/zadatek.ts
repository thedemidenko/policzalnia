// Zadatek a zaliczka – Kodeks cywilny (t.j. Dz.U. 2026 poz. 795): art. 394 § 1 (zadatek: druga strona odstępuje
// i zachowuje zadatek albo żąda dwukrotności), § 2 (przy wykonaniu – zaliczenie na poczet świadczenia), § 3 (rozwiązanie
// umowy albo niewykonanie, za które odpowiadają obie strony lub żadna – zwrot zadatku); zaliczka – brak przepisu
// szczególnego, przy niewykonaniu umowy wzajemnej zwrot (art. 494 § 1) + odszkodowanie na zasadach ogólnych (art. 471).
// Ustawa deweloperska (t.j. Dz.U. 2026 poz. 880): art. 32 ust. 2 – opłata rezerwacyjna do 1% ceny,
// art. 34 – zwrot pojedynczy albo podwójny.

const r2 = (x: number) => Math.round(Math.round(x * 1e6) / 1e4) / 100;

export type Rodzaj = 'zadatek' | 'zaliczka';
export type Scenariusz = 'wykonana' | 'wina-kupujacego' | 'wina-sprzedajacego' | 'bez-winy';

export const OPLATA_REZERWACYJNA_MAKS = 0.01;

export interface Rozliczenie {
  kupujacyOdzyskuje: number; // ile wraca do wpłacającego
  sprzedajacyZatrzymuje: number; // ile zostaje u odbiorcy
  nadwyzka: number; // ile wpłacający dostaje ponad to, co wpłacił
  doZaplaty: number; // przy wykonaniu umowy – reszta ceny
  odszkodowanie: boolean; // czy można dochodzić odszkodowania na zasadach ogólnych
  podstawa: string;
  opis: string;
}

export function rozliczenie(rodzaj: Rodzaj, scenariusz: Scenariusz, kwota: number, cena = 0): Rozliczenie {
  const k = r2(Math.max(0, kwota));
  const baza = { kupujacyOdzyskuje: 0, sprzedajacyZatrzymuje: 0, nadwyzka: 0, doZaplaty: 0, odszkodowanie: false };
  if (scenariusz === 'wykonana') {
    const doZaplaty = r2(Math.max(0, cena - k));
    return {
      ...baza, doZaplaty, kupujacyOdzyskuje: r2(Math.max(0, k - cena)), sprzedajacyZatrzymuje: Math.min(k, Math.max(0, cena)),
      podstawa: rodzaj === 'zadatek' ? 'art. 394 § 2 KC' : 'umowa (zaliczka na poczet ceny)',
      opis: `${rodzaj === 'zadatek' ? 'Zadatek' : 'Zaliczka'} zalicza się na cenę – do zapłaty zostaje reszta.`,
    };
  }
  if (rodzaj === 'zaliczka') {
    return {
      ...baza, kupujacyOdzyskuje: k, odszkodowanie: scenariusz !== 'bez-winy',
      podstawa: 'art. 494 § 1 i art. 471 KC',
      opis: scenariusz === 'bez-winy'
        ? 'Zaliczka wraca w całości. Nikt nie płaci odszkodowania.'
        : `Zaliczka wraca w całości bez względu na winę. ${scenariusz === 'wina-kupujacego' ? 'Sprzedający' : 'Kupujący'} może dochodzić odszkodowania, ale musi udowodnić szkodę i jej wysokość.`,
    };
  }
  if (scenariusz === 'wina-kupujacego') {
    return { ...baza, sprzedajacyZatrzymuje: k, podstawa: 'art. 394 § 1 KC', opis: 'Sprzedający może odstąpić od umowy bez dodatkowego terminu i zachować cały zadatek – bez dowodzenia szkody.' };
  }
  if (scenariusz === 'wina-sprzedajacego') {
    return { ...baza, kupujacyOdzyskuje: r2(2 * k), nadwyzka: k, podstawa: 'art. 394 § 1 KC', opis: 'Kupujący może odstąpić i żądać dwukrotności zadatku. Zamiast tego może też żądać wykonania umowy albo odszkodowania na zasadach ogólnych.' };
  }
  return { ...baza, kupujacyOdzyskuje: k, podstawa: 'art. 394 § 3 KC', opis: 'Przy rozwiązaniu umowy albo gdy winne są obie strony lub żadna – zadatek wraca w pojedynczej wysokości.' };
}

/** Udział wpłaty w cenie (%). */
export const procentCeny = (kwota: number, cena: number) => (cena > 0 ? r2((kwota / cena) * 100) : 0);

/** Maksymalna opłata rezerwacyjna u dewelopera (art. 32 ust. 2 ustawy deweloperskiej). */
export const oplataRezerwacyjnaMaks = (cena: number) => r2(Math.max(0, cena) * OPLATA_REZERWACYJNA_MAKS);
