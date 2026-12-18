// Upadłość konsumencka – szacunek planu spłaty wierzycieli (Prawo upadłościowe, t.j. Dz.U. 2026 poz. 913).
// art. 63 ust. 1a–1b: część dochodu poza masą upadłości – 150% kryterium z art. 8 ust. 1 ustawy o pomocy społecznej
//   (osoba samotna 1010 zł, osoba w rodzinie 823 zł – od 1.01.2025, kolejna weryfikacja od 1.01.2028).
// art. 491⁹: wynagrodzenie syndyka od 1/4 do 2× przeciętnego wynagrodzenia w sektorze przedsiębiorstw z IV kw. roku
//   poprzedniego (IV kw. 2025: 9228,30 zł, obwieszczenie Prezesa GUS z 22.01.2026), wyjątkowo do 4×.
// art. 491¹⁵: plan do 36 mies.; przy umyślnym lub rażąco niedbałym zadłużeniu 36–84 mies.; spłata ≥70% → plan maks. 12 mies.,
//   ≥50% → maks. 24 mies. art. 491¹⁶: brak możliwości spłat → umorzenie bez planu (trwale) albo warunkowe (5 lat).
// art. 342a: z ceny sprzedanego mieszkania upadły dostaje równowartość czynszu najmu za 12–24 miesiące.

const r2 = (x: number) => Math.round(Math.round(x * 1e6) / 1e4) / 100;

export const KRYTERIUM_SAMOTNA = 1010;
export const KRYTERIUM_RODZINA = 823;
export const PRZECIETNE_IV_KW = 9228.3;
export const SYNDYK_MIN = r2(PRZECIETNE_IV_KW / 4);
export const SYNDYK_MAX = r2(PRZECIETNE_IV_KW * 2);
export const OPLATA_WNIOSEK = 30;

/** Część miesięcznego dochodu, która nie wchodzi do masy upadłości (art. 63 ust. 1a–1b). */
export function dochodChroniony(osobyNaUtrzymaniu: number): number {
  const n = Math.max(0, Math.floor(osobyNaUtrzymaniu));
  return n === 0 ? r2(1.5 * KRYTERIUM_SAMOTNA) : r2((n + 1) * 1.5 * KRYTERIUM_RODZINA);
}

export interface DaneUpadlosci {
  dochod: number; // miesięczny dochód netto
  osoby: number; // osoby na utrzymaniu (bez upadłego)
  koszty: number; // realne miesięczne koszty utrzymania (czynsz, jedzenie, leki)
  dlugi: number;
  majatek: number; // wartość rzeczy do sprzedaży bez mieszkania
  mieszkanie: number; // wartość mieszkania lub domu, w którym mieszka upadły (0 – brak)
  czynsz: number; // przeciętny czynsz najmu podobnego lokalu w okolicy
  umyslnie: boolean; // zadłużenie umyślne lub z rażącego niedbalstwa
}

export type Wariant = 'plan' | 'bez-planu';

export interface WynikUpadlosci {
  chroniony: number;
  zostaje: number; // ile zostaje na życie (więcej z: chroniony, koszty)
  rata: number;
  dlaUpadlegoZMieszkania: [number, number];
  zLikwidacji: number; // do podziału z majątku po odliczeniu kwoty mieszkaniowej (minimum 12 mies.)
  koszty: number; // przyjęte minimalne koszty postępowania (wynagrodzenie syndyka – dolna granica)
  wariant: Wariant;
  miesiace: number;
  splacone: number;
  procent: number;
  umorzone: number;
  opis: string;
}

export function planSplaty(d: DaneUpadlosci): WynikUpadlosci {
  const dlugi = Math.max(0, d.dlugi);
  const chroniony = dochodChroniony(d.osoby);
  const zostaje = r2(Math.max(chroniony, Math.max(0, d.koszty)));
  const rata = r2(Math.max(0, Math.max(0, d.dochod) - zostaje));
  const czynsz = Math.max(0, d.czynsz);
  const mieszkanie = Math.max(0, d.mieszkanie);
  const dlaUpadlego: [number, number] = mieszkanie > 0 ? [r2(Math.min(mieszkanie, 12 * czynsz)), r2(Math.min(mieszkanie, 24 * czynsz))] : [0, 0];
  const zLikwidacji = r2(Math.max(0, d.majatek) + mieszkanie - dlaUpadlego[0]);
  const koszty = SYNDYK_MIN;
  const pula = (m: number) => Math.max(0, zLikwidacji + rata * m - koszty);
  const doSplaty = (m: number) => Math.min(dlugi, pula(m));

  if (rata <= 0 && zLikwidacji <= koszty) {
    return {
      chroniony, zostaje, rata: 0, dlaUpadlegoZMieszkania: dlaUpadlego, zLikwidacji, koszty, wariant: 'bez-planu', miesiace: 0,
      splacone: 0, procent: 0, umorzone: r2(dlugi),
      opis: d.umyslnie
        ? 'Brak nadwyżki ponad koszty życia. Przy długach zaciągniętych umyślnie sąd może odmówić umorzenia, chyba że przemawiają za nim względy słuszności lub humanitarne (art. 491¹⁴ᵃ).'
        : 'Brak nadwyżki ponad koszty życia i majątku. Jeśli to stan trwały (np. wiek, choroba), sąd umarza długi bez planu spłaty; jeśli przejściowy – warunkowo, na 5 lat (art. 491¹⁶).',
    };
  }

  let miesiace: number;
  const wystarczy = () => rata > 0 ? Math.max(0, Math.ceil((dlugi + koszty - zLikwidacji) / rata)) : 0;
  if (d.umyslnie) {
    miesiace = Math.min(84, Math.max(36, wystarczy()));
  } else if (dlugi > 0 && doSplaty(12) >= 0.7 * dlugi) {
    miesiace = Math.min(12, Math.max(1, wystarczy()));
  } else if (dlugi > 0 && doSplaty(24) >= 0.5 * dlugi) {
    miesiace = Math.min(24, Math.max(1, wystarczy()));
  } else {
    miesiace = rata > 0 ? Math.min(36, Math.max(1, wystarczy())) : 0;
  }
  const splacone = r2(doSplaty(miesiace));
  const procent = dlugi > 0 ? r2((splacone / dlugi) * 100) : 0;
  const umorzone = r2(dlugi - splacone);
  const opis = d.umyslnie
    ? `Przy zadłużeniu umyślnym lub z rażącego niedbalstwa plan trwa od 36 do 84 miesięcy (art. 491¹⁵ ust. 1a).`
    : procent >= 70 && miesiace <= 12
      ? 'Spłata co najmniej 70% długów – plan nie może trwać dłużej niż rok (art. 491¹⁵ ust. 1b).'
      : procent >= 50 && miesiace <= 24
        ? 'Spłata co najmniej 50% długów – plan nie może trwać dłużej niż 2 lata (art. 491¹⁵ ust. 1c).'
        : 'Plan trwa najwyżej 36 miesięcy; po jego wykonaniu sąd umarza resztę długów (art. 491¹⁵ i 491²¹).';
  return { chroniony, zostaje, rata, dlaUpadlegoZMieszkania: dlaUpadlego, zLikwidacji, koszty, wariant: 'plan', miesiace, splacone, procent, umorzone, opis };
}
