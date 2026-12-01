// Długie weekendy i „mosty” urlopowe: okresy wolne od pracy (soboty, niedziele, święta z ustawy o dniach wolnych od pracy)
// po dobraniu kilku dni urlopu. Nie uwzględnia dni wolnych za święto w sobotę (art. 130 § 2 KP) – wyznacza je pracodawca.
import { czyRoboczy, czySwieto, dodajDni, dzienTygodnia, swieta } from './kalendarz';
import { rokPracy } from './dni-robocze';

export interface Okno {
  od: string;
  do: string;
  /** dni wolne łącznie (kalendarzowe) */
  dni: number;
  /** dni urlopu do wzięcia */
  urlop: number;
  /** daty dni urlopu */
  dniUrlopu: string[];
  /** święta w okresie (nazwy) */
  swieta: string[];
}

const roznica = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);

/** Wszystkie maksymalne okresy wolne zawierające co najmniej jedno święto, przy urlopie do `maxUrlop` dni. */
export function okna(rok: number, maxUrlop: number): Okno[] {
  const wynik: Okno[] = [];
  const sw = [...swieta(rok).keys()];
  const seen = new Set<string>();
  for (const s of sw) {
    // okno musi obejmować święto s; przeszukujemy początki do 14 dni przed i końce do 14 dni po
    for (let a = -14; a <= 0; a++) {
      const od = dodajDni(s, a);
      if (+od.slice(0, 4) !== rok || czyRoboczy(dodajDni(od, -1)) === false) continue; // początek tuż po dniu roboczym
      for (let b = 0; b <= 14; b++) {
        const doD = dodajDni(s, b);
        if (czyRoboczy(dodajDni(doD, 1)) === false) continue; // koniec tuż przed dniem roboczym
        const dniUrlopu: string[] = [];
        for (let d = od; d <= doD; d = dodajDni(d, 1)) if (czyRoboczy(d)) dniUrlopu.push(d);
        if (dniUrlopu.length > maxUrlop) continue;
        // musi zawierać święto w dzień powszedni – święto w sobotę lub niedzielę nie skraca urlopu
        let powszednie = false;
        for (let d = od; d <= doD; d = dodajDni(d, 1)) { const t = dzienTygodnia(d); if (czySwieto(d) && t !== 0 && t !== 6) powszednie = true; }
        if (!powszednie) continue;
        const k = od + doD;
        if (seen.has(k)) continue;
        seen.add(k);
        const nazwy: string[] = [];
        for (let d = od; d <= doD; d = dodajDni(d, 1)) { const n = czySwieto(d); if (n && !nazwy.includes(n)) nazwy.push(n); }
        wynik.push({ od, do: doD, dni: roznica(od, doD) + 1, urlop: dniUrlopu.length, dniUrlopu, swieta: nazwy });
      }
    }
  }
  return wynik;
}

/**
 * Najlepsze okresy przy danym budżecie urlopu na jeden wyjazd: dla każdego święta w dzień powszedni (pierwszego w okresie)
 * okres z największą liczbą dni wolnych, a przy remisie – z mniejszym urlopem i wcześniejszy. Wynik w kolejności dat.
 */
export function najlepsze(rok: number, maxUrlop: number): Okno[] {
  const best = new Map<string, Okno>();
  for (const o of okna(rok, maxUrlop)) {
    if (o.dni < 3) continue;
    let klucz = '';
    for (let d = o.od; d <= o.do; d = dodajDni(d, 1)) { const t = dzienTygodnia(d); if (czySwieto(d) && t !== 0 && t !== 6) { klucz = d; break; } }
    const b = best.get(klucz);
    if (!b || o.dni > b.dni || (o.dni === b.dni && (o.urlop < b.urlop || (o.urlop === b.urlop && o.od < b.od)))) best.set(klucz, o);
  }
  // odrzuca okresy zdominowane: nachodzące na inny, który daje więcej dni wolnego przy nie większym urlopie
  const l = [...best.values()];
  return l.filter((o) => !l.some((w) => w !== o && !(o.do < w.od || o.od > w.do) && w.dni > o.dni && w.urlop <= o.urlop))
    .sort((a, b) => a.od.localeCompare(b.od));
}

/** Święta w danym roku z dniem tygodnia; `sobota` – za święto w sobotę przysługuje inny dzień wolny. */
export function listaSwiat(rok: number) {
  return [...swieta(rok).entries()].map(([data, nazwa]) => {
    const t = dzienTygodnia(data);
    return { data, nazwa, dzien: t, sobota: t === 6, niedziela: t === 0 };
  });
}

/**
 * Niedziele handlowe (art. 7 ust. 1–2 ustawy o ograniczeniu handlu, Dz.U. 2025 poz. 301): trzy niedziele przed Wigilią,
 * niedziela przed Wielkanocą, ostatnia niedziela stycznia, kwietnia, czerwca i sierpnia – chyba że przypada w niej święto.
 */
export function niedzieleHandlowe(rok: number): string[] {
  const wynik = new Set<string>();
  const ostatniaNiedziela = (m: number) => {
    let d = new Date(Date.UTC(rok, m, 0)).toISOString().slice(0, 10);
    while (dzienTygodnia(d) !== 0) d = dodajDni(d, -1);
    return d;
  };
  for (const m of [1, 4, 6, 8]) { const d = ostatniaNiedziela(m); if (!czySwieto(d)) wynik.add(d); }
  const swieta_ = [...swieta(rok).entries()];
  const wlk = swieta_.find(([, n]) => n === 'Wielkanoc')![0];
  wynik.add(dodajDni(wlk, -7));
  let d = dodajDni(`${rok}-12-24`, -1);
  while (dzienTygodnia(d) !== 0) d = dodajDni(d, -1);
  for (let k = 0; k < 3; k++) wynik.add(dodajDni(d, -7 * k));
  return [...wynik].sort();
}

/**
 * Praca w święto (art. 151¹¹ KP): pracodawca daje inny dzień wolny w okresie rozliczeniowym; gdy nie da – za każdą godzinę
 * normalne wynagrodzenie i dodatek 100% (jeden, bez sumowania z dodatkiem za nadgodziny – uchwała SN z 15.02.2006, II PZP 11/05).
 * Stawka godzinowa = pensja / wymiar godzin w miesiącu (art. 151¹ § 3 – osobiste zaszeregowanie).
 */
export function pracaWSwieto(x: { pensja: number; rok: number; miesiac: number; godziny: number; dzienWolny: boolean }) {
  const wymiar = rokPracy(x.rok).miesiace[x.miesiac - 1].godziny;
  const stawka = Math.round((x.pensja / wymiar) * 100) / 100;
  const normalne = x.dzienWolny ? 0 : Math.round(stawka * x.godziny * 100) / 100;
  const dodatek = x.dzienWolny ? 0 : normalne;
  const brutto = Math.round((normalne + dodatek) * 100) / 100;
  // na rękę przy pensji w pierwszym progu: składki 13,71%, zdrowotna 9%, PIT 12% (koszty i kwota zmniejszająca już wykorzystane)
  const spol = brutto * 0.1371, netto = Math.round((brutto - spol - (brutto - spol) * 0.09 - Math.round((brutto - spol) * 0.12)) * 100) / 100;
  return { wymiar, stawka, normalne, dodatek, brutto, netto };
}
