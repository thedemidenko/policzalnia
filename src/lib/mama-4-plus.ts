// Rodzicielskie świadczenie uzupełniające („Mama 4 plus”) – ustawa z 31.01.2019 r. (tekst jednolity Dz.U. 2025 poz. 1577):
//   art. 3 ust. 1 – matka, która urodziła i wychowała lub wychowała co najmniej 4 dzieci; ojciec – po śmierci matki,
//   porzuceniu dzieci lub długotrwałym zaprzestaniu ich wychowywania przez matkę; ust. 2 – 10 lat ośrodka interesów
//   życiowych w Polsce po 16. roku życia; ust. 3 – wiek 60 (matka) / 65 (ojciec) i brak dochodu zapewniającego niezbędne
//   środki utrzymania; ust. 9 – nie przysługuje przy emeryturze lub rencie co najmniej w wysokości najniższej emerytury;
//   art. 7 ust. 1–2 – do wysokości najniższej emerytury, przy niższej emeryturze dopełnienie; ust. 3 – od 1. dnia miesiąca
//   wydania decyzji. Kryterium „niezbędnych środków utrzymania” ZUS mierzy najniższą emeryturą (NSA III OSK 219/25).
import { MINIMALNA, nettoEmerytury } from './emerytura';

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export interface DaneM4 {
  rola: 'matka' | 'ojciec';
  wiek: number;
  dzieci: number;
  lataWPolsce: number;
  /** ojciec: matka zmarła, porzuciła dzieci lub długotrwale zaprzestała ich wychowywania */
  ojciecWarunek?: boolean;
  /** emerytura lub renta brutto (0 – brak) */
  swiadczenie: number;
  /** inne dochody miesięcznie (praca, najem, gospodarstwo) – netto */
  inne: number;
  /** najniższa emerytura (domyślnie obowiązująca) */
  minimalna?: number;
}
export interface WarunekM4 { nazwa: string; ok: boolean }
export interface WynikM4 {
  warunki: WarunekM4[];
  spelnia: boolean;
  /** kwota świadczenia brutto (dopełnienie do najniższej emerytury) */
  kwota: number;
  /** emerytura + świadczenie brutto */
  razemBrutto: number;
  razemNetto: number;
  /** dochód (świadczenie netto + inne) porównany z najniższą emeryturą netto */
  dochod: number;
  progNetto: number;
  ryzyko: 'brak' | 'niskie' | 'wysokie';
}

export function mama4plus(d: DaneM4): WynikM4 {
  const MIN = d.minimalna ?? MINIMALNA;
  const sw = Math.max(0, d.swiadczenie), inne = Math.max(0, d.inne);
  const wiekMin = d.rola === 'matka' ? 60 : 65;
  const warunki: WarunekM4[] = [
    { nazwa: d.rola === 'matka' ? 'co najmniej 4 urodzonych lub wychowanych dzieci' : 'co najmniej 4 wychowanych dzieci', ok: d.dzieci >= 4 },
    { nazwa: `wiek co najmniej ${wiekMin} lat`, ok: d.wiek >= wiekMin },
    { nazwa: '10 lat życia w Polsce po 16. roku życia', ok: d.lataWPolsce >= 10 },
    { nazwa: 'emerytura lub renta niższa niż najniższa emerytura', ok: sw < MIN },
  ];
  if (d.rola === 'ojciec') warunki.splice(1, 0, { nazwa: 'matka zmarła, porzuciła dzieci lub przestała je wychowywać', ok: !!d.ojciecWarunek });
  const spelnia = warunki.every((w) => w.ok);
  const kwota = spelnia ? r2(MIN - sw) : 0;
  const razemBrutto = r2(sw + kwota);
  const razemNetto = nettoEmerytury(razemBrutto);
  const progNetto = nettoEmerytury(MIN);
  const dochod = r2((sw > 0 ? nettoEmerytury(sw) : 0) + inne);
  const ryzyko: WynikM4['ryzyko'] = !spelnia ? 'brak' : dochod >= progNetto ? 'wysokie' : 'niskie';
  return { warunki, spelnia, kwota, razemBrutto, razemNetto, dochod, progNetto, ryzyko };
}
