// Okres wypowiedzenia umowy o pracę – Kodeks pracy (tekst jednolity Dz.U. 2026 poz. 1245):
// art. 34 (okres próbny: 3 dni robocze / 1 tydzień / 2 tygodnie), art. 36 § 1 (2 tygodnie / 1 miesiąc / 3 miesiące wg okresu
// zatrudnienia u danego pracodawcy), § 5 (odpowiedzialność materialna: 1 miesiąc / 3 miesiące), art. 30 § 2¹ (okres w tygodniach
// kończy się w sobotę, w miesiącach – ostatniego dnia miesiąca), art. 36¹ (skrócenie 3 miesięcy do 1 miesiąca), art. 37 (dni na
// poszukiwanie pracy). Okres tygodniowy biegnie od pierwszej niedzieli po doręczeniu; „dni robocze” = dni poza niedzielami
// i świętami. Staż osiągnięty w trakcie wypowiedzenia wydłuża okres (liczy się okres zatrudnienia do dnia rozwiązania umowy – SN).
import { czySwieto, dodajDni, dzienTygodnia } from './kalendarz';

export type Rodzaj = 'nieokreslony' | 'okreslony' | 'probny';
export type Probny = 'do2tyg' | 'ponad2tyg' | '3mies';
export type Okres = { typ: 'dni'; n: 3 } | { typ: 'tyg'; n: 1 | 2 } | { typ: 'mies'; n: 1 | 3 };

const pad = (n: number) => String(n).padStart(2, '0');
const iso = (r: number, m: number, d: number) => `${r}-${pad(m)}-${pad(d)}`;
const dniWMiesiacu = (r: number, m: number) => new Date(Date.UTC(r, m, 0)).getUTCDate();
/** Data przesunięta o n miesięcy (31 stycznia + 1 miesiąc = 28/29 lutego). */
export function dodajMiesiace(d: string, n: number): string {
  const [r, m, dz] = d.split('-').map(Number);
  const t = r * 12 + (m - 1) + n, R = Math.floor(t / 12), M = (t % 12) + 1;
  return iso(R, M, Math.min(dz, dniWMiesiacu(R, M)));
}
/** Czy w dniu `d` (włącznie) okres zatrudnienia od `start` wynosi co najmniej `mies` miesięcy. */
export const osiagniety = (start: string, d: string, mies: number) => dodajDni(dodajMiesiace(start, mies), -1) <= d;

/** Okres zatrudnienia w latach, miesiącach i dniach (od `start` do `d` włącznie). */
export function staz(start: string, d: string): { lata: number; miesiace: number; dni: number } {
  if (d < start) return { lata: 0, miesiace: 0, dni: 0 };
  let mies = 0;
  while (osiagniety(start, d, mies + 1)) mies++;
  const pelne = dodajMiesiace(start, mies);
  const dni = Math.round((Date.parse(d) - Date.parse(pelne)) / 864e5) + 1;
  return { lata: Math.floor(mies / 12), miesiace: mies % 12, dni };
}

export const nazwaOkresu = (o: Okres) =>
  o.typ === 'dni' ? '3 dni robocze' : o.typ === 'tyg' ? (o.n === 1 ? '1 tydzień' : '2 tygodnie') : o.n === 1 ? '1 miesiąc' : '3 miesiące';

/** Ostatni dzień okresu wypowiedzenia liczonego od doręczenia. */
export function koniecOkresu(doreczenie: string, o: Okres): string {
  if (o.typ === 'dni') {
    let d = doreczenie, k = 0;
    while (k < o.n) { d = dodajDni(d, 1); if (dzienTygodnia(d) !== 0 && !czySwieto(d)) k++; }
    return d;
  }
  if (o.typ === 'tyg') {
    let niedziela = dodajDni(doreczenie, 1);
    while (dzienTygodnia(niedziela) !== 0) niedziela = dodajDni(niedziela, 1);
    return dodajDni(niedziela, 7 * o.n - 1);
  }
  const [r, m] = doreczenie.split('-').map(Number);
  const t = r * 12 + (m - 1) + o.n, R = Math.floor(t / 12), M = (t % 12) + 1;
  return iso(R, M, dniWMiesiacu(R, M));
}

