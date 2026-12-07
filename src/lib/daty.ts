// Kalkulator dat: różnica między datami, dodawanie dni/tygodni/miesięcy/lat, termin według Kodeksu cywilnego,
// wiek i informacje o dacie. Kodeks cywilny (t.j. Dz.U. 2026 poz. 795):
// art. 111 – termin w dniach kończy się z upływem ostatniego dnia, bez dnia zdarzenia;
// art. 112 – termin w tygodniach, miesiącach, latach kończy się w dniu, który nazwą lub datą odpowiada początkowemu,
//   a gdy takiego dnia w miesiącu nie ma – w ostatnim dniu miesiąca; wiek – termin upływa z początkiem ostatniego dnia;
// art. 114 – gdy ciągłość nie jest wymagana: miesiąc = 30 dni, rok = 365 dni;
// art. 115 – koniec terminu w sobotę lub dzień ustawowo wolny → następny dzień, który nie jest wolny ani sobotą.
import { czySwieto, dodajDni, dzienTygodnia, terminRoboczy } from './kalendarz';
import { zakres } from './dni-robocze';

const DZIEN = 86_400_000;
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const pad = (n: number) => String(n).padStart(2, '0');
const t = (iso: string) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));
export const poprawna = (iso: string) => ISO.test(iso) && new Date(t(iso)).toISOString().slice(0, 10) === iso;
export const dniWMiesiacu = (rok: number, mies: number) => new Date(Date.UTC(rok, mies, 0)).getUTCDate();
const zlozenie = (r: number, m: number, d: number) => `${r}-${pad(m)}-${pad(d)}`;

/** różnica w dniach (do − od) */
export const dniMiedzy = (od: string, doD: string) => Math.round((t(doD) - t(od)) / DZIEN);

/** różnica kalendarzowa w latach, miesiącach i dniach (od ≤ do): pełne miesiące liczone jak w art. 112 KC
 *  (31 stycznia + 1 miesiąc = ostatni dzień lutego), reszta w dniach */
export function lataMiesiaceDni(od: string, doD: string) {
  let m = (+doD.slice(0, 4) - +od.slice(0, 4)) * 12 + (+doD.slice(5, 7) - +od.slice(5, 7));
  if (dodajMiesiace(od, m) > doD) m--;
  return { lata: Math.floor(m / 12), miesiace: m % 12, dni: dniMiedzy(dodajMiesiace(od, m), doD) };
}

/** dodanie miesięcy z zasadą art. 112 KC: brak takiego dnia → ostatni dzień miesiąca */
export function dodajMiesiace(iso: string, n: number): string {
  const r = +iso.slice(0, 4), m = +iso.slice(5, 7), d = +iso.slice(8, 10);
  const idx = r * 12 + (m - 1) + n;
  const nr = Math.floor(idx / 12), nm = (idx % 12 + 12) % 12 + 1;
  return zlozenie(nr, nm, Math.min(d, dniWMiesiacu(nr, nm)));
}

export type Jednostka = 'dni' | 'tygodnie' | 'miesiace' | 'lata';

export function dodaj(iso: string, n: number, j: Jednostka): string {
  if (j === 'dni') return dodajDni(iso, n);
  if (j === 'tygodnie') return dodajDni(iso, 7 * n);
  if (j === 'miesiace') return dodajMiesiace(iso, n);
  return dodajMiesiace(iso, 12 * n);
}

export interface Roznica {
  dni: number;
  /** z dniem początkowym i końcowym (dni + 1) */
  dniWlacznie: number;
  tygodnie: number; resztaDni: number;
  lata: number; miesiace: number; dniKal: number;
  /** łączna liczba pełnych miesięcy */
  pelneMiesiace: number;
  robocze: number; soboty: number; niedziele: number; swieta: number;
  godziny: number;
  /** dni robocze liczymy tylko dla zakresu do 20 lat */
  bezRoboczych: boolean;
}

/** różnica między datami (kolejność dowolna); robocze/weekendy/święta – w zakresie od–do włącznie */
export function roznica(a: string, b: string): Roznica {
  const [od, doD] = a <= b ? [a, b] : [b, a];
  const dni = dniMiedzy(od, doD);
  const k = lataMiesiaceDni(od, doD);
  const z = zakres(od, doD);
  return {
    dni, dniWlacznie: dni + 1, tygodnie: Math.floor(dni / 7), resztaDni: dni % 7,
    lata: k.lata, miesiace: k.miesiace, dniKal: k.dni, pelneMiesiace: k.lata * 12 + k.miesiace,
    robocze: z.dniRobocze, soboty: z.soboty, niedziele: z.niedziele, swieta: z.swieta.length,
    godziny: dni * 24, bezRoboczych: !!z.blad,
  };
}

