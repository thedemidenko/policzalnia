// Wyszukiwarka na liście poradników (/poradniki/). Indeks: /poradniki/szukaj.json, ładowany przy pierwszym użyciu.
import { norm, rdzenie } from './szukaj-klient';

/** t – tytuł, d – skrót wstępu, h – adres, s – dział (kolor), g – temat, m – minuty czytania, n – pytania z nagłówków i FAQ */
export interface WpisPoradnika { t: string; d: string; h: string; s: string; g: string; m: number; n: string[] }
export interface Trafienie { w: WpisPoradnika; naglowek?: string }

// Słowa, które nic nie mówią o temacie: „jak długo trwa urlop macierzyński” szuka po „urlop macierzynski”.
const PUSTE = new Set(('a aby albo bez by byc bylo co czy czego czym dla do dlaczego dlugo dostac dostane gdy gdzie i ich ile im ja jak jaka jaki jakie jest jesli jezeli kiedy kto ktora ktore ktory lub ma mam mi mnie moge mozna moj moja moje musze na nad nie o od oraz po pod potrzebuje przed przez przy sa sie ta tak te tego to trwa trzeba tym u w we wynosi z za ze zeby').split(' '));
const slowa = (s: string) => norm(s).split(/[^a-z0-9]+/).filter(Boolean);

export function tokeny(q: string): string[] {
  return [...new Set(slowa(q))].filter((x) => !PUSTE.has(x) && (x.length > 1 || /\d/.test(x)));
}

/** Skróty, których w tytułach zwykle nie ma. */
const SKROTY: Record<string, string[]> = { jdg: ['dzialalnosc', 'firma', 'firmy', 'firmie'], b2b: ['dzialalnosc', 'samozatrudnienie'], chorobowe: ['l4'], rtv: ['abonament'], oc: ['ubezpieczenie'] };
/** Odmiana słowa: wspólne rdzenie + „emeryturze” → „emerytur”; przy szukaniu przybliżonym także słowo bez dwóch ostatnich liter („bezrobociu” → „bezrobotny”). */
const odmiany = (t: string, przyblizone: boolean) => [...(SKROTY[t] ?? []), ...rdzenie(t), ...(/rze$/.test(t) && t.length > 6 ? [t.slice(0, -2)] : []), ...(przyblizone && t.length > 6 ? [t.slice(0, -2)] : [])];

interface Gotowy { w: WpisPoradnika; t: string[]; d: string[]; g: string[]; n: string[][]; nt: string }
export const przygotuj = (l: WpisPoradnika[]): Gotowy[] => l.map((w) => ({ w, t: slowa(w.t), d: slowa(w.d), g: slowa(w.g), n: w.n.map(slowa), nt: slowa(w.t).join(' ') }));

/** Jak dobrze słowo pasuje do listy słów: 1 – początek słowa, 0,7 – odmiana, 0 – wcale. */
const pasuje = (lista: string[], tok: string, rdz: string[]) => (lista.some((x) => x.startsWith(tok)) ? 1 : rdz.some((r) => lista.some((x) => x.startsWith(r))) ? 0.7 : 0);

/** wszystkie = false: żaden poradnik nie ma wszystkich szukanych słów, pokazujemy najbliższe. */
export function szukajPoradnikow(lista: Gotowy[], q: string): { trafienia: Trafienie[]; wszystkie: boolean } {
  const dokladnie = przeszukaj(lista, q, false);
  return dokladnie.wszystkie ? dokladnie : przeszukaj(lista, q, true);
}

function przeszukaj(lista: Gotowy[], q: string, przyblizone: boolean): { trafienia: Trafienie[]; wszystkie: boolean } {
  const tk = tokeny(q);
  if (!tk.length) return { trafienia: [], wszystkie: false };
  const rdz = tk.map((t) => odmiany(t, przyblizone));
  const fraza = tk.join(' ');
  const wyniki = lista.map((x) => {
    let pkt = 0, trafione = 0;
    const wNaglowku = tk.map(() => false);
    tk.forEach((tok, i) => {
      const a = pasuje(x.t, tok, rdz[i]) * 30, b = pasuje(x.d, tok, rdz[i]) * 10, c = pasuje(x.g, tok, rdz[i]) * 6;
      const n = Math.max(0, ...x.n.map((h) => pasuje(h, tok, rdz[i]))) * 8;
      const max = Math.max(a, b, c, n);
      if (max > 0) { trafione++; pkt += max + (a && b ? 2 : 0) + (a && x.t.includes(tok) ? 4 : 0); }
      wNaglowku[i] = !a && n > 0;
    });
    if (x.nt.startsWith(fraza)) pkt += 12;
    // nagłówek pokazujemy, gdy tytuł sam nie odpowiada na całe pytanie: ten, który pasuje do największej liczby słów
    let naglowek: string | undefined;
    if (wNaglowku.some(Boolean)) {
      let naj = 0;
      x.n.forEach((h, j) => { const s = tk.reduce((sum, tok, i) => sum + pasuje(h, tok, rdz[i]) * (wNaglowku[i] ? 2 : 1), 0); if (s > naj) { naj = s; naglowek = x.w.n[j]; } });
    }
    return { w: x.w, naglowek, pkt: pkt - x.t.length / 20, trafione };
  });
  // najpierw poradniki ze wszystkimi słowami; gdy takich nie ma – z największą ich liczbą, ale co najmniej z połową
  const max = Math.max(...wyniki.map((r) => r.trafione));
  if (max === 0 || max < tk.length / 2) return { trafienia: [], wszystkie: false };
  return { wszystkie: max === tk.length, trafienia: wyniki.filter((r) => r.trafione === max).sort((a, b) => b.pkt - a.pkt).map(({ w, naglowek }) => ({ w, naglowek })) };
}

/** „1 poradnik”, „3 poradniki”, „12 poradników” */
export const ilePoradnikow = (n: number) => `${n} ${n === 1 ? 'poradnik' : n % 10 >= 2 && n % 10 <= 4 && !(n % 100 >= 12 && n % 100 <= 14) ? 'poradniki' : 'poradników'}`;
