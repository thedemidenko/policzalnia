// Kalkulator procentowy – czysta matematyka: procent z liczby, udział, liczba z procentu, zmiana procentowa,
// dodawanie/odejmowanie procentu (i cofanie zmiany), seria zmian, punkty procentowe. Plus parser „szybkiego pola”.

export type TrybP = 'z' | 'jaki' | 'calosc' | 'zmiana' | 'plusminus' | 'seria' | 'pp';

/** p% z liczby */
export const procentZ = (p: number, liczba: number) => (p / 100) * liczba;
/** jakim procentem a jest b (a z b) */
export const jakiProcent = (czesc: number, calosc: number) => (calosc === 0 ? NaN : (czesc / calosc) * 100);
/** liczba, której p% wynosi czesc */
export const calosc = (czesc: number, p: number) => (p === 0 ? NaN : (czesc * 100) / p);
/** zmiana procentowa z a do b */
export const zmiana = (a: number, b: number) => (a === 0 ? NaN : ((b - a) / Math.abs(a)) * 100);
/** ile procent trzeba zmienić wynik, żeby wrócić do wartości wyjściowej (np. −20% → +25%) */
export const odrobienie = (p: number) => (p <= -100 ? NaN : (1 / (1 + p / 100) - 1) * 100);
/** liczba po zmianie o p% (p ujemne = obniżka) */
export const poZmianie = (liczba: number, p: number) => liczba * (1 + p / 100);
/** liczba przed zmianą o p% (np. cena przed rabatem) */
export const przedZmiana = (wynik: number, p: number) => (p <= -100 ? NaN : wynik / (1 + p / 100));

/** seria zmian po kolei – łączna zmiana w % i wynik */
export function seria(start: number, zmiany: number[]) {
  const mnoznik = zmiany.reduce((m, p) => m * (1 + p / 100), 1);
  return { wynik: start * mnoznik, laczna: (mnoznik - 1) * 100, suma: zmiany.reduce((s, p) => s + p, 0) };
}

/** punkty procentowe i zmiana procentowa między dwoma wskaźnikami w % */
export const punktyProcentowe = (a: number, b: number) => ({ pp: b - a, proc: zmiana(a, b) });

/** lista zmian „−20, -10; +5%” → [-20, -10, 5] */
export function listaZmian(t: string): number[] {
  return (t.replace(/[−–]/g, '-').match(/[+-]?\s*\d+(?:[.,]\d+)?/g) ?? []).map((x) => parseFloat(x.replace(/\s/g, '').replace(',', '.')));
}

const N = String.raw`([+-]?\d+(?:[.,]\d+)?)`;
const num = (s: string) => parseFloat(s.replace(',', '.'));

/** Szybkie pole: „15% z 200”, „30 z 120”, „30 to 15%”, „80 → 100”, „200 + 23%”, „5% → 7%”. */
export function rozpoznaj(wejscie: string): { tryb: TrybP; a: number; b: number } | null {
  const t = wejscie.toLowerCase().replace(/[−–]/g, '-').replace(/\s+/g, ' ').replace(/(\d) (?=\d{3}\b)/g, '$1').trim().replace(/[?=]$/, '').trim();
  const re = (s: string) => new RegExp(`^${s}$`);
  let m: RegExpMatchArray | null;
  if ((m = t.match(re(`${N} ?% ?(?:->|→|=>|do|na) ?${N} ?%`)))) return { tryb: 'pp', a: num(m[1]), b: num(m[2]) };
  if ((m = t.match(re(`(?:ile (?:to |wynosi )?)?${N} ?% ?(?:z|ze|od|liczby) ?${N}`)))) return { tryb: 'z', a: num(m[1]), b: num(m[2]) };
  if ((m = t.match(re(`${N} ?(?:to|jest|=|stanowi) ?${N} ?%(?: (?:czego|jakiej liczby|liczby))?`)))) return { tryb: 'calosc', a: num(m[1]), b: num(m[2]) };
  if ((m = t.match(re(`${N} ?([+-]) ?${N} ?%`)))) return { tryb: 'plusminus', a: num(m[1]), b: (m[2] === '-' ? -1 : 1) * Math.abs(num(m[3])) };
  if ((m = t.match(re(`(?:z )?${N} ?(?:->|→|=>|do|na) ?${N}`)))) return { tryb: 'zmiana', a: num(m[1]), b: num(m[2]) };
  if ((m = t.match(re(`(?:ile procent (?:to |stanowi )?|jaki procent (?:to |stanowi )?)?${N} ?(?:z|ze|/|z liczby|w) ?${N}`)))) return { tryb: 'jaki', a: num(m[1]), b: num(m[2]) };
  return null;
}
