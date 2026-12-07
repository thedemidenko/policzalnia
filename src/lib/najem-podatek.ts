// Kalkulator podatku od najmu (/firma/podatek-od-najmu/) – harmonogram wpłat, kwartalnie, rentowność. Prosty widżet
// poradnika ryczalt-od-najmu korzysta z ./najem.ts. Ryczałt od najmu prywatnego – ustawa o zryczałtowanym podatku dochodowym (t.j. Dz.U. 2025 poz. 843 ze zm.):
// art. 6 ust. 1a – przychody z najmu poza działalnością tylko ryczałtem, bez kosztów;
// art. 12 ust. 1 pkt 4 – 8,5% przychodów do 100 000 zł i 12,5% od nadwyżki; od 1.01.2027 (Dz.U. 2026 poz. 1585)
//   15% od nadwyżki, gdy przychód pochodzi od podmiotu powiązanego (art. 23m ust. 1 pkt 4 ustawy o PIT);
// art. 12 ust. 6 i 13 – małżonkowie ze wspólnością: po połowie (każde z progiem 100 000 zł) albo całość przez jedno
//   z nich na podstawie oświadczenia – wtedy próg 200 000 zł;
// art. 21 ust. 1, 1a – wpłaty do 20. dnia następnego miesiąca (kwartalnie – po kwartale), za grudzień / IV kwartał do 20 stycznia;
// art. 21 ust. 2 pkt 2 – PIT-28 od 15 lutego do 30 kwietnia;
// Ordynacja podatkowa art. 63 § 1 – podstawę i podatek zaokrągla się do pełnych złotych; art. 12 § 5 – termin w sobotę
//   lub dzień wolny przesuwa się na następny dzień roboczy.
import { terminRoboczy } from './kalendarz';

export const PROG = 100_000;
export const STAWKA_NISKA = 0.085;
export const STAWKA_WYSOKA = 0.125;
export const STAWKA_POWIAZANY = 0.15; // od 2027

const zl = (n: number) => Math.round(n + 1e-9); // art. 63 § 1 – 50 gr i więcej w górę
const pad = (n: number) => String(n).padStart(2, '0');

export const stawkaNadwyzki = (rok: number, powiazany: boolean) => (powiazany && rok >= 2027 ? STAWKA_POWIAZANY : STAWKA_WYSOKA);

/** ryczałt od przychodu (bez zaokrągleń) przy danym przychodzie narastająco przed okresem */
export function ryczaltOd(przychod: number, przed: number, prog: number, stawkaWys: number) {
  const pod = Math.max(0, Math.min(przychod, prog - przed));
  const nad = Math.max(0, przychod - pod);
  return { pod, nad, kwota: pod * STAWKA_NISKA + nad * stawkaWys };
}

export interface Wplata {
  okres: string; // np. „styczeń” albo „I kwartał”
  przychod: number;
  narastajaco: number;
  ryczalt: number;
  nadwyzka: number; // część przychodu ponad próg
  termin: string; // ISO, po przesunięciu z weekendu/święta
}

export interface DaneNajmu {
  rok: number;
  /** przychód w każdym z 12 miesięcy (zł) – dla całego najmu, przed podziałem między małżonków */
  miesiace: number[];
  /** sam – jedna osoba; polowa – małżonkowie po połowie; jedno – małżonkowie, całość przez jedno (oświadczenie) */
  rozliczenie: 'sam' | 'polowa' | 'jedno';
  powiazany?: boolean;
  kwartalnie?: boolean;
}

const NAZWY = ['styczeń', 'luty', 'marzec', 'kwiecień', 'maj', 'czerwiec', 'lipiec', 'sierpień', 'wrzesień', 'październik', 'listopad', 'grudzień'];
const KW = ['I kwartał', 'II kwartał', 'III kwartał', 'IV kwartał'];

/** harmonogram wpłat jednej osoby */
export function harmonogram(rok: number, miesiace: number[], prog: number, stawkaWys: number, kwartalnie = false): Wplata[] {
  const okresy: { nazwa: string; kwota: number; koniec: number }[] = kwartalnie
    ? KW.map((n, q) => ({ nazwa: n, kwota: miesiace.slice(3 * q, 3 * q + 3).reduce((s, x) => s + x, 0), koniec: 3 * q + 3 }))
    : NAZWY.map((n, m) => ({ nazwa: n, kwota: miesiace[m] ?? 0, koniec: m + 1 }));
  let nar = 0;
  return okresy.filter((o) => o.kwota > 0).map((o) => {
    const p = zl(o.kwota);
    const r = ryczaltOd(p, nar, prog, stawkaWys);
    nar += p;
    const termin = o.koniec === 12 ? `${rok + 1}-01-20` : `${rok}-${pad(o.koniec + 1)}-20`;
    return { okres: o.nazwa, przychod: p, narastajaco: nar, ryczalt: zl(r.kwota), nadwyzka: r.nad, termin: terminRoboczy(termin) };
  });
}

