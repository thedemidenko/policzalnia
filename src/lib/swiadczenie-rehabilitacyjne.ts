// Świadczenie rehabilitacyjne – ustawa zasiłkowa (t.j. Dz.U. 2026 poz. 854):
// art. 18 (po wyczerpaniu zasiłku, najwyżej 12 miesięcy), art. 19 (90% przez 3 miesiące, potem 75%, w ciąży 100%; waloryzacja podstawy),
// art. 22 w zw. z art. 11 ust. 4–5 (za każdy dzień, miesiąc = 30 dni), art. 46–47 (limit podstawy po ustaniu ubezpieczenia).
// Ustawa wypadkowa (t.j. Dz.U. 2025 poz. 1644) art. 9 – 100% przy wypadku przy pracy i chorobie zawodowej.
// Wypadek w drodze do pracy to ubezpieczenie chorobowe: świadczenie 90/75%, choć zasiłek był 100%.
// PIT art. 34 ust. 3 – zaliczka 12% bez kwoty zmniejszającej; składek ZUS i zdrowotnej nie ma.
import { r2 } from './format';
import { limitPodstawy } from './zasilek-po-ustaniu';

export type PrzyczynaSR = 'choroba' | 'ciaza' | 'wypadek' | 'droga' | 'gruzlica';

export const SKLADKI_PRACOWNIKA = 0.1371;
/** 3 miesiące po 30 dni ze stawką 90% */
export const DNI_90 = 90;
/** 12 miesięcy po 30 dni */
export const DNI_MAX = 360;

/** Wskaźniki waloryzacji podstawy według kwartału pierwszego dnia świadczenia (Prezes ZUS, Monitor Polski). Poniżej 100% podstawa się nie zmienia. */
export const WALORYZACJA: Record<string, { procent: number; zrodlo: string }> = {
  '2026-4': { procent: 100.4, zrodlo: 'M.P. 2026 poz. 858' },
  '2027-1': { procent: 97.43, zrodlo: 'M.P. 2026 poz. 1159' },
};

const dodaj = (a: string, n: number) => { const d = new Date(`${a}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const zaliczka12 = (k: number) => Math.round(k * 0.12);

export function wspolczynnikWaloryzacji(start: string): { mnoznik: number; znany: boolean } {
  const klucz = `${start.slice(0, 4)}-${Math.ceil(+start.slice(5, 7) / 3)}`;
  const w = WALORYZACJA[klucz];
  return { mnoznik: w ? Math.max(1, w.procent / 100) : 1, znany: !!w };
}

export interface DaneSR {
  /** przeciętna pensja brutto z 12 miesięcy przed chorobą */
  brutto: number;
  przyczyna?: PrzyczynaSR;
  /** pierwszy dzień niezdolności do pracy (początek okresu zasiłkowego) */
  poczatekL4: string;
  /** na ile miesięcy ZUS przyzna świadczenie (1–12) */
  miesiace?: number;
  /** ubezpieczenie już ustało (np. skończyła się umowa) */
  poUmowie?: boolean;
  /** pełny etat – podstawa nie niższa niż płaca minimalna minus 13,71% */
  placaMinimalna?: number;
}

export function swiadczenieRehabilitacyjne(x: DaneSR) {
  const p = x.przyczyna ?? 'choroba';
  const okresZasilkowy = p === 'ciaza' || p === 'gruzlica' ? 270 : 182;
  const koniecZasilku = dodaj(x.poczatekL4, okresZasilkowy - 1);
  const start = dodaj(x.poczatekL4, okresZasilkowy);
  const wniosekDo = dodaj(koniecZasilku, -42);
  const najpozniejszyKoniec = dodaj(start, DNI_MAX - 1);
  const miesiace = Math.min(12, Math.max(1, Math.round(x.miesiace ?? 12)));
  const dniRazem = miesiace * 30;

  const minimum = x.placaMinimalna ? r2(x.placaMinimalna * (1 - SKLADKI_PRACOWNIKA)) : 0;
  const podstawaZasilku = Math.max(minimum, r2(x.brutto * (1 - SKLADKI_PRACOWNIKA)));
  const wal = wspolczynnikWaloryzacji(start);
  let podstawa = r2(podstawaZasilku * wal.mnoznik);
  const limit = limitPodstawy(start);
  const obcieta = !!x.poUmowie && podstawa > limit.kwota;
  if (obcieta) podstawa = limit.kwota;

  const pelne = p === 'ciaza' || p === 'wypadek';
  const stawka1 = pelne ? 100 : 90;
  const stawka2 = pelne ? 100 : 75;
  const dzien = r2(podstawa / 30);
  const dzien1 = r2(dzien * (stawka1 / 100));
  const dzien2 = r2(dzien * (stawka2 / 100));
  const mies1 = r2(dzien1 * 30);
  const mies2 = r2(dzien2 * 30);
  const dni1 = Math.min(DNI_90, dniRazem);
  const dni2 = dniRazem - dni1;
  return {
    okresZasilkowy, koniecZasilku, start, wniosekDo, najpozniejszyKoniec, koniec: dodaj(start, dniRazem - 1),
    podstawaZasilku, podstawa, obcieta, waloryzacjaZnana: wal.znany, limitNiepewny: !!x.poUmowie && limit.niepewne,
    stawka1, stawka2, dzien1, dzien2,
    mies1, mies2, netto1: r2(mies1 - zaliczka12(mies1)), netto2: r2(mies2 - zaliczka12(mies2)),
    dni1, dni2, razem: r2(dni1 * dzien1 + dni2 * dzien2),
  };
}
