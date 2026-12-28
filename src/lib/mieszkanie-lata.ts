// Ranking „Ile lat pracy na mieszkanie”: mediana ceny m² (GUS) ÷ mediana pensji na rękę w powiecie (GUS, wg miejsca zamieszkania).
import dane from '../data/mieszkanie-lata.json';
import { nettoPensji } from './potracenia';

export const ROK_DANYCH = dane.rok;
/** Standardowe mieszkanie w rankingu. */
export const METRAZ = 50;
/** Poniżej tylu transakcji w roku mediana ceny jest przypadkowa – powiat nie wchodzi do rankingu. */
export const MIN_TRANSAKCJI = 30;

export interface Powiat {
  t: string; nazwa: string; miasto: boolean; woj: string;
  /** mediana ceny m² i liczba sprzedanych mieszkań w roku danych */
  cena: number; transakcje: number;
  /** średnia z 12 miesięcznych median brutto i ta kwota na rękę */
  brutto: number; netto: number;
  lata: number; lataPoprz: number;
  /** ile m² można kupić za jedną pensję na rękę */
  m2: number;
  malo: boolean;
  /** miejsce w rankingu od najdłuższego czasu; 0 = poza rankingiem */
  miejsce: number;
}

/** Ile lat trzeba odkładać `procent` pensji na rękę, żeby uzbierać na mieszkanie o danym metrażu. */
export const lataPracy = (cenaM2: number, netto: number, metraz = METRAZ, procent = 100) =>
  netto > 0 && procent > 0 ? (cenaM2 * metraz) / (netto * 12 * (procent / 100)) : NaN;

const netto = (b: number) => nettoPensji(b, { rok: 2026 }); // zasady PIT i składek pracownika w 2024, 2025 i 2026 r. są takie same

const lista: Powiat[] = (dane.powiaty as [string, string, string, number, number, number, number, number][]).map(([t, nazwa, woj, cena, transakcje, brutto, cenaP, bruttoP]) => {
  const n = netto(brutto);
  return {
    t, nazwa, miasto: +t.slice(2) >= 61, woj, cena, transakcje, brutto, netto: n,
    lata: lataPracy(cena, n), lataPoprz: cenaP ? lataPracy(cenaP, netto(bruttoP)) : NaN, m2: n / cena,
    malo: transakcje < MIN_TRANSAKCJI, miejsce: 0,
  };
});
/** Powiaty w rankingu, od najdłuższego czasu. */
export const RANKING = lista.filter((p) => !p.malo).sort((a, b) => b.lata - a.lata);
RANKING.forEach((p, i) => (p.miejsce = i + 1));
export const POWIATY = lista;
export const powiat = (t: string) => lista.find((p) => p.t === t)!;

export const mediana = (x: number[]) => { const s = [...x].sort((a, b) => a - b), i = s.length >> 1; return s.length % 2 ? s[i] : (s[i - 1] + s[i]) / 2; };
export const MEDIANA_LAT = mediana(RANKING.map((p) => p.lata));
export const MEDIANA_LAT_POPRZ = mediana(RANKING.filter((p) => p.lataPoprz > 0).map((p) => p.lataPoprz));
export const KROCEJ = RANKING.filter((p) => p.lata < p.lataPoprz).length;

/** 18 miast wojewódzkich (Kujawsko-Pomorskie i Lubuskie mają po dwa). */
export const WOJEWODZKIE = ['1465', '1261', '0264', '3064', '2261', '1061', '3262', '0663', '2469', '2061', '1863', '1661', '2862', '2661', '0461', '0463', '0861', '0862'].map(powiat).sort((a, b) => b.lata - a.lata);

/** Klasy mapy: górna granica (wyłącznie) i opis. */
export const KLASY: [number, string][] = [[4, 'do 4 lat'], [5, '4–5'], [6, '5–6'], [7, '6–7'], [9, '7–9'], [Infinity, '9 lat i więcej']];
/** Klasa po zaokrągleniu do 0,1 – tak jak liczba pokazana czytelnikowi. */
export const klasa = (lata: number) => { const l = Math.round(lata * 10) / 10; return KLASY.findIndex(([g]) => l < g); };

export const jedna = (x: number) => x.toLocaleString('pl-PL', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
/** „9,2 roku”, „5,0 roku” – ułamek dziesiętny łączy się z dopełniaczem liczby pojedynczej. */
export const lat = (x: number) => `${jedna(x)}\u00a0roku`;
export const zl = (x: number) => `${Math.round(x).toLocaleString('pl-PL', { useGrouping: 'always' } as unknown as Intl.NumberFormatOptions)}\u00a0zł`;
export const pelna = (p: Pick<Powiat, 'nazwa' | 'miasto'>) => (p.miasto ? p.nazwa : `powiat ${p.nazwa}`);

/** Wiersze dymka na mapie. */
export const dymek = (t: string) => {
  const p = powiat(t);
  return [lat(p.lata), `${pelna(p)}, woj. ${p.woj}`, `${zl(p.cena)} za m², ${zl(p.netto)} na rękę`, ...(p.malo ? [`Tylko ${p.transakcje} transakcji (poniżej ${MIN_TRANSAKCJI}) – wynik niepewny`] : [])];
};

/** Gotowe zdanie do zacytowania. */
export const cytat = (p: Pick<Powiat, 'nazwa' | 'miasto' | 'woj' | 'malo'>, lata: number, metraz: number) =>
  `${p.miasto ? p.nazwa : `Powiat ${p.nazwa}`} (woj. ${p.woj}): na mieszkanie o powierzchni ${metraz.toLocaleString('pl-PL')} m² trzeba pracować ${jedna(lata)} roku, odkładając całą pensję na rękę (mediana w powiecie) – wynika z rankingu Policzalnia.pl na podstawie danych GUS za ${ROK_DANYCH} r.${p.malo ? ` Uwaga: sprzedano tam mniej niż ${MIN_TRANSAKCJI} mieszkań w roku, więc wynik jest niepewny.` : ''}`;

const l2 = (x: number) => (Number.isFinite(x) ? x.toFixed(2).replace('.', ',') : '');
export const csvRanking = () => '\ufeff' + [
  ['miejsce', 'teryt', 'powiat', 'wojewodztwo', `lata_pracy_na_${METRAZ}_m2_${ROK_DANYCH}`, `lata_pracy_${ROK_DANYCH - 1}`, 'mediana_ceny_m2_zl', 'liczba_transakcji', 'mediana_pensji_brutto_zl', 'mediana_pensji_na_reke_zl', 'm2_za_jedna_pensje', 'uwaga'],
  ...[...RANKING, ...lista.filter((p) => p.malo)].map((p) => [p.miejsce || '', p.t, p.nazwa, p.woj, l2(p.lata), l2(p.lataPoprz), p.cena, p.transakcje, Math.round(p.brutto), Math.round(p.netto), l2(p.m2), p.malo ? `poza rankingiem: mniej niż ${MIN_TRANSAKCJI} transakcji` : '']),
].map((w) => w.join(';')).join('\r\n') + '\r\n';
