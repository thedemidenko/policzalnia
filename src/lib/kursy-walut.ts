// Kursy walut NBP – przeliczenia do podatków (stan prawny XII 2026):
// PIT (t.j. Dz.U. 2026 poz. 592) art. 11a – przychody, koszty, odliczenia i podatek w walutach przelicza się po kursie
// średnim NBP z ostatniego dnia roboczego poprzedzającego dzień uzyskania przychodu / poniesienia kosztu / zapłaty;
// art. 24c – różnice kursowe (dodatnie → przychód, ujemne → koszt), kurs faktycznie zastosowany przy zapłacie, a gdy go
// nie ma (np. zapłata z rachunku walutowego) – kurs średni NBP z dnia roboczego przed zapłatą (ust. 4); odchylenie > 5% (ust. 5).
// Ryczałt (t.j. Dz.U. 2025 poz. 843) art. 6 ust. 1c – art. 24c stosuje się odpowiednio, ujemne różnice zmniejszają przychód.
// VAT (t.j. Dz.U. 2026 poz. 1263) art. 31a ust. 1 – kurs NBP z ostatniego dnia roboczego przed obowiązkiem podatkowym
// (albo kurs EBC), ust. 2 – faktura wystawiona przed obowiązkiem: kurs z dnia roboczego przed wystawieniem faktury.
// Tabela A – kursy średnie w dni robocze; tabela B – rzadsze waluty, raz w tygodniu (środa); tabela C – kupno/sprzedaż.

export interface Notowanie { data: string; kurs: number; nr?: string }

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
export const r4 = (n: number) => Math.round((n + Number.EPSILON) * 10000) / 10000;

/** dodaje dni do daty ISO (RRRR-MM-DD) */
export function dodajDni(iso: string, dni: number): string {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dni);
  return d.toISOString().slice(0, 10);
}

/**
 * Wybiera notowanie właściwe dla daty: „poprzedni” – ostatnie ogłoszone PRZED tym dniem (podatki),
 * „z-dnia” – ostatnie ogłoszone w tym dniu lub wcześniej (np. wycena, kurs bieżący).
 */
export function wybierzNotowanie(notowania: Notowanie[], data: string, tryb: 'poprzedni' | 'z-dnia' = 'poprzedni'): Notowanie | null {
  let wynik: Notowanie | null = null;
  for (const n of notowania) {
    const ok = tryb === 'poprzedni' ? n.data < data : n.data <= data;
    if (ok && (!wynik || n.data > wynik.data)) wynik = n;
  }
  return wynik;
}

/** zakres dat do zapytania API, który na pewno obejmie właściwe notowanie (tabela B – raz w tygodniu) */
export function zakresDla(data: string, tabela: 'a' | 'b' | 'c', tryb: 'poprzedni' | 'z-dnia' = 'poprzedni') {
  return { od: dodajDni(data, tabela === 'b' ? -21 : -14), do: tryb === 'poprzedni' ? dodajDni(data, -1) : data };
}

export const przelicz = (kwota: number, kurs: number) => r2(kwota * kurs);

export interface Platnosc {
  /** kwota zapłaty w walucie */
  kwota: number;
  /** kurs faktycznie zastosowany (bank, kantor) albo kurs NBP z dnia roboczego przed zapłatą */
  kurs: number;
}

export interface WynikRoznic {
  wartoscNbp: number;
  pozycje: { kwota: number; wartoscNbp: number; wartoscZaplaty: number; roznica: number }[];
  /** suma różnic: > 0 – dodatnie (przychód), < 0 – ujemne (koszt lub zmniejszenie przychodu) */
  roznica: number;
  nieoplacone: number;
}

/**
 * Różnice kursowe od faktury w walucie (art. 24c ust. 2–3 pkt 1–2).
 * Przychód: dodatnia, gdy w dniu otrzymania zapłaty złotówek jest więcej niż w dniu przychodu.
 * Koszt: dodatnia, gdy w dniu zapłaty złotówek wydano mniej niż wartość kosztu.
 */
export function roznicaKursowa(typ: 'przychod' | 'koszt', kwota: number, kursDniaPrzychodu: number, platnosci: Platnosc[]): WynikRoznic {
  const pozycje = platnosci.filter((p) => p.kwota > 0 && p.kurs > 0).map((p) => {
    const wartoscNbp = przelicz(p.kwota, kursDniaPrzychodu), wartoscZaplaty = przelicz(p.kwota, p.kurs);
    const roznica = r2(typ === 'przychod' ? wartoscZaplaty - wartoscNbp : wartoscNbp - wartoscZaplaty);
    return { kwota: p.kwota, wartoscNbp, wartoscZaplaty, roznica };
  });
  const zaplacono = pozycje.reduce((s, p) => s + p.kwota, 0);
  return {
    wartoscNbp: przelicz(kwota, kursDniaPrzychodu),
    pozycje,
    roznica: r2(pozycje.reduce((s, p) => s + p.roznica, 0)),
    nieoplacone: r2(Math.max(0, kwota - zaplacono)),
  };
}

