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

const WAGA_TYPU: Record<string, number> = { Kalkulator: 12, 'Wzór pisma': 4, Terminarz: 4, Wskaźnik: 3, Poradnik: 0 };

export function szukaj(lista: Przygotowany[], q: string, ile = 8): Wpis[] {
  const fraza = norm(q);
  const tokeny = fraza.split(/\s+/).filter(Boolean);
  if (!tokeny.length) return [];
  return lista
    .map((w) => {
      let pkt = 0;
      for (const t of tokeny) {
        const poczatek = (x: string, y: string) => x.split(/[^a-z0-9]+/).some((s) => s.startsWith(y));
        const slowo = (x: string) => poczatek(x, t);
        const rdz = rdzenie(t);
        if (` ${w.nt} ${w.na} `.replace(/[^a-z0-9]+/g, ' ').includes(` ${t} `)) pkt += 10;
        if (slowo(w.nt)) pkt += 30;
        else if (slowo(w.na)) pkt += 26;
        else if (rdz.some((r) => poczatek(w.nt, r))) pkt += 20;
        else if (rdz.some((r) => poczatek(w.na, r))) pkt += 19;
        else if (w.nt.includes(t)) pkt += 18;
        else if (w.na.includes(t)) pkt += 14;
        else if (w.nd.includes(t)) pkt += 5;
        else return null;
      }
      if (w.nt.startsWith(fraza)) pkt += 15;
      if (tokeny.length > 1 && (w.nt.includes(fraza) || w.na.includes(fraza))) pkt += 25;
      if (w.p) pkt += 20;
      return { w, pkt: pkt + (WAGA_TYPU[w.k] ?? 0) - w.t.length / 40 };
    })
    .filter((x): x is { w: Przygotowany; pkt: number } => !!x)
    .sort((a, b) => b.pkt - a.pkt)
    .slice(0, ile)
    .map((x) => x.w);
}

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
    const wyniki = szukaj(await zaladuj(), q);
    if (q !== input.value) return;
    lista.innerHTML = wyniki.length
      ? wyniki.map((w, i) => `<a role="option" id="${lista.id}-${i}" href="${w.h}" data-sekcja="${w.s}"><span class="sz-typ">${esc(w.k)}</span><b>${esc(w.t)}</b><small>${esc(w.d)}</small></a>`).join('')
      : `<p class="sz-brak">Nic nie znaleźliśmy. <a href="/kontakt/">Napisz, czego szukasz</a> – dodamy to.</p>`;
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
