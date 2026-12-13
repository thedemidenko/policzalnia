// Podwyższenie alimentów – inflacja od ostatniego ustalenia, wartość przedmiotu sporu i wyrównanie.
// KRO art. 138 (zmiana stosunków); KPC art. 22 (WPS = świadczenia za rok – przy podwyższeniu różnica × 12), art. 32
// (sąd miejsca zamieszkania uprawnionego), art. 333 § 1 pkt 1 (rygor natychmiastowej wykonalności), art. 753 (zabezpieczenie);
// ustawa o kosztach sądowych w sprawach cywilnych art. 96 ust. 1 pkt 2 (dochodzący alimentów i pozwany o obniżenie bez kosztów),
// art. 13 ust. 1–2 (opłata od pozwu o obniżenie – od WPS). Inflacja: wskaźniki cen GUS (src/data/inflacja.json).
import { r2 } from './format';
import { przelicz, OSTATNI } from './inflacja';
import { oplataSadowa } from './oplata-sadowa';

export interface DanePodwyzszenia {
  obecne: number;
  /** rok i miesiąc wyroku lub ugody, która ustaliła obecne alimenty */
  rok: number;
  mies: number;
  /** żądana kwota – domyślnie obecne alimenty po inflacji, w górę do 10 zł */
  zadane?: number;
  /** ile miesięcy może potrwać sprawa (wyrównanie od dnia pozwu) */
  miesiacyProcesu?: number;
}

export function ocenPodwyzszenie(x: DanePodwyzszenia) {
  const doD = { rok: +OSTATNI.slice(0, 4), mies: +OSTATNI.slice(5, 7) };
  const p = przelicz({ kwota: x.obecne, od: { rok: x.rok, mies: x.mies }, do: doD });
  const poInflacji = p ? r2(p.wartosc) : x.obecne;
  const inflacja = p ? r2(p.skumulowana * 100) : 0;
  const zadane = x.zadane && x.zadane > 0 ? x.zadane : Math.ceil(poInflacji / 10) * 10;
  const roznica = r2(Math.max(0, zadane - x.obecne));
  const wps = r2(roznica * 12);
  const n = Math.max(0, Math.round(x.miesiacyProcesu ?? 6));
  return {
    poInflacji, inflacja, stanNa: OSTATNI, zadane, roznica, wps,
    /** opłata, gdyby to zobowiązany pozwał o obniżenie o tę samą kwotę */
    oplataObnizenie: wps > 0 ? oplataSadowa(wps).oplata : 0,
    wyrownanie: r2(roznica * n),
    rocznie: r2(roznica * 12),
    realnaStrata: r2(Math.max(0, poInflacji - x.obecne)),
  };
}
