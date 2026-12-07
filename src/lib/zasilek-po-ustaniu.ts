// Zasiłek chorobowy po ustaniu zatrudnienia – ustawa zasiłkowa (t.j. Dz.U. 2026 poz. 854):
// art. 7 (niezdolność po ustaniu: najpóźniej 14 dni / 3 miesiące przy chorobach zakaźnych, trwająca bez przerwy ≥ 30 dni),
// art. 8 ust. 1–2 (okres zasiłkowy 182/270 dni; po ustaniu najwyżej 91 dni – nie dotyczy ciąży, gruźlicy i dawców),
// art. 11 (80% / 100%), art. 13 (wyłączenia), art. 36 i 45 (podstawa: 12 miesięcy − 13,71%, nie mniej niż płaca minimalna − 13,71%),
// art. 46 (podstawa po ustaniu ≤ 100% przeciętnego wynagrodzenia z poprzedniego kwartału), art. 61 ust. 1 pkt 2 lit. d (wypłaca ZUS).
// PIT art. 34 ust. 3 – zaliczka 12% od zasiłku, bez kwoty zmniejszającej.
import { r2 } from './format';

export type Przyczyna = 'choroba' | 'ciaza' | 'gruzlica' | 'dawca' | 'wypadek';

/** 100% przeciętnego wynagrodzenia z poprzedniego kwartału (komunikaty Prezesa GUS) – stosowane od 3. miesiąca kwartału przez 3 miesiące. */
export const LIMITY_PODSTAWY: { od: string; kwota: number; zrodlo: string }[] = [
  { od: '2026-09-01', kwota: 9233.13, zrodlo: 'II kw. 2026' },
  { od: '2026-12-01', kwota: 9317.01, zrodlo: 'III kw. 2026 (M.P. 2026 poz. 1122)' },
];

export function limitPodstawy(dzien: string) {
  let w = LIMITY_PODSTAWY[0];
  for (const l of LIMITY_PODSTAWY) if (dzien >= l.od) w = l;
  // po lutym 2027 r. obowiązuje limit z IV kw. 2026 r., znany dopiero w lutym 2027 r.
  return { ...w, niepewne: dzien >= '2027-03-01' };
}

