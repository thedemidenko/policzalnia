// PIT-38 z listy transakcji – FIFO i kursy NBP (ustawa o PIT, t.j. Dz.U. 2026 poz. 592):
// art. 24 ust. 10, art. 30b ust. 7–7a – przy papierach kupionych po różnych cenach zbycie dotyczy kolejno nabytych
//   najwcześniej (FIFO), odrębnie dla każdego rachunku;
// art. 11a ust. 1–2 – przychody i koszty w walutach obcych po kursie średnim NBP z ostatniego dnia roboczego
//   poprzedzającego dzień uzyskania przychodu / poniesienia kosztu;
// art. 22 ust. 14–16, art. 30b ust. 1a – kryptowaluty: koszty to wydatki na nabycie i koszty zbycia poniesione w roku
//   (bez FIFO), nadwyżka kosztów przechodzi na kolejny rok; wymiana kryptowaluty na kryptowalutę jest neutralna.

export interface Transakcja {
  linia: number;
  data: string; // ISO
  typ: 'K' | 'S';
  symbol: string;
  ilosc: number;
  cena: number; // za sztukę, w walucie
  waluta: string; // PLN, USD…
  prowizja: number; // w walucie transakcji
  rachunek: string;
}

/** liczba z zapisu polskiego lub angielskiego: „1 234,56”, „1,234.56”, „1234.56”, „-5” */
export function liczbaTx(s: string | undefined): number {
  if (s == null) return NaN;
  let t = s.replace(/[\s ']/g, '').replace(/[^\d,.\-]/g, '');
  if (!t) return NaN;
  const p = t.lastIndexOf('.'), c = t.lastIndexOf(',');
  if (p >= 0 && c >= 0) t = p > c ? t.replace(/,/g, '') : t.replace(/\./g, '').replace(',', '.');
  else if (c >= 0) t = (t.match(/,/g)!.length > 1 ? t.replace(/,/g, '') : t.replace(',', '.'));
  else if ((t.match(/\./g) ?? []).length > 1) t = t.replace(/\./g, '');
  return parseFloat(t);
}

/** data: RRRR-MM-DD (z godziną lub bez), DD.MM.RRRR, DD-MM-RRRR */
export function dataTx(s: string | undefined): string | null {
  if (!s) return null;
  const t = s.trim().replace(/^"|"$/g, '');
  let m = t.match(/^(\d{4})[-./](\d{1,2})[-./](\d{1,2})/);
  if (m) return iso(+m[1], +m[2], +m[3]);
  m = t.match(/^(\d{1,2})[.\-](\d{1,2})[.\-](\d{4})/);
  if (m) return iso(+m[3], +m[2], +m[1]);
  return null;
}
function iso(r: number, m: number, d: number): string | null {
  if (m < 1 || m > 12 || d < 1 || d > 31) return null;
  const x = new Date(Date.UTC(r, m - 1, d));
  return x.getUTCMonth() === m - 1 ? x.toISOString().slice(0, 10) : null;
}

/** typ transakcji z opisu: buy/kupno/zakup → K, sell/sprzedaż → S, inne (dywidenda, wpłata) → null */
export function typTx(s: string | undefined): 'K' | 'S' | null {
  const t = (s ?? '').toLowerCase().trim();
  if (/^(k|b)$/.test(t) || /buy|kupn|zakup|nabyc|purchase/.test(t)) return 'K';
  if (/^s$/.test(t) || /sell|sprzeda|zbyci|sale/.test(t)) return 'S';
  return null;
}

const KOLUMNY: Record<keyof Omit<Transakcja, 'linia'> | 'wartosc' | 'isin', RegExp> = {
  data: /^(data|date|time|czas|trade date|data transakcji|data zawarcia|data rozliczenia|settlement date|datetime)/i,
  typ: /^(typ|type|action|side|rodzaj|operacja|kierunek|k\/s|buy\/sell)/i,
  symbol: /^(symbol|ticker|instrument|walor|papier|asset|aktywo|kryptowaluta|coin)/i,
  isin: /^isin/i,
  ilosc: /^(ilość|ilosc|liczba|quantity|qty|no\. of shares|shares|wolumen|volume|amount of shares)/i,
  cena: /^(cena|price|kurs|price \/ share|price per share|unit price)/i,
  waluta: /^(waluta|currency|ccy)/i,
  prowizja: /^(prowizja|commission|fee|fees|opłata|oplata)/i,
  rachunek: /^(rachunek|konto|account|broker)/i,
  wartosc: /^(wartość|wartosc|total|value|kwota|total amount)/i,
};

function podziel(linia: string, sep: string | null): string[] {
  if (!sep) return linia.trim().split(/\s+/);
  const out: string[] = []; let cur = '', q = false;
  for (const ch of linia) {
    if (ch === '"') q = !q;
    else if (ch === sep && !q) { out.push(cur); cur = ''; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((x) => x.trim());
}

export interface Parsowanie { transakcje: Transakcja[]; bledy: { linia: number; tekst: string }[]; pominiete: number; naglowek: boolean }

/** lista transakcji: CSV z nagłówkiem (separator ; , lub tab) albo linie „data K/S symbol ilość cena [waluta] [prowizja]” */
export function parsujTransakcje(tekst: string, rachunekDomyslny = 'rachunek 1'): Parsowanie {
  const linie = tekst.split(/\r?\n/);
  const wynik: Parsowanie = { transakcje: [], bledy: [], pominiete: 0, naglowek: false };
  const pierwsza = linie.findIndex((l) => l.trim());
  if (pierwsza < 0) return wynik;
  const p = linie[pierwsza];
  const sep = p.includes('\t') ? '\t' : p.includes(';') ? ';' : (p.match(/,/g) ?? []).length >= 3 && /[a-z]/i.test(p) ? ',' : null;
  let mapa: Partial<Record<keyof typeof KOLUMNY, number>> | null = null;
  if (sep) {
    const pola = podziel(p, sep).map((x) => x.replace(/^"|"$/g, ''));
    const m: Partial<Record<keyof typeof KOLUMNY, number>> = {};
    pola.forEach((nazwa, i) => {
      for (const [k, re] of Object.entries(KOLUMNY) as [keyof typeof KOLUMNY, RegExp][]) if (m[k] == null && re.test(nazwa)) { m[k] = i; break; }
    });
    if (m.data != null && m.typ != null && m.ilosc != null && (m.cena != null || m.wartosc != null)) { mapa = m; wynik.naglowek = true; }
  }
  linie.forEach((l, i) => {
    if (!l.trim() || (mapa && i === pierwsza)) return;
    const nr = i + 1;
    let data: string | null, typ: 'K' | 'S' | null, symbol: string, ilosc: number, cena: number, waluta = 'PLN', prowizja = 0, rachunek = rachunekDomyslny;
    if (mapa) {
      const f = podziel(l, sep);
      const g = (k: keyof typeof KOLUMNY) => (mapa![k] != null ? f[mapa![k]!]?.replace(/^"|"$/g, '') : undefined);
      typ = typTx(g('typ'));
      if (!typ) { wynik.pominiete++; return; }
      data = dataTx(g('data'));
      symbol = (g('symbol') || g('isin') || '?').toUpperCase();
      ilosc = Math.abs(liczbaTx(g('ilosc')));
      cena = Math.abs(liczbaTx(g('cena')));
      if (!(cena > 0) && mapa.wartosc != null) cena = Math.abs(liczbaTx(g('wartosc'))) / ilosc;
      waluta = (g('waluta') || 'PLN').toUpperCase().replace(/[^A-Z]/g, '') || 'PLN';
      prowizja = Math.abs(liczbaTx(g('prowizja'))) || 0;
      rachunek = g('rachunek') || rachunekDomyslny;
    } else {
      const f = podziel(l, null);
      data = dataTx(f[0]);
      typ = typTx(f[1]);
      symbol = (f[2] ?? '').toUpperCase();
      ilosc = liczbaTx(f[3]);
      cena = liczbaTx(f[4]);
      if (f[5] && /^[a-z]{3}$/i.test(f[5])) { waluta = f[5].toUpperCase(); prowizja = liczbaTx(f[6]) || 0; } else prowizja = liczbaTx(f[5]) || 0;
      if (!typ && f.length >= 2 && dataTx(f[0])) { wynik.pominiete++; return; }
    }
    if (!data || !typ || !symbol || !(ilosc > 0) || !(cena >= 0) || !Number.isFinite(cena)) { wynik.bledy.push({ linia: nr, tekst: l.trim().slice(0, 80) }); return; }
    wynik.transakcje.push({ linia: nr, data, typ, symbol, ilosc, cena, waluta, prowizja: Math.abs(prowizja), rachunek });
  });
  return wynik;
}

/** kurs waluty z ostatniego dnia roboczego przed datą (PLN → 1); null = brak kursu */
export type Kurs = (waluta: string, data: string) => number | null;

export interface Sprzedaz {
  t: Transakcja;
  przychod: number; // zł
  koszt: number; // zł: nabycie (FIFO) + prowizje kupna (proporcjonalnie) + prowizja sprzedaży
  wynik: number;
  kursSprzedazy: number;
  partie: { data: string; ilosc: number; koszt: number }[];
}

export interface WynikFifo {
  sprzedaze: Sprzedaz[];
  otwarte: { rachunek: string; symbol: string; ilosc: number; koszt: number }[];
  bledy: { linia: number; tekst: string }[];
  brakKursu: { waluta: string; data: string }[];
}

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export function fifo(tx: Transakcja[], kurs: Kurs): WynikFifo {
  const posort = [...tx].sort((a, b) => (a.data === b.data ? (a.typ === b.typ ? a.linia - b.linia : a.typ === 'K' ? -1 : 1) : a.data.localeCompare(b.data)));
  const kolejki = new Map<string, { data: string; ilosc: number; naSzt: number }[]>();
  const wynik: WynikFifo = { sprzedaze: [], otwarte: [], bledy: [], brakKursu: [] };
  const k = (w: string, d: string) => {
    if (w === 'PLN') return 1;
    const x = kurs(w, d);
    if (x == null) { if (!wynik.brakKursu.some((b) => b.waluta === w && b.data === d)) wynik.brakKursu.push({ waluta: w, data: d }); return NaN; }
    return x;
  };
  for (const t of posort) {
    const klucz = `${t.rachunek}|${t.symbol}`;
    const kol = kolejki.get(klucz) ?? [];
    kolejki.set(klucz, kol);
    const kr = k(t.waluta, t.data);
    if (t.typ === 'K') {
      kol.push({ data: t.data, ilosc: t.ilosc, naSzt: ((t.ilosc * t.cena + t.prowizja) * kr) / t.ilosc });
      continue;
    }
    const posiadane = kol.reduce((s, p) => s + p.ilosc, 0);
    if (t.ilosc > posiadane + 1e-9) { wynik.bledy.push({ linia: t.linia, tekst: `${t.symbol}: sprzedaż ${t.ilosc} przy ${r2(posiadane)} kupionych wcześniej – brakuje historii zakupów albo to krótka sprzedaż` }); continue; }
    let zostalo = t.ilosc, koszt = 0;
    const partie: Sprzedaz['partie'] = [];
    while (zostalo > 1e-12 && kol.length) {
      const p = kol[0], ile = Math.min(p.ilosc, zostalo);
      koszt += ile * p.naSzt; partie.push({ data: p.data, ilosc: ile, koszt: ile * p.naSzt });
      p.ilosc -= ile; zostalo -= ile;
      if (p.ilosc <= 1e-12) kol.shift();
    }
    const przychod = t.ilosc * t.cena * kr;
    koszt += t.prowizja * kr;
    wynik.sprzedaze.push({ t, przychod, koszt, wynik: przychod - koszt, kursSprzedazy: kr, partie });
  }
  for (const [klucz, kol] of kolejki) {
    const ilosc = kol.reduce((s, p) => s + p.ilosc, 0);
    if (ilosc > 1e-9) { const [rachunek, symbol] = klucz.split('|'); wynik.otwarte.push({ rachunek, symbol, ilosc, koszt: kol.reduce((s, p) => s + p.ilosc * p.naSzt, 0) }); }
  }
  return wynik;
}

/** podsumowanie roku podatkowego: sprzedaże z danego roku */
export function rokFifo(w: WynikFifo, rok: number) {
  const s = w.sprzedaze.filter((x) => +x.t.data.slice(0, 4) === rok);
  const przychod = r2(s.reduce((a, x) => a + x.przychod, 0));
  const koszty = r2(s.reduce((a, x) => a + x.koszt, 0));
  return { sprzedaze: s, przychod, koszty, wynik: r2(przychod - koszty) };
}

/** kryptowaluty: przychody ze sprzedaży i koszty nabycia + prowizje poniesione w roku (bez FIFO) */
export function krypto(tx: Transakcja[], kurs: Kurs, rok: number) {
  const brakKursu: { waluta: string; data: string }[] = [];
  let przychod = 0, koszty = 0;
  for (const t of tx) {
    if (+t.data.slice(0, 4) !== rok) continue;
    const kr = t.waluta === 'PLN' ? 1 : kurs(t.waluta, t.data);
    if (kr == null) { brakKursu.push({ waluta: t.waluta, data: t.data }); continue; }
    if (t.typ === 'K') koszty += (t.ilosc * t.cena + t.prowizja) * kr;
    else { przychod += t.ilosc * t.cena * kr; koszty += t.prowizja * kr; }
  }
  return { przychod: r2(przychod), koszty: r2(koszty), brakKursu };
}

/** potrzebne kursy: waluta → [najwcześniejsza, najpóźniejsza data] */
export function potrzebneKursy(tx: Transakcja[]) {
  const m = new Map<string, { od: string; do: string }>();
  for (const t of tx) {
    if (t.waluta === 'PLN') continue;
    const z = m.get(t.waluta);
    if (!z) m.set(t.waluta, { od: t.data, do: t.data });
    else { if (t.data < z.od) z.od = t.data; if (t.data > z.do) z.do = t.data; }
  }
  return m;
}