/** art. 24c ust. 5 – kurs faktyczny odbiega od średniego NBP o więcej niż 5% */
export const odchylenieKursu = (kursFaktyczny: number, kursNbp: number) => (kursNbp > 0 ? kursFaktyczny / kursNbp - 1 : 0);
export const ponad5proc = (kursFaktyczny: number, kursNbp: number) => Math.abs(odchylenieKursu(kursFaktyczny, kursNbp)) > 0.05 + 1e-12;

// ——— lista transakcji (wklejona z arkusza, wyciągu, raportu brokera) ———

export interface Wiersz { linia: number; data: string; kwota: number; waluta: string | null; opis: string }

const DATA_ISO = /\b(\d{4})[-./](\d{1,2})[-./](\d{1,2})\b/;
const DATA_PL = /\b(\d{1,2})[-./](\d{1,2})[-./](\d{4})\b/;

function poprawnaData(r: number, m: number, d: number): string | null {
  const dt = new Date(Date.UTC(r, m - 1, d));
  if (dt.getUTCFullYear() !== r || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return dt.toISOString().slice(0, 10);
}

/** liczba w zapisie polskim lub angielskim: „1 234,56”, „1234.56”, „1,234.56”, „-50” */
export function liczbaZTekstu(t: string): number | null {
  let s = t.replace(/[\s ']/g, '');
  if (!/^[+\-−]?\d[\d.,]*$/.test(s)) return null;
  s = s.replace('−', '-');
  const przec = s.lastIndexOf(','), kropka = s.lastIndexOf('.');
  if (przec > -1 && kropka > -1) s = przec > kropka ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  else if (przec > -1) s = /,\d{3}$/.test(s) && (s.match(/,/g) ?? []).length > 1 ? s.replace(/,/g, '') : s.replace(',', '.');
  else if ((s.match(/\./g) ?? []).length > 1) s = s.replace(/\./g, '');
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : null;
}

/** Każda linia: data (RRRR-MM-DD albo DD.MM.RRRR), kwota, opcjonalnie kod waluty i opis – w dowolnej kolejności. */
export function parsujListe(tekst: string, kody: Set<string>): { wiersze: Wiersz[]; bledy: number[] } {
  const wiersze: Wiersz[] = [], bledy: number[] = [];
  tekst.split(/\r?\n/).forEach((surowa, i) => {
    const l = surowa.trim();
    if (!l) return;
    let reszta = l, data: string | null = null, m: RegExpMatchArray | null;
    if ((m = reszta.match(DATA_ISO))) data = poprawnaData(+m[1], +m[2], +m[3]);
    else if ((m = reszta.match(DATA_PL))) data = poprawnaData(+m[3], +m[2], +m[1]);
    if (m) reszta = reszta.replace(m[0], ' ');
    let waluta: string | null = null;
    const kod = reszta.toUpperCase().match(/\b[A-Z]{3}\b/g)?.find((k) => kody.has(k));
    if (kod) { waluta = kod; reszta = reszta.replace(new RegExp(`\\b${kod}\\b`, 'i'), ' '); }
    // kwota: pierwszy fragment wyglądający na liczbę (separatory kolumn ; | tab)
    const pola = reszta.split(/[;\t|]+/).map((x) => x.trim()).filter(Boolean);
    let kwota: number | null = null, opis: string[] = [];
    for (const p of pola) {
      if (kwota === null) {
        const kand = p.match(/[+\-−]?\d[\d\s .,']*/);
        const n = kand ? liczbaZTekstu(kand[0].trim()) : null;
        if (n !== null) { kwota = n; const o = p.replace(kand![0], ' ').trim(); if (o) opis.push(o); continue; }
      }
      opis.push(p);
    }
    if (!data || kwota === null) { bledy.push(i + 1); return; }
    wiersze.push({ linia: i + 1, data, kwota, waluta, opis: opis.join(' ').replace(/\s+/g, ' ').trim() });
  });
  return { wiersze, bledy };
}

/** dzieli zakres dat na kawałki ≤ 90 dni (limit API NBP: 93 dni na zapytanie) */
export function kawalkiZakresu(od: string, doD: string, maks = 90): { od: string; do: string }[] {
  const wynik: { od: string; do: string }[] = [];
  let start = od;
  while (start <= doD) {
    const koniec = dodajDni(start, maks - 1) < doD ? dodajDni(start, maks - 1) : doD;
    wynik.push({ od: start, do: koniec });
    start = dodajDni(koniec, 1);
  }
  return wynik;
}
