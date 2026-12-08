// Osobisty dzień wolności podatkowej: jaka część rocznego kosztu pracy (albo przychodu firmy) idzie na składki i podatki
// i do którego dnia roku „pracujesz na państwo”. Liczymy tylko PIT, składki ZUS i zdrowotną (bez VAT i akcyzy w zakupach).
import { obliczRok } from './wynagrodzenie';
import { obliczB2B, type FormaB2B } from './b2b';
import { rokPracy } from './dni-robocze';

export interface Danina { nazwa: string; kwota: number }
export interface WynikDwp {
  /** podstawa: koszt pracodawcy, brutto albo przychód firmy minus koszty – za rok */
  podstawa: number;
  daniny: Danina[];
  razem: number;
  naReke: number;
  udzial: number;
  /** pierwszy dzień „dla siebie” (ISO) */
  data: string;
  /** dni kalendarzowe pracy na daniny */
  dni: number;
  /** dni robocze pracy na daniny */
  dniRobocze: number;
  /** minuty z 8-godzinnego dnia pracy */
  minutDziennie: number;
}

const r2 = (x: number) => Math.round(x * 100) / 100;
const dniRoku = (rok: number) => ((rok % 4 === 0 && rok % 100 !== 0) || rok % 400 === 0 ? 366 : 365);

/** Data, od której pracujesz na siebie, przy danym udziale danin w roku (dni liczone w górę). */
export function dataWolnosci(rok: number, udzial: number): { data: string; dni: number } {
  const dni = Math.min(dniRoku(rok), Math.ceil(Math.max(0, udzial) * dniRoku(rok)));
  return { data: new Date(Date.UTC(rok, 0, 1 + dni)).toISOString().slice(0, 10), dni };
}

function wynik(rok: number, podstawa: number, daniny: Danina[]): WynikDwp {
  const razem = r2(daniny.reduce((s, d) => s + d.kwota, 0));
  const udzial = podstawa > 0 ? razem / podstawa : 0;
  const { data, dni } = dataWolnosci(rok, udzial);
  return { podstawa: r2(podstawa), daniny, razem, naReke: r2(podstawa - razem), udzial, data, dni, dniRobocze: Math.round(udzial * rokPracy(rok).dni), minutDziennie: Math.round(udzial * 480) };
}

/** Umowa o pracę: roczne składki, zdrowotna i PIT po rozliczeniu PIT-37. `odKosztu` – podstawą jest koszt pracodawcy. */
export function dwpEtat(rok: number, brutto: number, odKosztu = true): WynikDwp {
  const R = obliczRok({ rok, brutto, pit2: 300 });
  const s = R.suma;
  const daniny: Danina[] = [
    { nazwa: 'Składki ZUS z pensji', kwota: r2(s.spoleczne) },
    { nazwa: 'Składka zdrowotna', kwota: r2(s.zdrowotna) },
    { nazwa: 'PIT', kwota: r2(R.pit37.podatek) },
  ];
  if (odKosztu) daniny.push({ nazwa: 'Składki pracodawcy', kwota: r2(s.skladkiPracodawcy) });
  return wynik(rok, odKosztu ? s.kosztPracodawcy : s.brutto, daniny);
}

/** Własna firma (B2B): składki społeczne z FP, zdrowotna i podatek wobec przychodu minus koszty. */
export function dwpFirma(rok: number, faktura: number, forma: FormaB2B, opcje: { stawkaRyczaltu?: number; koszty?: number; etap?: 'start' | 'pref' | 'mzp' | 'pelny' } = {}): WynikDwp {
  const w = obliczB2B({ rok, faktura, forma, stawkaRyczaltu: opcje.stawkaRyczaltu ?? 12, etap: opcje.etap ?? 'pelny', koszty: opcje.koszty ?? 0, chorobowe: true });
  const daniny: Danina[] = [
    { nazwa: 'Składki ZUS', kwota: r2(w.spoleczne + w.fp) },
    { nazwa: 'Składka zdrowotna', kwota: r2(w.zdrowotna) },
    { nazwa: forma === 'ryczalt' ? 'Ryczałt' : 'PIT', kwota: r2(w.podatek) },
  ];
  return wynik(rok, w.przychod - w.koszty, daniny);
}
