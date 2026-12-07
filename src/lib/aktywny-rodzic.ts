// Świadczenia „Aktywny rodzic” (babciowe) – stan prawny XII 2026:
// ustawa z 15.05.2024 r. o wspieraniu rodziców w aktywności zawodowej oraz w wychowaniu dziecka – „Aktywny rodzic”
// (t.j. Dz.U. 2026 poz. 532 ze zm.): art. 10 (podstawy składek 100% / 50% / 30% minimalnego wynagrodzenia),
// art. 11 (1500/1900 zł, 12.–35. miesiąc), art. 15 (żłobek: nie więcej niż opłata, opłata ≤ koszt z obwieszczenia),
// art. 20 (aktywnie w domu 500 zł), art. 47 (prawo od miesiąca złożenia wniosku).
// Koszt pobytu w żłobku 1.04.2026–31.03.2027: 2200 zł (M.P. 2026 poz. 318). Zwolnienie z PIT: art. 21 ust. 1 pkt 8f updof.
import stawki from '../data/stawki.json';

export const KWOTA = 1500;
export const KWOTA_NIEPELNOSPRAWNE = 1900;
export const KWOTA_DOM = 500;
/** maksymalna miesięczna opłata rodzica (bez wyżywienia), przy której przysługuje „aktywnie w żłobku” */
export const KOSZT_ZLOBKA = 2200;

/** rodzaj aktywności zawodowej rodzica */
export type Tytul =
  | 'skladki' // etat, zlecenie, JDG na pełnym ZUS, zasiłek macierzyński/chorobowy (od dotychczasowej podstawy)
  | 'preferencyjne' // JDG na preferencyjnym ZUS lub Małym ZUS Plus – próg 30%
  | 'ulga-na-start' // traktowana jak podstawa 30%
  | 'krus' // rolnik – traktowany jak podstawa 100%
  | 'brak'; // brak pracy, urlop wychowawczy, zlecenie studenta do 26 lat, umowa o dzieło

export interface Rodzic {
  tytul: Tytul;
  /** miesięczna podstawa składek emerytalnych i rentowych (zł) – dla 'skladki' i 'preferencyjne' */
  podstawa?: number;
}

export interface DaneAR {
  /** ukończone miesiące życia dziecka */
  wiekMies: number;
  /** dziecko chodzi do żłobka, klubu dziecięcego lub do dziennego opiekuna */
  zlobek?: boolean;
  /** miesięczna opłata rodzica za żłobek bez wyżywienia (zł) */
  oplata?: number;
  niepelnosprawne?: boolean;
  /** rodzic samodzielnie wychowujący dziecko */
  samodzielnie?: boolean;
  /** opieka naprzemienna z wyroku sądu – połowa kwoty */
  naprzemienna?: boolean;
  a: Rodzic;
  b?: Rodzic;
  rok?: number;
}

export interface WynikAR {
  kod: 'praca' | 'zlobek' | 'dom';
  nazwa: string;
  przysluguje: boolean;
  kwota: number;
  powod?: string;
}

export function placaMinimalna(rok: number): number {
  const l = (stawki.lata as Record<string, { placa_minimalna?: { wartosc: number | null } }>)[String(rok)];
  return l?.placa_minimalna?.wartosc ?? 4806;
}

/** Podstawa przyjmowana do warunku i próg minimalny dla jednego rodzica. */
export function liczonaPodstawa(r: Rodzic, minimalna: number): { podstawa: number; prog: number } {
  switch (r.tytul) {
    case 'krus': return { podstawa: minimalna, prog: 0.5 * minimalna };
    case 'ulga-na-start': return { podstawa: 0.3 * minimalna, prog: 0.3 * minimalna };
    case 'preferencyjne': return { podstawa: Math.max(0, r.podstawa ?? 0), prog: 0.3 * minimalna };
    case 'skladki': return { podstawa: Math.max(0, r.podstawa ?? 0), prog: 0.5 * minimalna };
    default: return { podstawa: 0, prog: 0.5 * minimalna };
  }
}

const zl = (n: number) => `${Math.round(n).toLocaleString('pl-PL')} zł`;

