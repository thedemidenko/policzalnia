// Renta rodzinna – ustawa o emeryturach i rentach z FUS (Dz.U. 2026 poz. 1533): art. 73 ust. 1 – 85% / 90% / 95% świadczenia
// zmarłego dla 1 / 2 / 3+ osób; art. 74 – jedna łączna renta dzielona po równo; art. 85 ust. 2 – nie mniej niż najniższa
// (od 1.03.2026: 1978,49 zł); art. 76 – dodatek dla sierot zupełnych (od 1.03.2026: 689,17 zł, M.P. 2026 poz. 220).
import { NAJNIZSZA } from './renta-wdowia';
import { nettoEmerytury } from './emerytura';
import { miesiac, okresDla, type WynikMiesiaca } from './dorabianie';

export const DODATEK_SIEROTY = 689.17;
const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export const procentRenty = (osoby: number) => (osoby <= 1 ? 0.85 : osoby === 2 ? 0.9 : 0.95);

export function obliczRenteRodzinna(swiadczenieZmarlego: number, osoby: number, sieroty = 0) {
  const n = Math.max(1, Math.round(osoby));
  const laczna = r2(Math.max(swiadczenieZmarlego * procentRenty(n), NAJNIZSZA));
  const naOsobe = r2(laczna / n);
  const dodatki = r2(Math.min(sieroty, n) * DODATEK_SIEROTY);
  return { laczna, naOsobe, procent: procentRenty(n) * 100, dodatki, najnizsza: laczna === NAJNIZSZA, nettoJednej: n === 1 ? nettoEmerytury(laczna) : null };
}

// ---------- Kalkulator renty rodzinnej dla całej rodziny ----------
// Prawo do renty: art. 68 (dzieci – do 16 lat, przy nauce do 25, niezdolne bez limitu), art. 70 (wdowa/wdowiec – 50 lat
// lub niezdolność w chwili śmierci, wychowywanie dziecka do 16/18 lat, nabycie po 50. urodzinach w ciągu 5 lat, renta okresowa
// na rok), art. 71 (rodzice – warunki jak dla wdowy, bez renty okresowej). Art. 74 – zmiana podziału przy zmianie liczby osób.
// Art. 75 – dodatek pielęgnacyjny (75 lat lub niezdolność do samodzielnej egzystencji; od 1.03.2026: 366,68 zł).
// Art. 105 – dorabianie przy kilku uprawnionych zmniejsza/zawiesza tylko część osoby z przychodem.
// Art. 129 ust. 2 – wniosek w miesiącu po miesiącu śmierci: renta od dnia śmierci; później – od miesiąca wniosku.
// Dodatki pielęgnacyjny i dla sierot zupełnych są wolne od PIT (art. 21 ust. 1 pkt 8 i 64 ustawy o PIT) i nie wchodzą do podstawy składki zdrowotnej.

export const DODATEK_PIELEGNACYJNY = 366.68;
export type Rola = 'malzonek' | 'dziecko' | 'rodzic';
export interface Uprawniony { rola: Rola; urodzenie: string; nauka?: boolean; niezdolna?: boolean; przychod?: number }
export interface DaneRodziny { swiadczenie: number; smierc: string; wniosek: string; dzis: string; osoby: Uprawniony[]; sierotaZupelna?: boolean }

const mies = (s: string) => { const [y, m] = s.slice(0, 7).split('-').map(Number); return y * 12 + (m - 1); };
export const isoMies = (n: number) => `${Math.floor(n / 12)}-${String((n % 12) + 1).padStart(2, '0')}`;

export interface Prawo { okresy: [number, number][]; opis: string; okresowa?: boolean }

/** Okresy prawa (miesiące, `do` włącznie, Infinity = bezterminowo) – orientacyjnie, z dokładnością do miesiąca. */
export function prawoOsoby(o: Uprawniony, smierc: number, dzieci: Uprawniony[]): Prawo {
  const ur = mies(o.urodzenie);
  const wiek = smierc - ur;
  if (o.rola === 'dziecko') {
    if (o.niezdolna) return { okresy: [[smierc, Infinity]], opis: 'bez limitu wieku – niezdolność do samodzielnej egzystencji' };
    const koniec = ur + (o.nauka ? 25 : 16) * 12;
    if (koniec < smierc) return { okresy: [], opis: o.nauka ? 'skończyło 25 lat przed śmiercią – brak prawa' : 'skończyło 16 lat i się nie uczy – brak prawa' };
    return { okresy: [[smierc, koniec]], opis: o.nauka ? 'do 25. urodzin (przy nauce)' : 'do 16. urodzin' };
  }
  const p50 = ur + 50 * 12;
  if (wiek >= 50 * 12 || o.niezdolna) return { okresy: [[smierc, Infinity]], opis: o.niezdolna && wiek < 600 ? 'dożywotnio – niezdolność do pracy' : 'dożywotnio – 50 lat w dniu śmierci' };
  if (o.rola === 'malzonek') {
    // wychowywanie dziecka uprawnionego: do 16 lat, przy nauce do 18; piecza nad dzieckiem niezdolnym – bez limitu
    const konce = dzieci.map((d) => {
      const pr = prawoOsoby(d, smierc, []);
      if (!pr.okresy.length) return -1;
      return d.niezdolna ? Infinity : mies(d.urodzenie) + (d.nauka ? 18 : 16) * 12;
    }).filter((k) => k >= smierc);
    const W = konce.length ? Math.max(...konce) : -1;
    if (W === Infinity) return { okresy: [[smierc, Infinity]], opis: 'dożywotnio – opieka nad dzieckiem niezdolnym do pracy' };
    if (W >= smierc) {
      if (p50 <= W) return { okresy: [[smierc, Infinity]], opis: 'dożywotnio – 50 lat skończone w czasie wychowywania dziecka' };
      if (p50 <= W + 60) return { okresy: [[smierc, W], [p50, Infinity]], opis: 'do 16/18 lat najmłodszego dziecka, znów od 50. urodzin' };
      return { okresy: [[smierc, W]], opis: 'do 16. urodzin najmłodszego dziecka (18. przy nauce)' };
    }
    if (p50 <= smierc + 60) return { okresy: [[p50, Infinity]], opis: 'od 50. urodzin (w ciągu 5 lat od śmierci)' };
    return { okresy: [[smierc, smierc + 11]], opis: 'renta okresowa na rok – gdy brak źródeł utrzymania', okresowa: true };
  }
  if (p50 <= smierc + 60) return { okresy: [[p50, Infinity]], opis: 'od 50. urodzin (w ciągu 5 lat od śmierci)' };
  return { okresy: [], opis: 'rodzic młodszy niż 50 lat i zdolny do pracy – brak prawa' };
}

