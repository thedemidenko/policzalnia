// Wyszukiwarka całego serwisu: indeks /szukaj.json (ładowany przy pierwszym użyciu), ranking i obsługa klawiatury.
export interface Wpis { t: string; d: string; h: string; k: string; s: string; a: string; p?: number }
interface Przygotowany extends Wpis { nt: string; na: string; nd: string }

export const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ł/g, 'l').trim();
/** Rdzenie słowa, żeby „wypadek” znalazł też „wypadku”, a „wnioski” – „wniosek”. Tylko słowa od 5 liter. */
export const rdzenie = (t: string): string[] => {
  if (t.length < 5) return [];
  const r = t.replace(/ek$/, 'k').replace(/(owie|ami|ach|ych|ich|ego|emu|ej|ow|om|em|[aeiouy]+)$/, '');
  if (r.length < 4) return [];
  return /[^aeiouy]k$/.test(r) ? [r, r.slice(0, -1) + 'ek'] : [r];
};

let indeks: Promise<Przygotowany[]> | null = null;
export const zaladuj = () => (indeks ??= fetch('/szukaj.json').then((r) => r.json()).then((l: Wpis[]) =>
  l.map((w) => ({ ...w, nt: norm(w.t), na: norm(w.a), nd: norm(w.d) }))));

const WAGA_TYPU: Record<string, number> = { Kalkulator: 16, 'Wzór pisma': 4, Terminarz: 4, Wskaźnik: 3, Poradnik: 0 };

/** Słowa bez znaczenia dla tematu – pomijane, gdy w zapytaniu jest coś poza nimi. */
const PUSTE = new Set('a i o u w z na do od dla po za ze we sie czy co jak jaki jaka jakie ile kiedy kto gdzie ma mam jest sa to ten ta moge moj moja mi przy'.split(' '));
/** Inne nazwy tej samej rzeczy. Szukamy słowa z zapytania albo któregoś z zamienników. */
const ZAMIENNIKI: Record<string, string[]> = {
  pensja: ['wynagrodz', 'brutto'], pensji: ['wynagrodz', 'brutto'], zarobki: ['wynagrodz', 'pensj'], wyplata: ['wynagrodz', 'wyplat'], chorobowe: ['l4', 'chorobow'], zwolnienie: ['l4', 'zwolnien'],
  hipoteka: ['hipotecz'], babciowe: ['aktywny', 'babciow'], auto: ['samochod'], samochod: ['aut', 'samochod'], dzialalnosc: ['firm', 'jdg', 'dzialaln'], jdg: ['firm', 'dzialaln'], chwilowka: ['pozyczk'], kosztorys: ['koszt'], rozwod: ['rozwod', 'rozwiedz'],
};
const slowaZ = (s: string) => s.split(/[^a-z0-9]+/).filter(Boolean);
/** „800+” → „800 plus”, „pit37” → „pit 37”, „l-4” → „l4” */
export const zapytanie = (q: string): string => norm(q).replace(/(\d)\s*\+/g, '$1 plus').replace(/\bl[\s-]4\b/g, 'l4').replace(/\b(pit|vat|cit)-?(\d+)/g, '$1 $2').replace(/[^a-z0-9%]+/g, ' ').trim();