/** Czy rodzice spełniają warunek aktywności zawodowej z art. 10. */
export function warunekPracy(x: DaneAR): { ok: boolean; powod?: string; razem: number; minimalna: number } {
  const minimalna = placaMinimalna(x.rok ?? 2026);
  const pa = liczonaPodstawa(x.a, minimalna);
  if (x.samodzielnie || !x.b) {
    const ok = x.a.tytul !== 'brak' && pa.podstawa >= minimalna - 0.005;
    return { ok, razem: pa.podstawa, minimalna, powod: ok ? undefined : `Rodzic samodzielnie wychowujący dziecko musi mieć podstawę składek co najmniej ${zl(minimalna)} (100% minimalnego wynagrodzenia).` };
  }
  const pb = liczonaPodstawa(x.b, minimalna);
  const razem = pa.podstawa + pb.podstawa;
  const braki: string[] = [];
  if (x.a.tytul === 'brak' || pa.podstawa < pa.prog - 0.005) braki.push(`pierwszy rodzic ma za niską podstawę (wymagane co najmniej ${zl(pa.prog)})`);
  if (x.b.tytul === 'brak' || pb.podstawa < pb.prog - 0.005) braki.push(`drugi rodzic ma za niską podstawę (wymagane co najmniej ${zl(pb.prog)})`);
  if (razem < minimalna - 0.005) braki.push(`łączna podstawa ${zl(razem)} jest niższa niż ${zl(minimalna)}`);
  return { ok: braki.length === 0, razem, minimalna, powod: braki.length ? `Brakuje: ${braki.join('; ')}.` : undefined };
}

export function aktywnyRodzic(x: DaneAR): WynikAR[] {
  const pelna = x.niepelnosprawne ? KWOTA_NIEPELNOSPRAWNE : KWOTA;
  const dziel = x.naprzemienna ? 0.5 : 1;
  const wiekOk = x.wiekMies >= 12 && x.wiekMies <= 35;
  const wynik: WynikAR[] = [];

  // aktywnie w żłobku
  if (x.zlobek) {
    const oplata = Math.max(0, x.oplata ?? 0);
    let powod: string | undefined;
    if (x.wiekMies > 47) powod = 'Świadczenie przysługuje najdłużej do końca roku szkolnego, w którym dziecko kończy 3 lata (wyjątkowo 4).';
    else if (oplata <= 0) powod = 'Świadczenie pokrywa opłatę rodzica – bez opłaty (np. żłobek bezpłatny) nie ma czego dofinansować.';
    else if (oplata > KOSZT_ZLOBKA) powod = `Opłata ${zl(oplata)} przekracza limit ${zl(KOSZT_ZLOBKA)} – przy droższym żłobku świadczenie w ogóle nie przysługuje.`;
    const kwota = powod ? 0 : Math.min(pelna * dziel, oplata * dziel);
    wynik.push({ kod: 'zlobek', nazwa: 'Aktywnie w żłobku', przysluguje: !powod, kwota: Math.round(kwota * 100) / 100, powod });
  }

  // aktywni rodzice w pracy – dziecko nie może chodzić do żłobka ani przedszkola
  if (!x.zlobek) {
    const w = warunekPracy(x);
    const powod = !wiekOk ? 'Przysługuje od miesiąca, w którym dziecko kończy 12 miesięcy, do miesiąca przed ukończeniem 36 miesięcy.' : w.powod;
    wynik.push({ kod: 'praca', nazwa: 'Aktywni rodzice w pracy', przysluguje: !powod, kwota: powod ? 0 : pelna * dziel, powod });
  }

  // aktywnie w domu – bez warunku pracy
  wynik.push({
    kod: 'dom', nazwa: 'Aktywnie w domu', przysluguje: wiekOk, kwota: wiekOk ? KWOTA_DOM * dziel : 0,
    powod: wiekOk ? undefined : 'Przysługuje od miesiąca, w którym dziecko kończy 12 miesięcy, do miesiąca przed ukończeniem 36 miesięcy.',
  });
  return wynik;
}

/** Najkorzystniejsze z przysługujących świadczeń (można pobierać tylko jedno na dziecko w miesiącu). */
export function najlepsze(w: WynikAR[]): WynikAR | null {
  const ok = w.filter((x) => x.przysluguje);
  return ok.length ? ok.reduce((a, b) => (b.kwota > a.kwota ? b : a)) : null;
}
