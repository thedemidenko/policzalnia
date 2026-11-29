// Roczne rozliczenie składki zdrowotnej przedsiębiorcy – ustawa o świadczeniach opieki zdrowotnej (Dz.U. 2025 poz. 1461):
// art. 81 ust. 2 – skala i liniowy: roczna podstawa = dochód z działalności pomniejszony o składki społeczne niezaliczone do
// kosztów; stawka 9% (skala) albo 4,9% (liniowy); minimalna składka = 9% płacy minimalnej za każdy miesiąc roku składkowego
// (luty – styczeń); ust. 2e–2f – ryczałt: 12 × 9% × (60% / 100% / 180% przeciętnego wynagrodzenia z IV kw. poprzedniego roku)
// zależnie od rocznego przychodu (do 60 000 / do 300 000 / ponad 300 000 zł); ust. 2i–2m – dopłata albo zwrot różnicy między
// składką roczną a sumą wpłat, w dokumencie rozliczeniowym za kwiecień (do 20 maja), zwrot na wniosek w eZUS.
import { zdrowotnaParametry } from './skladki-zus';
import stawki from '../data/stawki.json';

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
export type Forma = 'skala' | 'liniowy' | 'ryczalt';

/** Minimalna miesięczna składka (skala, liniowy) i składki ryczałtowe w roku. */
export function parametryRoku(rok: number) {
  const p = zdrowotnaParametry(rok);
  const min = r2(p.minPodstawa * 0.09);
  const ryczalt = [0.6, 1, 1.8].map((m) => r2(0.09 * r2(m * p.ryczaltPodstawa)));
  type L = Record<string, { zdrowotna_liniowy_limit_odliczenia?: { wartosc: number | null } }>;
  const limitLiniowy = (stawki.lata as L)[String(rok)]?.zdrowotna_liniowy_limit_odliczenia?.wartosc ?? 14100;
  return { min, ryczalt, ryczaltPodstawa: p.ryczaltPodstawa, minPodstawa: p.minPodstawa, limitLiniowy, niepewne: p.niepewne };
}

export interface DaneRozliczenia {
  forma: Forma;
  rok: number;
  /** skala/liniowy: roczny dochód po odjęciu składek społecznych (niezaliczonych do kosztów); ryczałt: przychód roczny minus składki społeczne */
  kwota: number;
  /** suma wpłaconych składek zdrowotnych za rok składkowy (kalendarzowy przy ryczałcie) */
  zaplacono: number;
  /** liczba miesięcy podlegania ubezpieczeniu w roku */
  miesiace?: number;
}

export interface WynikRozliczenia {
  nalezna: number;
  /** dodatnia – dopłata, ujemna – zwrot */
  roznica: number;
  opis: string;
  /** składka do odliczenia: liniowy – do limitu, ryczałt – 50% od przychodu, skala – 0 */
  odliczenie: number;
}

export function rozliczZdrowotna(x: DaneRozliczenia): WynikRozliczenia {
  const p = parametryRoku(x.rok), n = Math.min(12, Math.max(1, Math.round(x.miesiace ?? 12)));
  let nalezna: number, opis: string;
  if (x.forma === 'ryczalt') {
    const i = x.kwota <= 60000 ? 0 : x.kwota <= 300000 ? 1 : 2;
    nalezna = r2(n * p.ryczalt[i]);
    opis = ['przychód do 60 000 zł – 60% przeciętnego wynagrodzenia', 'przychód 60 000–300 000 zł – 100% przeciętnego wynagrodzenia', 'przychód ponad 300 000 zł – 180% przeciętnego wynagrodzenia'][i];
  } else {
    const stopa = x.forma === 'skala' ? 0.09 : 0.049;
    const wg = r2(Math.max(0, x.kwota) * stopa), minimum = r2(n * p.min);
    nalezna = Math.max(wg, minimum);
    opis = wg >= minimum ? `${x.forma === 'skala' ? '9' : '4,9'}% rocznego dochodu` : 'składka minimalna (9% płacy minimalnej miesięcznie)';
  }
  const odliczenie = x.forma === 'liniowy' ? Math.min(nalezna, p.limitLiniowy) : x.forma === 'ryczalt' ? r2(nalezna * 0.5) : 0;
  return { nalezna, roznica: r2(nalezna - Math.max(0, x.zaplacono)), opis, odliczenie };
}