/** Odległość z przestawieniem sąsiednich liter (emeryutra → emerytura = 1); powyżej `max` zwraca max + 1. */
export function odleglosc(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

let slownik: { lista: Przygotowany[]; slowa: Map<string, number> } | null = null;
/** Poprawia literówkę na najbliższe słowo z tytułów (to, które występuje najczęściej). */
function popraw(lista: Przygotowany[], t: string): string {
  if (slownik?.lista !== lista) {
    const m = new Map<string, number>();
    lista.forEach((w) => slowaZ(`${w.nt} ${w.na}`).forEach((x) => x.length > 2 && !/\d/.test(x) && m.set(x, (m.get(x) ?? 0) + 1)));
    slownik = { lista, slowa: m };
  }
  if (t.length < 4 || /\d/.test(t)) return t;
  const max = t.length >= 7 ? 2 : 1;
  let naj = t, ocena = Infinity;
  for (const [x, ile] of slownik!.slowa) {
    if (x.startsWith(t)) return t;
    const o = odleglosc(t, x, max);
    if (o <= max && o - ile / 1000 < ocena) { ocena = o - ile / 1000; naj = x; }
  }
  return naj;
}

function trafienia(lista: Przygotowany[], tokeny: string[], fraza: string, minimum: number): { w: Przygotowany; pkt: number }[] {
  const poczatek = (x: string, y: string) => slowaZ(x).some((s) => s.startsWith(y));
  return lista
    .map((w) => {
      let pkt = 0, trafione = 0;
      for (const t of tokeny) {
        const rdz = rdzenie(t), inne = ZAMIENNIKI[t] ?? [];
        let x = 0;
        if (poczatek(w.nt, t)) x = 30;
        else if (poczatek(w.na, t)) x = 26;
        else if (rdz.some((r) => poczatek(w.nt, r))) x = 20;
        else if (rdz.some((r) => poczatek(w.na, r))) x = 19;
        else if (inne.some((r) => poczatek(w.nt, r))) x = 17;
        else if (inne.some((r) => poczatek(w.na, r))) x = 16;
        else if (t.length > 2 && w.nt.includes(t)) x = 18;
        else if (t.length > 2 && w.na.includes(t)) x = 14;
        else if (t.length > 2 && w.nd.includes(t)) x = 5;
        if (!x) continue;
        trafione++;
        if (` ${w.nt} ${w.na} `.replace(/[^a-z0-9]+/g, ' ').includes(` ${t} `)) x += 10;
        pkt += x;
      }
      if (trafione < minimum) return null;
      if (w.nt.startsWith(fraza)) pkt += 15;
      if (tokeny.length > 1 && (w.nt.includes(fraza) || w.na.includes(fraza))) pkt += 25;
      if (w.p) pkt += 28;
      return { w, pkt: pkt + trafione * 40 + (WAGA_TYPU[w.k] ?? 0) - w.t.length / 40 };
    })
    .filter((x): x is { w: Przygotowany; pkt: number } => !!x)
    .sort((a, b) => b.pkt - a.pkt);
}

/** Kolejno: wszystkie słowa → poprawione literówki → co najmniej połowa słów. `zamiast` = poprawione zapytanie. */
export function szukajZPoprawka(lista: Przygotowany[], q: string, ile = 8): { wyniki: Wpis[]; zamiast?: string } {
  const fraza = zapytanie(q);
  const wszystkie = fraza.split(' ').filter(Boolean);
  const wazne = wszystkie.filter((t) => !PUSTE.has(t));
  const tokeny = wazne.length ? wazne : wszystkie;
  if (!tokeny.length) return { wyniki: [] };
  const wez = (l: { w: Przygotowany }[]) => l.slice(0, ile).map((x) => x.w);
  const a = trafienia(lista, tokeny, fraza, tokeny.length);
  if (a.length) return { wyniki: wez(a) };
  const popr = tokeny.map((t) => popraw(lista, t));
  if (popr.some((t, i) => t !== tokeny[i])) {
    const b = trafienia(lista, popr, popr.join(' '), popr.length);
    if (b.length) return { wyniki: wez(b), zamiast: wszystkie.map((t) => { const i = tokeny.indexOf(t); return i < 0 ? t : popr[i]; }).join(' ') };
  }
  return { wyniki: tokeny.length > 1 ? wez(trafienia(lista, popr, popr.join(' '), Math.ceil(tokeny.length / 2))) : [] };
}
export const szukaj = (lista: Przygotowany[], q: string, ile = 8): Wpis[] => szukajZPoprawka(lista, q, ile).wyniki;

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** Podpina pole wyszukiwania do listy wyników (role combobox/listbox). */
export function podlacz(input: HTMLInputElement, lista: HTMLElement, opcje: { pusta?: string; poZmianie?: (q: string, ile: number) => void } = {}) {
  let aktywny = -1;
  const pozycje = () => [...lista.querySelectorAll<HTMLAnchorElement>('a[role=option]')];
  const zaznacz = (i: number) => {
    const p = pozycje(); if (!p.length) return;
    aktywny = (i + p.length) % p.length;
    p.forEach((a, j) => a.setAttribute('aria-selected', String(j === aktywny)));
    input.setAttribute('aria-activedescendant', p[aktywny].id);
    p[aktywny].scrollIntoView({ block: 'nearest' });
  };
  const rysuj = async () => {
    const q = input.value;
    if (!norm(q)) { lista.innerHTML = opcje.pusta ?? ''; aktywny = -1; input.removeAttribute('aria-activedescendant'); opcje.poZmianie?.(q, 0); return; }
    const { wyniki, zamiast } = szukajZPoprawka(await zaladuj(), q);
    if (q !== input.value) return;
    lista.innerHTML = wyniki.length
      ? (zamiast ? `<p class="sz-naglowek">Wyniki dla: ${esc(zamiast)}</p>` : '') + wyniki.map((w, i) => `<a role="option" id="${lista.id}-${i}" href="${w.h}" data-sekcja="${w.s}"><span class="sz-typ">${esc(w.k)}</span><b>${esc(w.t)}</b><small>${esc(w.d)}</small></a>`).join('')
      : `<p class="sz-brak">Nic nie znaleźliśmy. Spróbuj krócej, np. „urlop” albo „VAT”. Możesz też przejrzeć <a href="/poradniki/">poradniki</a> i <a href="/wzory/">wzory pism</a>.</p>`;
    aktywny = -1;
    if (wyniki.length) zaznacz(0);
    opcje.poZmianie?.(q, wyniki.length);
  };
  input.addEventListener('focus', () => { zaladuj(); }, { once: true });
  input.addEventListener('input', rysuj);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); zaznacz(aktywny + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); zaznacz(aktywny - 1); }
    else if (e.key === 'Enter') { const a = pozycje()[Math.max(0, aktywny)]; if (a) { e.preventDefault(); location.href = a.href; } }
  });
  rysuj();
}
