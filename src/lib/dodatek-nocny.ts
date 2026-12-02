// Dodatek za pracę w porze nocnej – Kodeks pracy art. 151⁷ (pora nocna: 8 godzin między 21:00 a 7:00, ustala pracodawca;
// „pracujący w nocy” – co najmniej 3 godziny w nocy w każdej dobie albo 1/4 czasu pracy w okresie rozliczeniowym)
// i art. 151⁸ (20% stawki godzinowej z płacy minimalnej za każdą godzinę; ryczałt przy pracy stale poza zakładem).
// Stawka godzinowa z płacy minimalnej = płaca minimalna ÷ wymiar czasu pracy pełnego etatu w danym miesiącu.
// Dodatek nie wlicza się do płacy minimalnej (art. 6 ust. 5 pkt 4 ustawy o minimalnym wynagrodzeniu).
import { r2 } from './format';
import { godzinyPelnegoEtatu } from './stawka-godzinowa';
import { obliczMiesiac, placaMinimalna } from './wynagrodzenie';

/** Dodatek za 1 godzinę nocną w danym miesiącu (zaokrąglony do grosza). */
export const stawkaNocna = (rok: number, miesiac: number, procent = 20) =>
  r2((placaMinimalna(rok) / godzinyPelnegoEtatu(rok, miesiac)) * (procent / 100));

const minuty = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return Number.isFinite(h) ? h * 60 + (m || 0) : NaN;
};

/** Ile godzin jednej zmiany przypada na porę nocną (pora od `poraOd` przez 8 godzin, np. 22 → 22:00–6:00).
 *  Zmiana może przechodzić przez północ. Zwraca też całą długość zmiany. */
export function godzinyNocneZmiany(start: string, koniec: string, poraOd = 22): { nocne: number; zmiana: number } {
  const s = minuty(start); let k = minuty(koniec);
  if (!Number.isFinite(s) || !Number.isFinite(k)) return { nocne: 0, zmiana: 0 };
  if (k <= s) k += 24 * 60;
  let nocne = 0;
  // okna nocne z poprzedniej, tej i następnej doby
  for (const d of [-1, 0, 1]) {
    const a = poraOd * 60 + d * 24 * 60, b = a + 8 * 60;
    nocne += Math.max(0, Math.min(k, b) - Math.max(s, a));
  }
  return { nocne: r2(nocne / 60), zmiana: r2((k - s) / 60) };
}

export interface DaneNocne {
  rok: number;
  miesiac: number;
  godzinyNocne: number;
  /** procent dodatku – 20% z Kodeksu pracy, wyżej z układu zbiorowego lub regulaminu */
  procent?: number;
  /** pensja brutto – do policzenia, ile dodatek daje na rękę */
  pensja?: number;
}

export interface WynikNocny {
  stawka: number;
  dodatek: number;
  /** o ile rośnie wypłata na rękę (gdy podano pensję) */
  netto?: number;
}

export function obliczDodatekNocny(x: DaneNocne): WynikNocny {
  const stawka = stawkaNocna(x.rok, x.miesiac, x.procent ?? 20);
  const dodatek = r2(stawka * Math.max(0, x.godzinyNocne));
  const w: WynikNocny = { stawka, dodatek };
  if (x.pensja && x.pensja > 0) {
    const n = (b: number) => obliczMiesiac({ rok: x.rok, brutto: b, pit2: 300 }).netto;
    w.netto = r2(n(x.pensja + dodatek) - n(x.pensja));
  }
  return w;
}

/** Dodatek w każdym miesiącu roku przy tej samej liczbie godzin nocnych. */
export const rokNocny = (rok: number, godzinyNocne: number, procent = 20) =>
  Array.from({ length: 12 }, (_, i) => {
    const stawka = stawkaNocna(rok, i + 1, procent);
    return { miesiac: i + 1, godziny: godzinyPelnegoEtatu(rok, i + 1), stawka, dodatek: r2(stawka * godzinyNocne) };
  });