const aktywna = (p: Prawo, m: number) => p.okresy.some(([od, d]) => m >= od && m <= d);
const lacznaDla = (sw: number, n: number) => (n ? r2(Math.max(sw * procentRenty(n), NAJNIZSZA)) : 0);

export interface WynikOsoby extends Uprawniony {
  prawo: Prawo; teraz: boolean; czesc: number; dorabianie: WynikMiesiaca | null; wyplata: number;
  dodatekSieroty: number; dodatekPiel: number; netto: number; doKiedy: string | null;
}
export interface Etap { od: string; do: string | null; osoby: number; procent: number; laczna: number; naOsobe: number }

export function planRodziny(x: DaneRodziny) {
  const S = mies(x.smierc);
  const W = mies(x.wniosek);
  const start = W <= S + 1 ? S : W;
  const spozniony = W > S + 1;
  const dzieci = x.osoby.filter((o) => o.rola === 'dziecko');
  const prawa = x.osoby.map((o) => prawoOsoby(o, S, dzieci));
  const teraz = Math.max(mies(x.dzis), start);
  const aktywni = prawa.map((p) => aktywna(p, teraz));
  const n = aktywni.filter(Boolean).length;
  const laczna = lacznaDla(x.swiadczenie, n);
  const naOsobe = n ? r2(laczna / n) : 0;
  const okres = okresDla(`${isoMies(teraz)}-15`);
  const osoby: WynikOsoby[] = x.osoby.map((o, i) => {
    const p = prawa[i];
    const ak = aktywni[i];
    const dor = ak && (o.przychod ?? 0) > 0 ? miesiac(o.przychod!, 'rodzinna', naOsobe, okres, n) : null;
    const wyplata = ak ? (dor ? dor.wyplata : naOsobe) : 0;
    const zaw = dor?.status === 'zawieszone';
    const wiekTeraz = teraz - mies(o.urodzenie);
    const dodatekSieroty = ak && !zaw && x.sierotaZupelna && o.rola === 'dziecko' ? DODATEK_SIEROTY : 0;
    const dodatekPiel = ak && !zaw && (o.niezdolna || wiekTeraz >= 75 * 12) ? DODATEK_PIELEGNACYJNY : 0;
    const ostatni = p.okresy.length ? p.okresy[p.okresy.length - 1][1] : -1;
    return {
      ...o, prawo: p, teraz: ak, czesc: ak ? naOsobe : 0, dorabianie: dor, wyplata,
      dodatekSieroty, dodatekPiel, netto: ak ? r2(nettoEmerytury(wyplata) + dodatekSieroty + dodatekPiel) : 0,
      doKiedy: ostatni === Infinity || ostatni < 0 ? null : isoMies(ostatni),
    };
  });

  // etapy: punkty zmiany liczby uprawnionych od początku wypłaty
  const punkty = new Set<number>([start]);
  prawa.forEach((p) => p.okresy.forEach(([od, d]) => { if (od > start) punkty.add(od); if (d !== Infinity && d + 1 > start) punkty.add(d + 1); }));
  const lista = [...punkty].sort((a, b) => a - b);
  const etapy: Etap[] = [];
  lista.forEach((od, k) => {
    const nast = lista[k + 1];
    const doM = nast === undefined ? null : isoMies(nast - 1);
    const ile = prawa.filter((p) => aktywna(p, od)).length;
    const prev = etapy[etapy.length - 1];
    if (prev && prev.osoby === ile) { prev.do = doM; return; }
    const l = lacznaDla(x.swiadczenie, ile);
    etapy.push({ od: isoMies(od), do: doM, osoby: ile, procent: ile ? procentRenty(ile) * 100 : 0, laczna: l, naOsobe: ile ? r2(l / ile) : 0 });
  });
  const nStart = prawa.filter((p) => aktywna(p, start)).length;
  const utracone = spozniony ? W - S : 0;
  const strata = r2(utracone * lacznaDla(x.swiadczenie, prawa.filter((p) => aktywna(p, S)).length));

  return {
    start: isoMies(start), spozniony, utraconeMiesiace: utracone, strata,
    teraz: isoMies(teraz), osobyTeraz: n, procent: n ? procentRenty(n) * 100 : 0, laczna, naOsobe,
    najnizsza: n > 0 && laczna === NAJNIZSZA, osoby, etapy, nStart,
    wyplataBrutto: r2(osoby.reduce((s, o) => s + o.wyplata, 0)),
    dodatki: r2(osoby.reduce((s, o) => s + o.dodatekSieroty + o.dodatekPiel, 0)),
    nettoRazem: r2(osoby.reduce((s, o) => s + o.netto, 0)),
  };
}