export interface Osoba {
  przychod: number;
  ryczalt: number; // roczny wg PIT-28
  wplaty: Wplata[];
  wplacono: number;
  doplata: number; // PIT-28: ryczałt roczny − wpłaty (różnica z zaokrągleń)
  nadwyzka: number;
  prog: number;
}

export function osoba(rok: number, miesiace: number[], prog: number, stawkaWys: number, kwartalnie = false): Osoba {
  const wplaty = harmonogram(rok, miesiace, prog, stawkaWys, kwartalnie);
  const przychod = zl(miesiace.reduce((s, x) => s + x, 0));
  const r = ryczaltOd(przychod, 0, prog, stawkaWys);
  const ryczalt = zl(r.kwota);
  const wplacono = wplaty.reduce((s, w) => s + w.ryczalt, 0);
  return { przychod, ryczalt, wplaty, wplacono, doplata: ryczalt - wplacono, nadwyzka: r.nad, prog };
}

export function podatekOdNajmu(d: DaneNajmu) {
  const sw = stawkaNadwyzki(d.rok, !!d.powiazany);
  const m = Array.from({ length: 12 }, (_, i) => Math.max(0, d.miesiace[i] ?? 0));
  const osoby: Osoba[] = d.rozliczenie === 'polowa'
    ? [0, 1].map(() => osoba(d.rok, m.map((x) => x / 2), PROG, sw, d.kwartalnie))
    : [osoba(d.rok, m, d.rozliczenie === 'jedno' ? 2 * PROG : PROG, sw, d.kwartalnie)];
  const przychod = m.reduce((s, x) => s + x, 0);
  const ryczalt = osoby.reduce((s, o) => s + o.ryczalt, 0);
  return {
    przychod, ryczalt, osoby, stawkaWysoka: sw,
    netto: przychod - ryczalt,
    efektywna: przychod > 0 ? ryczalt / przychod : 0,
    pit28: { od: `${d.rok + 1}-02-15`, do: terminRoboczy(`${d.rok + 1}-04-30`) },
  };
}

/** miesiące najmu: czynsz od miesiąca `od` do `do` (1–12 włącznie) */
export const czynszMiesiace = (czynsz: number, od = 1, doM = 12) => Array.from({ length: 12 }, (_, i) => (i + 1 >= od && i + 1 <= doM ? czynsz : 0));

export interface DaneRentownosci {
  cena: number;
  kosztyZakupuProc: number; // % ceny: PCC, notariusz, prowizja
  remont: number;
  czynsz: number; // miesięcznie
  pustostan: number; // miesięcy w roku bez najemcy
  kosztyRoczne: number; // płacone przez właściciela: wspólnota, ubezpieczenie, podatek od nieruchomości, naprawy
  rok: number;
  rozliczenie?: 'sam' | 'polowa' | 'jedno';
}

export function rentownosc(d: DaneRentownosci) {
  const inwestycja = d.cena * (1 + d.kosztyZakupuProc / 100) + d.remont;
  const miesiace = Math.max(0, Math.min(12, 12 - d.pustostan));
  const przychodPelny = d.czynsz * 12;
  const przychod = d.czynsz * miesiace;
  const pod = podatekOdNajmu({ rok: d.rok, miesiace: czynszMiesiace(d.czynsz, 1, miesiace), rozliczenie: d.rozliczenie ?? 'sam' });
  const zysk = przychod - d.kosztyRoczne - pod.ryczalt;
  return {
    inwestycja, przychod, przychodPelny, ryczalt: pod.ryczalt, zysk,
    brutto: inwestycja > 0 ? przychodPelny / inwestycja : 0,
    netto: inwestycja > 0 ? zysk / inwestycja : 0,
    zwrotLat: zysk > 0 ? inwestycja / zysk : Infinity,
    miesiecznie: zysk / 12,
  };
}
