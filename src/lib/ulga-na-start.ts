// Ulga na start: art. 18 Prawa przedsiębiorców (t.j. Dz.U. 2026 poz. 1484) – 6 miesięcy bez obowiązkowych ubezpieczeń
// społecznych; preferencyjne składki: art. 18a ustawy o systemie ubezpieczeń społecznych – 24 miesiące kalendarzowe.
// Liczenie według biznes.gov.pl (portal/00285, akt. 29.01.2026): start w trakcie miesiąca – ten miesiąc się nie wlicza;
// start 1. dnia – wlicza się (przykład: 7.02.2025 → koniec 31.08.2025).
import { obliczZus } from './skladki-zus';
import { r2 } from './format';

const iso = (r: number, m: number, d: number) => `${r}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
/** Ostatni dzień miesiąca przesuniętego o `o` względem (r, m) – m liczone od 1. */
function koniecMiesiaca(r: number, m: number, o: number): string {
  const x = new Date(Date.UTC(r, m - 1 + o + 1, 0));
  return iso(x.getUTCFullYear(), x.getUTCMonth() + 1, x.getUTCDate());
}
function nastepnyDzien(d: string): string {
  const x = new Date(`${d}T00:00:00Z`); x.setUTCDate(x.getUTCDate() + 1);
  return x.toISOString().slice(0, 10);
}

export interface Harmonogram {
  start: string;
  /** czy miesiąc rozpoczęcia wlicza się do 6 miesięcy (start 1. dnia) */
  pierwszyWliczony: boolean;
  ulgaDo: string;
  prefOd: string;
  prefDo: string;
  /** najwcześniejszy dzień na Mały ZUS Plus (po preferencyjnym ZUS) */
  mzpOd: string;
  /** pełne miesiące ulgi [rok, miesiąc] */
  miesiaceUlgi: [number, number][];
  /** termin zgłoszenia ZUS ZZA (7 dni od startu) */
  zgloszenieDo: string;
}

export function harmonogram(start: string): Harmonogram {
  const [r, m, d] = start.split('-').map(Number);
  const pierwszyWliczony = d === 1;
  const ulgaDo = koniecMiesiaca(r, m, pierwszyWliczony ? 5 : 6);
  const prefOd = nastepnyDzien(ulgaDo);
  const [pr, pm] = prefOd.split('-').map(Number);
  const prefDo = koniecMiesiaca(pr, pm, 23);
  const miesiaceUlgi: [number, number][] = [];
  for (let k = pierwszyWliczony ? 0 : 1; miesiaceUlgi.length < 6; k++) {
    const x = new Date(Date.UTC(r, m - 1 + k, 1));
    miesiaceUlgi.push([x.getUTCFullYear(), x.getUTCMonth() + 1]);
  }
  const z = new Date(`${start}T00:00:00Z`); z.setUTCDate(z.getUTCDate() + 7);
  return { start, pierwszyWliczony, ulgaDo, prefOd, prefDo, mzpOd: nastepnyDzien(prefDo), miesiaceUlgi, zgloszenieDo: z.toISOString().slice(0, 10) };
}

/** Społeczne, których nie płaci się w pełnych miesiącach ulgi – w porównaniu z preferencyjnym ZUS (bez zdrowotnej). */
export function oszczednoscUlgi(start: string, chorobowe = true) {
  const h = harmonogram(start);
  const cache = new Map<number, number>();
  const skl = (rok: number) => {
    if (!cache.has(rok)) cache.set(rok, obliczZus({ rok: Math.min(Math.max(rok, 2026), 2027), etap: 'pref', forma: 'skala', dochod: 0, chorobowe }).typowy.spoleczne);
    return cache.get(rok)!;
  };
  const miesiace = h.miesiaceUlgi.map(([rok, mies]) => ({ rok, mies, kwota: skl(rok) }));
  return { ...h, miesiace, razem: r2(miesiace.reduce((s, x) => s + x.kwota, 0)) };
}
