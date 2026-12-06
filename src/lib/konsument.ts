// Zwrot i reklamacja towaru – ustawa o prawach konsumenta (t.j. Dz.U. 2026 poz. 1244):
// art. 27–28 (14 dni na odstąpienie od umowy na odległość, od objęcia towaru w posiadanie), art. 29 (+12 mies. bez pouczenia),
// art. 30 ust. 2 (wystarczy wysłać oświadczenie), art. 32 (zwrot płatności w 14 dni), art. 34 (odesłanie towaru w 14 dni),
// art. 38 (wyjątki), art. 43c (2 lata odpowiedzialności za brak zgodności z umową), art. 7a (odpowiedź na reklamację w 14 dni).
// Terminy podajemy bez przesuwania na dzień roboczy – oświadczenie można wysłać mailem także w weekend (bezpieczniej).
import { dodajDni } from './kalendarz';

export type Kanal = 'internet' | 'stacjonarny';
export type Towar = 'zwykly' | 'zamowienie' | 'higiena' | 'zywnosc' | 'cyfrowe';

export interface DaneZwrotu {
  kanal: Kanal;
  /** dzień odbioru towaru (internet) albo zakupu (sklep) */
  data: string;
  towar: Towar;
  /** czy sprzedawca poinformował o prawie odstąpienia */
  pouczenie?: boolean;
  /** dłuższy termin zwrotu ze regulaminu sklepu (dni), 0 = brak */
  regulamin?: number;
}

/** data + n miesięcy (art. 112 KC: brak dnia w miesiącu → ostatni dzień miesiąca) */
export function dodajMiesiace(iso: string, n: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const mc = m - 1 + n, rok = y + Math.floor(mc / 12), mies = (mc % 12) + 1;
  const ost = new Date(Date.UTC(rok, mies, 0)).getUTCDate();
  return `${rok}-${String(mies).padStart(2, '0')}-${String(Math.min(d, ost)).padStart(2, '0')}`;
}

export function zwrot(d: DaneZwrotu) {
  const reklamacjaDo = dodajMiesiace(d.data, 24);
  const wyjatek = d.towar !== 'zwykly';
  let ustawowy: string | null = null;
  if (d.kanal === 'internet' && !wyjatek) {
    const koniec14 = dodajDni(d.data, 14);
    ustawowy = d.pouczenie === false ? dodajMiesiace(koniec14, 12) : koniec14;
  }
  const sklepowy = d.regulamin && d.regulamin > 0 ? dodajDni(d.data, d.regulamin) : null;
  return { ustawowy, sklepowy, reklamacjaDo, wyjatek };
}
