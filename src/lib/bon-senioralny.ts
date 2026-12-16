// Bon senioralny – ustawa z 11.06.2026 r. o osobach starszych i koordynacji opieki długoterminowej (Dz.U. 2026 poz. 986):
//   art. 24 (65+), art. 25 (usługi wsparcia), art. 26 ust. 1 (niezaspokojone potrzeby, obywatelstwo, dochód ≤ 3410 zł –
//   średnia z 3 miesięcy przed wnioskiem, dochód wg art. 3 pkt 1 ustawy o świadczeniach rodzinnych: przychód minus PIT
//   i składki), ust. 2 (waloryzacja od 1 marca wskaźnikiem waloryzacji emerytur), art. 27 (wyłączenia; ust. 2 – doraźnie do 14 dni).
// Rozporządzenie RM z 29.09.2026 r. – Program Bonu Senioralnego na lata 2026–2028 (Dz.U. 2026 poz. 1277):
//   § 2 ust. 3 (bez opłat), ust. 5 (umowa najdłużej do końca roku), ust. 6 (kolejność: potrzeby, potem wiek),
//   § 3 ust. 4 (kwalifikacja w 30 dni), ust. 5 (brak opiekuna faktycznego), § 9 ust. 2 (stawka ≤ 48 zł/h, ustala wojewoda),
//   ust. 3 (wartość = stawka × godziny, do 2500 zł miesięcznie).
import { MINIMALNA, nettoEmerytury } from './emerytura';

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export const KRYTERIUM = 3410;
export const MAKS_MIESIECZNIE = 2500;
export const MAKS_STAWKA = 48;
/** kryterium dochodowe w pomocy społecznej dla osoby samotnie gospodarującej (dla porównania) */
export const KRYTERIUM_OPS = 1010;

export type Wykluczenie = 'brak' | 'wspierajace' | 'pielegnacyjne' | 'dps' | 'uslugi-program' | 'opieka-dzienna';

export interface DaneBonu {
  wiek: number;
  /** obywatelstwo PL, UE, EOG, Szwajcaria albo uprawniony obywatel UK */
  obywatel?: boolean;
  /** senior nie radzi sobie sam z podstawowymi czynnościami (ubieranie, posiłki, higiena, poruszanie się) */
  potrzeby: boolean;
  /** jest opiekun faktyczny, który może zapewnić pomoc */
  opiekun: boolean;
  /** emerytura lub renta brutto miesięcznie */
  emerytura: number;
  /** inne dochody netto miesięcznie (praca, najem) */
  inne?: number;
  /** w 3 miesiącach przed wnioskiem wypłacono 13. lub 14. emeryturę (brutto) */
  dodatkowa?: number;
  wykluczenie?: Wykluczenie;
  /** stawka godzinowa ustalona przez wojewodę */
  stawka?: number;
  /** godzin pomocy miesięcznie wpisanych w umowę */
  godziny?: number;
  kryterium?: number;
}

export interface WarunekBonu { nazwa: string; ok: boolean }

export interface WynikBonu {
  warunki: WarunekBonu[];
  spelnia: boolean;
  /** średni miesięczny dochód z 3 miesięcy */
  dochod: number;
  kryterium: number;
  /** ile brakuje do kryterium (ujemne – przekroczenie) */
  zapas: number;
  stawka: number;
  maksGodzin: number;
  godziny: number;
  wartosc: number;
}

/** netto (dochód) z jednorazowej 13./14. emerytury – kwota zmniejszająca podatek jest już wykorzystana w emeryturze */
export const nettoDodatkowej = (brutto: number) => r2(brutto - r2(brutto * 0.09) - Math.round(brutto * 0.12));

export function dochodSeniora(emerytura: number, inne = 0, dodatkowa = 0): number {
  const miesiac = emerytura > 0 ? nettoEmerytury(emerytura) : 0;
  const ekstra = dodatkowa > 0 ? nettoDodatkowej(dodatkowa) : 0;
  return r2(miesiac + Math.max(0, inne) + ekstra / 3);
}

/** najwyższa emerytura brutto, przy której średni dochód nie przekracza kryterium */
export function progEmerytury(dodatkowa = 0, kryterium = KRYTERIUM): number {
  let lo = 0, hi = 20000;
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2;
    if (dochodSeniora(m, 0, dodatkowa) <= kryterium) lo = m; else hi = m;
  }
  return Math.floor(lo * 100) / 100;
}

const WYKLUCZENIA: Record<Wykluczenie, string> = {
  'brak': '',
  'wspierajace': 'świadczenie wspierające',
  'pielegnacyjne': 'świadczenie pielęgnacyjne, specjalny zasiłek opiekuńczy lub zasiłek dla opiekuna ustalony na seniora',
  'dps': 'całodobowa opieka (DPS, ZOL, ZPO)',
  'uslugi-program': 'usługi opiekuńcze lub asystencja z programu rządowego',
  'opieka-dzienna': 'instytucjonalna opieka dzienna (np. dom dziennego pobytu)',
};
export const opisWykluczenia = (w: Wykluczenie) => WYKLUCZENIA[w];

export function bonSenioralny(x: DaneBonu): WynikBonu {
  const kryterium = x.kryterium ?? KRYTERIUM;
  const dochod = dochodSeniora(x.emerytura, x.inne ?? 0, x.dodatkowa ?? 0);
  const wyk = x.wykluczenie ?? 'brak';
  const warunki: WarunekBonu[] = [
    { nazwa: 'Ukończone 65 lat', ok: x.wiek >= 65 },
    { nazwa: 'Obywatelstwo PL, UE, EOG lub Szwajcarii', ok: x.obywatel !== false },
    { nazwa: 'Brak samodzielności w codziennych czynnościach', ok: x.potrzeby },
    { nazwa: 'Brak opiekuna faktycznego, który może pomóc', ok: !x.opiekun },
    { nazwa: `Dochód do ${kryterium.toLocaleString('pl-PL')} zł (średnia z 3 miesięcy)`, ok: dochod <= kryterium },
    { nazwa: wyk === 'brak' ? 'Brak świadczeń i usług, które wykluczają bon' : `Wyklucza: ${WYKLUCZENIA[wyk]}`, ok: wyk === 'brak' },
  ];
  const stawka = Math.min(MAKS_STAWKA, Math.max(1, x.stawka ?? MAKS_STAWKA));
  const maksGodzin = Math.floor(MAKS_MIESIECZNIE / stawka);
  const godziny = Math.min(maksGodzin, Math.max(0, Math.floor(x.godziny ?? maksGodzin)));
  const wartosc = r2(Math.min(MAKS_MIESIECZNIE, stawka * godziny));
  return { warunki, spelnia: warunki.every((w) => w.ok), dochod, kryterium, zapas: r2(kryterium - dochod), stawka, maksGodzin, godziny, wartosc };
}

export const TRZYNASTKA = MINIMALNA;