const dni = (a: string, b: string) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86400000);
const dodaj = (a: string, n: number) => { const d = new Date(`${a}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

export interface DanePoUstaniu {
  /** ostatni dzień umowy */
  koniecUmowy: string;
  poczatekL4: string;
  koniecL4: string;
  /** pensja brutto (przeciętna z 12 miesięcy) */
  brutto: number;
  przyczyna?: Przyczyna;
  /** choroba zakaźna lub o objawach ujawniających się po ponad 14 dniach – okno 3 miesięcy */
  zakazna?: boolean;
  /** dni niezdolności w tym samym okresie zasiłkowym przed tym zwolnieniem (przerwa do 60 dni) */
  wczesniej?: number;
  /** emerytura lub renta, nowa praca lub firma, zasiłek dla bezrobotnych, KRUS */
  wykluczenie?: boolean;
  /** ubezpieczenie chorobowe krótsze niż 30 dni (bez doliczeń z art. 4 ust. 2–3) */
  bezWyczekiwania?: boolean;
  placaMinimalna?: number;
}

export interface WynikPoUstaniu {
  przysluguje: boolean;
  powod?: string;
  /** dni zwolnienia przypadające po ustaniu umowy */
  dniPo: number;
  /** dni po ustaniu, za które ZUS zapłaci */
  dniPlatne: number;
  /** dni po ustaniu bez zasiłku (limit 91 dni lub koniec okresu zasiłkowego) */
  dniBez: number;
  limit: number;
  procent: number;
  podstawa: number;
  podstawaPrzedLimitem: number;
  stawkaDzienna: number;
  brutto: number;
  zaliczka: number;
  netto: number;
  koniecWyplaty?: string;
}

export function zasilekPoUstaniu(x: DanePoUstaniu): WynikPoUstaniu {
  const przyczyna = x.przyczyna ?? 'choroba';
  const procent = przyczyna === 'choroba' ? 80 : przyczyna === 'gruzlica' ? 80 : 100;
  const okres = przyczyna === 'ciaza' || przyczyna === 'gruzlica' ? 270 : 182;
  const bezLimitu91 = przyczyna === 'ciaza' || przyczyna === 'gruzlica' || przyczyna === 'dawca';
  const dlugosc = dni(x.poczatekL4, x.koniecL4) + 1;
  const odUstania = dni(x.koniecUmowy, x.poczatekL4); // ≤ 0 – zwolnienie zaczęło się w czasie umowy
  const pierwszyPo = odUstania > 0 ? x.poczatekL4 : dodaj(x.koniecUmowy, 1);
  const dniPo = Math.max(0, dni(pierwszyPo, x.koniecL4) + 1);
  const pustyWynik = (powod: string): WynikPoUstaniu => ({ przysluguje: false, powod, dniPo, dniPlatne: 0, dniBez: dniPo, limit: 0, procent, podstawa: 0, podstawaPrzedLimitem: 0, stawkaDzienna: 0, brutto: 0, zaliczka: 0, netto: 0 });

  if (dniPo === 0) return pustyWynik('Zwolnienie kończy się przed końcem umowy – całość wypłaca się na zwykłych zasadach.');
  if (x.wykluczenie) return pustyWynik('Przy emeryturze lub rencie, nowej pracy albo firmie, zasiłku dla bezrobotnych lub KRUS zasiłek za okres po ustaniu umowy nie przysługuje (art. 13 ust. 1).');
  if (x.bezWyczekiwania) return pustyWynik('Prawo do zasiłku nie powstało w czasie ubezpieczenia (okres wyczekiwania 30 dni), więc nie ma go także po ustaniu umowy (art. 13 ust. 1 pkt 3).');
  if (odUstania > 0) {
    const limitOkna = x.zakazna ? dni(x.koniecUmowy, przesunMiesiace(x.koniecUmowy, 3)) : 14;
    if (odUstania > limitOkna) return pustyWynik(`Niezdolność zaczęła się ${odUstania} dni po końcu umowy – zasiłek przysługuje tylko, gdy zaczęła się najpóźniej ${x.zakazna ? '3 miesiące' : '14 dni'} po ustaniu ubezpieczenia (art. 7).`);
    if (dlugosc < 30) return pustyWynik(`Zwolnienie trwa ${dlugosc} dni – przy chorobie, która zaczęła się po końcu umowy, niezdolność musi trwać bez przerwy co najmniej 30 dni (art. 7).`);
  }
  const wczesniej = Math.max(0, x.wczesniej ?? 0);
  const dniPrzed = odUstania > 0 ? 0 : dni(x.poczatekL4, x.koniecUmowy) + 1;
  const zostaloOkresu = Math.max(0, okres - wczesniej - dniPrzed);
  const limit = Math.min(bezLimitu91 ? Infinity : 91, zostaloOkresu);
  const dniPlatne = Math.min(dniPo, limit);
  const placa = x.placaMinimalna ?? 4806;
  const podstawaPrzedLimitem = r2(Math.max(x.brutto, placa) * (1 - 0.1371));
  const lim = limitPodstawy(pierwszyPo).kwota;
  const podstawa = Math.min(podstawaPrzedLimitem, lim);
  const stawkaDzienna = r2((podstawa * procent) / 100 / 30);
  const brutto = r2(stawkaDzienna * dniPlatne);
  const zaliczka = Math.round(brutto * 0.12);
  return {
    przysluguje: dniPlatne > 0, powod: dniPlatne > 0 ? undefined : 'Okres zasiłkowy został już wykorzystany (art. 13 ust. 2).',
    dniPo, dniPlatne, dniBez: dniPo - dniPlatne, limit: Number.isFinite(limit) ? limit : zostaloOkresu, procent, podstawa, podstawaPrzedLimitem,
    stawkaDzienna, brutto, zaliczka, netto: r2(brutto - zaliczka), koniecWyplaty: dniPlatne > 0 ? dodaj(pierwszyPo, dniPlatne - 1) : undefined,
  };
}

function przesunMiesiace(d: string, n: number): string {
  const [r, m, dz] = d.split('-').map(Number);
  const x = new Date(Date.UTC(r, m - 1 + n, 1));
  const ost = new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + 1, 0)).getUTCDate();
  x.setUTCDate(Math.min(dz, ost));
  return x.toISOString().slice(0, 10);
}
