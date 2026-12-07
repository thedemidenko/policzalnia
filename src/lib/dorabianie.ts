// Limity dorabiania do wcześniejszej emerytury i renty – ustawa o emeryturach i rentach z FUS (t.j. Dz.U. 2026 poz. 1533):
// art. 103 ust. 2 – bez limitów po osiągnięciu wieku 60/65 lat (emeryci); art. 104 ust. 7 – zawieszenie powyżej 130%
// przeciętnego wynagrodzenia za ostatni ogłoszony kwartał; ust. 8 – między 70% a 130% zmniejszenie o kwotę przekroczenia,
// nie więcej niż kwota maksymalnego zmniejszenia; ust. 10 pkt 1 – kwoty przychodu zaokrągla się w górę do pełnych 10 groszy;
// art. 105 – renta rodzinna dla kilku osób: zmniejsza się część osoby z przychodem, maksimum proporcjonalnie do jej części.
// Kwoty maksymalnych zmniejszeń: komunikaty Prezesa ZUS, M.P. 2025 poz. 152 (od 1.03.2025) i M.P. 2026 poz. 220 (od 1.03.2026).
// Renta socjalna – art. 10 ust. 1 ustawy o rencie socjalnej (t.j. Dz.U. 2026 poz. 377) odsyła do art. 104 FUS (maksimum jak przy całkowitej niezdolności).
// Kwoty przychodu 2026 i roczne kwoty graniczne: M.P. 2026 poz. 209, 1157, 1158.

export type Swiadczenie = 'emerytura' | 'calkowita' | 'czesciowa' | 'rodzinna' | 'socjalna';

export interface Maks { calkowita: number; czesciowa: number; rodzinna: number }
const MAKS_2025: Maks = { calkowita: 939.61, czesciowa: 704.75, rodzinna: 798.72 };
const MAKS_2026: Maks = { calkowita: 989.41, czesciowa: 742.10, rodzinna: 841.05 };

/** Kwoty 70% i 130% przeciętnego wynagrodzenia, zaokrąglone w górę do pełnych 10 groszy (art. 104 ust. 10 pkt 1). */
export function progi(przecietne: number): { p70: number; p130: number } {
  const gr = Math.round(przecietne * 100);
  return { p70: Math.ceil((gr * 7) / 100) / 10, p130: Math.ceil((gr * 13) / 100) / 10 };
}

export interface Okres { od: string; do: string; kwartal: string; przecietne: number; p70: number; p130: number; maks: Maks }

const okres = (od: string, doD: string, kwartal: string, przecietne: number, maks: Maks): Okres => ({ od, do: doD, kwartal, przecietne, ...progi(przecietne), maks });

/** Okresy obowiązywania progów (od najstarszego). Nowy okres co kwartał: 1.03, 1.06, 1.09, 1.12. */
export const OKRESY: Okres[] = [
  okres('2025-12-01', '2026-02-28', 'III kw. 2025', 8771.70, MAKS_2025),
  okres('2026-03-01', '2026-05-31', 'IV kw. 2025', 9197.79, MAKS_2026),
  okres('2026-06-01', '2026-08-31', 'I kw. 2026', 9562.88, MAKS_2026),
  okres('2026-09-01', '2026-11-30', 'II kw. 2026', 9233.13, MAKS_2026),
  okres('2026-12-01', '2027-02-28', 'III kw. 2026', 9317.01, MAKS_2026),
];

/** Okres obowiązujący w danym dniu (ISO); poza zakresem – najbliższy (pierwszy albo ostatni). */
export function okresDla(data: string): Okres {
  return OKRESY.find((o) => data >= o.od && data <= o.do) ?? (data < OKRESY[0].od ? OKRESY[0] : OKRESY[OKRESY.length - 1]);
}

export const maksZmniejszenie = (o: Okres, sw: Swiadczenie, osoby = 1) =>
  sw === 'czesciowa' ? o.maks.czesciowa : sw === 'rodzinna' ? Math.round((o.maks.rodzinna / Math.max(1, osoby)) * 100) / 100 : o.maks.calkowita;

export interface WynikMiesiaca {
  status: 'pelne' | 'zmniejszone' | 'zawieszone';
  zmniejszenie: number;
  wyplata: number;
  maks: number;
  przekroczenie: number;
}

/**
 * Wypłata w miesiącu przy danym przychodzie brutto. `swiadczenie` – kwota brutto osoby (przy rencie rodzinnej dla kilku
 * osób – jej część), `osoby` – liczba uprawnionych do renty rodzinnej (równe części).
 */
export function miesiac(przychod: number, sw: Swiadczenie, swiadczenie: number, o: Okres, osoby = 1): WynikMiesiaca {
  const maks = maksZmniejszenie(o, sw, osoby);
  const przekroczenie = Math.max(0, Math.round((przychod - o.p70) * 100) / 100);
  if (przychod > o.p130) return { status: 'zawieszone', zmniejszenie: swiadczenie, wyplata: 0, maks, przekroczenie };
  const zmn = Math.min(przekroczenie, maks, swiadczenie);
  return { status: zmn > 0 ? 'zmniejszone' : 'pelne', zmniejszenie: zmn, wyplata: Math.round((swiadczenie - zmn) * 100) / 100, maks, przekroczenie };
}

const MIESIAC_OD = (rok: number, m: number) => `${rok}-${String(m).padStart(2, '0')}-01`;

export interface WynikRoku {
  roczny70: number;
  roczny130: number;
  suma: number;
  miesiace: (WynikMiesiaca & { p70: number; p130: number })[];
  /** suma zmniejszeń i zawieszonych kwot przy rozliczeniu miesięcznym */
  miesiecznie: number;
  /** przekroczenie rocznej kwoty 70% (górna granica zmniejszenia w rozliczeniu rocznym) */
  przekroczenieRoczne: number;
  status: 'ponizej' | 'miedzy' | 'powyzej';
}

/** Roczne rozliczenie przychodu (12 miesięcy roku `rok`, świadczenie przez cały rok). Kwoty roczne = suma miesięcznych. */
export function rozliczenieRoku(rok: number, przychody: number[], sw: Swiadczenie, swiadczenie: number, osoby = 1): WynikRoku {
  const miesiace = przychody.slice(0, 12).map((p, i) => {
    const o = okresDla(MIESIAC_OD(rok, i + 1));
    return { ...miesiac(p, sw, swiadczenie, o, osoby), p70: o.p70, p130: o.p130 };
  });
  const r2 = (x: number) => Math.round(x * 100) / 100;
  const roczny70 = r2(miesiace.reduce((s, m) => s + m.p70, 0));
  const roczny130 = r2(miesiace.reduce((s, m) => s + m.p130, 0));
  const suma = r2(przychody.slice(0, 12).reduce((s, p) => s + p, 0));
  const miesiecznie = r2(miesiace.reduce((s, m) => s + m.zmniejszenie, 0));
  const przekroczenieRoczne = r2(Math.max(0, suma - roczny70));
  const status = suma <= roczny70 ? 'ponizej' : suma <= roczny130 ? 'miedzy' : 'powyzej';
  return { roczny70, roczny130, suma, miesiace, miesiecznie, przekroczenieRoczne, status };
}