export interface DaneWypowiedzenia {
  rodzaj: Rodzaj;
  /** data rozpoczęcia pracy u tego pracodawcy */
  start: string;
  /** dzień doręczenia wypowiedzenia */
  doreczenie: string;
  kto: 'pracodawca' | 'pracownik';
  probny?: Probny;
  /** umowa z odpowiedzialnością materialną (art. 36 § 5) */
  materialna?: boolean;
  /** data końca umowy na czas określony lub okresu próbnego */
  koniecUmowy?: string;
  /** skrócenie 3 miesięcy do 1 miesiąca (art. 36¹ – upadłość, likwidacja, przyczyny niedotyczące pracownika) */
  skrocenie?: boolean;
}

export interface WynikWypowiedzenia {
  okres: Okres;
  nazwa: string;
  /** pierwszy dzień biegu okresu */
  poczatek: string;
  koniec: string;
  /** dzień rozwiązania umowy (z uwzględnieniem końca umowy terminowej i skrócenia) */
  rozwiazanie: string;
  /** okres wydłużony, bo pracownik osiągnął próg stażu w trakcie wypowiedzenia */
  wydluzony: boolean;
  /** umowa terminowa kończy się przed upływem wypowiedzenia */
  wczesniejKoniecUmowy: boolean;
  /** okres skrócony na podstawie art. 36¹ – za resztę należy się odszkodowanie */
  skrocony: boolean;
  /** dni wolne na poszukiwanie pracy (art. 37) */
  dniNaPoszukiwanie: number;
  stazDoreczenie: { lata: number; miesiace: number; dni: number };
  stazRozwiazanie: { lata: number; miesiace: number; dni: number };
}

function okresZeStazu(start: string, dzien: string, materialna: boolean): Okres {
  const o: Okres = osiagniety(start, dzien, 36) ? { typ: 'mies', n: 3 } : osiagniety(start, dzien, 6) ? { typ: 'mies', n: 1 } : { typ: 'tyg', n: 2 };
  if (!materialna) return o;
  return o.typ === 'tyg' ? { typ: 'mies', n: 1 } : { typ: 'mies', n: 3 };
}

export function obliczWypowiedzenie(x: DaneWypowiedzenia): WynikWypowiedzenia {
  let okres: Okres, wydluzony = false;
  if (x.rodzaj === 'probny') {
    okres = x.probny === 'do2tyg' ? { typ: 'dni', n: 3 } : x.probny === 'ponad2tyg' ? { typ: 'tyg', n: 1 } : { typ: 'tyg', n: 2 };
  } else {
    okres = okresZeStazu(x.start, x.doreczenie, !!x.materialna);
    // staż liczony do dnia rozwiązania umowy – jeśli w trakcie wypowiedzenia przekroczy próg, okres się wydłuża
    for (let i = 0; i < 3; i++) {
      const dalej = okresZeStazu(x.start, koniecOkresu(x.doreczenie, okres), !!x.materialna);
      if (dalej.typ === okres.typ && dalej.n === okres.n) break;
      okres = dalej; wydluzony = true;
    }
  }
  const koniec = koniecOkresu(x.doreczenie, okres);
  let poczatek = dodajDni(x.doreczenie, 1);
  if (okres.typ === 'tyg') while (dzienTygodnia(poczatek) !== 0) poczatek = dodajDni(poczatek, 1);
  if (okres.typ === 'mies') { const [r, m] = x.doreczenie.split('-').map(Number); poczatek = m === 12 ? iso(r + 1, 1, 1) : iso(r, m + 1, 1); }
  const skrocony = !!x.skrocenie && x.kto === 'pracodawca' && x.rodzaj !== 'probny' && okres.typ === 'mies' && okres.n === 3;
  let rozwiazanie = skrocony ? koniecOkresu(x.doreczenie, { typ: 'mies', n: 1 }) : koniec;
  const wczesniejKoniecUmowy = !!x.koniecUmowy && x.rodzaj !== 'nieokreslony' && x.koniecUmowy < rozwiazanie;
  if (wczesniejKoniecUmowy) rozwiazanie = x.koniecUmowy!;
  const dlugi = okres.typ === 'mies' || (okres.typ === 'tyg' && okres.n === 2);
  const dniNaPoszukiwanie = x.kto !== 'pracodawca' || !dlugi ? 0 : okres.typ === 'mies' && okres.n === 3 ? 3 : 2;
  return {
    okres, nazwa: nazwaOkresu(okres), poczatek, koniec, rozwiazanie, wydluzony, wczesniejKoniecUmowy, skrocony, dniNaPoszukiwanie,
    stazDoreczenie: staz(x.start, x.doreczenie), stazRozwiazanie: staz(x.start, rozwiazanie),
  };
}