export interface Termin {
  /** koniec terminu wg art. 111/112 (albo 114) */
  koniec: string;
  /** koniec po przesunięciu z art. 115 (gdy wypada w sobotę lub dzień wolny) */
  koniecRoboczy: string;
  przesuniety: boolean;
  /** czy użyto końca miesiąca (art. 112 – brak odpowiadającego dnia) */
  koniecMiesiaca: boolean;
}

/**
 * termin od zdarzenia: n jednostek; ciagly=false – art. 114 (miesiąc 30 dni, rok 365 dni);
 * dni liczone bez dnia zdarzenia (art. 111 § 2), tygodnie/miesiące/lata – dzień odpowiadający nazwą lub datą (art. 112)
 */
export function terminKc(zdarzenie: string, n: number, j: Jednostka, ciagly = true): Termin {
  let koniec: string, koniecMiesiaca = false;
  if (!ciagly && (j === 'miesiace' || j === 'lata')) koniec = dodajDni(zdarzenie, n * (j === 'miesiace' ? 30 : 365));
  else {
    koniec = dodaj(zdarzenie, n, j);
    if (j === 'miesiace' || j === 'lata') koniecMiesiaca = +koniec.slice(8, 10) < +zdarzenie.slice(8, 10);
  }
  const koniecRoboczy = terminRoboczy(koniec);
  return { koniec, koniecRoboczy, przesuniety: koniecRoboczy !== koniec, koniecMiesiaca };
}

/** wiek na dany dzień; urodziny 29 lutego w roku nieprzestępnym – 28 lutego (art. 112 KC) */
export function wiek(urodzenie: string, naDzien: string) {
  const k = lataMiesiaceDni(urodzenie, naDzien);
  const dni = dniMiedzy(urodzenie, naDzien);
  let nast = dodajMiesiace(urodzenie, 12 * (k.lata + 1));
  const teraz = dodajMiesiace(urodzenie, 12 * k.lata);
  const dzisUrodziny = teraz === naDzien;
  if (dzisUrodziny) nast = naDzien;
  return { ...k, dniZycia: dni, tygodnie: Math.floor(dni / 7), miesiaceZycia: k.lata * 12 + k.miesiace, nastepne: nast, zaIleDni: dniMiedzy(naDzien, nast), dzisUrodziny };
}

/** dzień ukończenia n lat – z początkiem dnia urodzin (art. 112 zd. 2 KC) */
export const ukonczenie = (urodzenie: string, lat: number) => dodajMiesiace(urodzenie, 12 * lat);

/** numer tygodnia ISO 8601 (tydzień od poniedziałku, 1. tydzień zawiera 4 stycznia) */
export function tydzienIso(iso: string): { rok: number; tydzien: number } {
  const d = new Date(t(iso));
  const dzien = (d.getUTCDay() + 6) % 7; // 0 = poniedziałek
  d.setUTCDate(d.getUTCDate() - dzien + 3); // czwartek tego tygodnia
  const rok = d.getUTCFullYear();
  const pierwszy = Date.UTC(rok, 0, 4);
  const p = new Date(pierwszy);
  const czw1 = pierwszy - ((p.getUTCDay() + 6) % 7) * DZIEN + 3 * DZIEN;
  return { rok, tydzien: 1 + Math.round((d.getTime() - czw1) / (7 * DZIEN)) };
}

export function oDacie(iso: string) {
  const r = +iso.slice(0, 4);
  const przestepny = (r % 4 === 0 && r % 100 !== 0) || r % 400 === 0;
  return {
    dzienTygodnia: dzienTygodnia(iso),
    dzienRoku: dniMiedzy(`${r}-01-01`, iso) + 1,
    dniDoKonca: dniMiedzy(iso, `${r}-12-31`),
    tydzien: tydzienIso(iso),
    kwartal: Math.ceil(+iso.slice(5, 7) / 3),
    swieto: czySwieto(iso),
    przestepny,
  };
}
