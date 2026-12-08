// Dział /wskazniki/: jedno źródło liczb dla treści (tokeny {{klucz}}), tabel ({{blok:nazwa}}), wykresów, plików CSV i widżetów.
// Aktualizacja = dopisanie wartości w src/data/*.json; zdania, kafelki i FAQ przeliczają się przy budowaniu.
import d from '../data/wskazniki.json';
import med from '../data/mediana.json';
import stopy from '../data/stopy-nbp.json';
import hist from '../data/stopy-nbp-historia.json';
import stawki from '../data/stawki.json';
import infl from '../data/inflacja.json';
import { obliczMiesiac } from './wynagrodzenie';
import { DECYLE, kwota, liczba, przekroczenie30, rataPrzy, realnie, percentyl, INFLACJA_RR } from './wskazniki-klient';

export { DECYLE, kwota, liczba, przekroczenie30, rataPrzy, realnie, percentyl, INFLACJA_RR };

type Wiersz = [string, number];
const PLACA = d.placa_minimalna as Wiersz[];
const GODZ = d.stawka_godzinowa as Wiersz[];
const ROCZNE = d.przecietne_roczne as Record<string, number>;
const KW = d.przecietne_kwartalne as Record<string, (number | null)[]>;
const SEKTOR = d.sektor as Record<string, number>;
const L30 = d.limit30 as Record<string, number>;
const HIST = hist.zmiany as [string, number, number, number | null][];
const SR = med.srednia as Record<string, number[]>;
const ME = med.mediana as Record<string, number[]>;
const RR = infl.rr as Record<string, (number | null)[]>;
const GR = infl.gr as Record<string, (number | null)[]>;
const CPI = infl.roczne as Record<string, number>;

const MIES = ['styczeń', 'luty', 'marzec', 'kwiecień', 'maj', 'czerwiec', 'lipiec', 'sierpień', 'wrzesień', 'październik', 'listopad', 'grudzień'];
const MIES_W = ['styczniu', 'lutym', 'marcu', 'kwietniu', 'maju', 'czerwcu', 'lipcu', 'sierpniu', 'wrześniu', 'październiku', 'listopadzie', 'grudniu'];
const MIES_D = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
const KWART = ['I', 'II', 'III', 'IV'];
export const proc = (n: number, dz = 1) => `${liczba(n, dz)}%`;
const znak = (n: number, dz = 1) => `${n > 0 ? '+' : ''}${proc(n, dz)}`;
export const dataPl = (iso: string) => `${+iso.slice(8, 10)} ${MIES_D[+iso.slice(5, 7) - 1]} ${iso.slice(0, 4)} r.`;
const mies = (ym: string) => `${MIES[+ym.slice(5, 7) - 1]} ${ym.slice(0, 4)}`;
const miesW = (ym: string) => `${MIES_W[+ym.slice(5, 7) - 1]} ${ym.slice(0, 4)} r.`;
const rokTemu = (ym: string) => `${+ym.slice(0, 4) - 1}${ym.slice(4)}`;
const ost = <T>(a: T[]) => a[a.length - 1];
const r2 = (n: number) => Math.round(n * 100 + 1e-7) / 100;

// ---------- wartości bieżące ----------
export const DZIS = new Date().toISOString().slice(0, 10);
const ROK = +DZIS.slice(0, 4);
export const obowiazuje = (t: Wiersz[], dzien = DZIS) => ost(t.filter(([od]) => od <= dzien));
export const kwartaly = Object.entries(KW).flatMap(([r, k]) => k.map((v, i) => ({ rok: +r, kw: i + 1, v }))).filter((x): x is { rok: number; kw: number; v: number } => x.v != null);
const kw = ost(kwartaly);
const kwRok = kwartaly.find((x) => x.rok === kw.rok - 1 && x.kw === kw.kw)!;
const kwPop = kwartaly[kwartaly.length - 2];
const rokSr = ost(Object.keys(ROCZNE).sort());
const sekt = ost(Object.keys(SEKTOR).sort());
const mm = med.miesiac;
const stopa = ost(stopy.zmiany);
const stopaH = ost(HIST);
// inflacja: ostatni pełny odczyt i nowszy szybki szacunek (gdy jest)
const pelny = infl.ostatni;
const rrPelny = r2((RR[pelny.slice(0, 4)][+pelny.slice(5) - 1] as number) - 100);
export const szybki = d.inflacja_szybki.miesiac > pelny ? d.inflacja_szybki : null;
export const inflacjaTeraz = szybki ? { miesiac: szybki.miesiac, rr: szybki.rr, szybki: true } : { miesiac: pelny, rr: rrPelny, szybki: false };
const cpiRok = ost(Object.keys(CPI).sort());

/** Miesięczna inflacja m/m z łańcucha „grudzień poprzedniego roku = 100”. */
export const inflacjaMm = (rok: number, m: number): number | null => {
  const g = GR[rok]?.[m - 1], p = m === 1 ? 100 : GR[rok]?.[m - 2];
  return g == null || p == null ? null : r2((g / p) * 100 - 100);
};
export const odczyty = (ile: number) => {
  const out: { ym: string; rr: number; mm: number | null; szybki: boolean }[] = [];
  for (const r of Object.keys(RR).map(Number).sort()) RR[r].forEach((v, i) => { if (v != null) out.push({ ym: `${r}-${String(i + 1).padStart(2, '0')}`, rr: r2(v - 100), mm: inflacjaMm(r, i + 1), szybki: false }); });
  if (szybki) out.push({ ym: szybki.miesiac, rr: szybki.rr, mm: szybki.mm, szybki: true });
  return out.slice(-ile);
};

// ---------- wyliczenia do widżetów i tabel ----------
const netto = (b: number, rok: number) => obliczMiesiac({ rok, brutto: b, pit2: 300 }).netto;
const podstawa60 = (r: number | string) => r2((L30[r] / 30) * 0.6);

const stawkaLat = stawki.lata as unknown as Record<string, { placa_minimalna: { wartosc: number }; stawka_godzinowa_min: { wartosc: number }; prognozowane_przecietne: { wartosc: number }; zdrowotna_ryczalt_podstawa: { wartosc: number | null } }>;
const realnaPlaca = (rok: string) => { // wartość przeciętnego wynagrodzenia w cenach ostatniego pełnego roku
  let w = ROCZNE[rok] / (+rok < 1995 ? 10000 : 1);
  for (let r = +rok + 1; r <= +cpiRok; r++) w *= CPI[r] / 100;
  return r2(w);
};
const ostatniKw = `${KWART[kw.kw - 1]} kwartale ${kw.rok} r.`;
const minDzis = obowiazuje(PLACA), godzDzis = obowiazuje(GODZ);
const minNast = PLACA.find(([od]) => od > DZIS) ?? minDzis;
const woj = [...med.wojewodztwa as [string, number, number, number, number][]].sort((a, b) => b[1] - a[1]);
const pow = [...med.powiaty as [string, string, string, number][]].sort((a, b) => b[3] - a[3]);
const nazwaPow = (p: [string, string, string, number]) => (p[1] === 'miasto' ? p[0] : `powiat ${p[0]}`);
const odczyt12 = odczyty(12);
const sredniaOd = odczyty(24).filter((o) => o.ym.startsWith(inflacjaTeraz.miesiac.slice(0, 4)));
const szczyt = odczyty(400).filter((o) => o.ym >= '2000').reduce((a, b) => (b.rr > a.rr ? b : a));
const refPrzed = stopy.zmiany[stopy.zmiany.length - 2];
const nastRpp = (dzien = DZIS) => d.rpp.terminy.find((t) => t >= dzien) ?? ost(d.rpp.terminy);

export const TOKENY: Record<string, string> = {
  // płaca minimalna
  min: kwota(minDzis[1]), min_od: dataPl(minDzis[0]), godz: kwota(godzDzis[1]), min_nast: kwota(minNast[1]), min_nast_od: dataPl(minNast[0]),
  // przeciętne
  kw: kwota(kw.v), kw_okres: ostatniKw, kw_rr: proc((kw.v / kwRok.v - 1) * 100), kw_rr_zl: kwota(kw.v - kwRok.v), kw_rok_temu: kwota(kwRok.v), kw_kk: znak((kw.v / kwPop.v - 1) * 100),
  kw_netto: kwota(netto(kw.v, kw.rok)), roczne: kwota(ROCZNE[rokSr]), rok_sr: rokSr, roczne_ostateczne: kwota(8872.34), rok_poprz: kwota(ROCZNE[+rokSr - 1]), rok_wzrost: proc((ROCZNE[rokSr] / ROCZNE[+rokSr - 1] - 1) * 100),
  sektor: kwota(SEKTOR[sekt]), sektor_okres: miesW(sekt), sektor_rr: SEKTOR[rokTemu(sekt)] ? proc((SEKTOR[sekt] / SEKTOR[rokTemu(sekt)] - 1) * 100) : '–',
  prog26: kwota(stawkaLat['2026'].prognozowane_przecietne.wartosc), prog27: kwota(stawkaLat['2027'].prognozowane_przecietne.wartosc),
  min_do_kw: proc((minDzis[1] / kw.v) * 100), dor_dolny: kwota(d.dorabianie.dolny), dor_gorny: kwota(d.dorabianie.gorny), dor_od: dataPl(d.dorabianie.od), dor_do: dataPl(d.dorabianie.do),
  // mediana
  med: kwota(ME[mm][0]), med_m: kwota(ME[mm][1]), med_k: kwota(ME[mm][2]), med_okres: miesW(mm), med_rr: proc((ME[mm][0] / ME[rokTemu(mm)][0] - 1) * 100), med_rok_temu: kwota(ME[rokTemu(mm)][0]), med_netto: kwota(netto(ME[mm][0], +mm.slice(0, 4))),
  med_sr: kwota(SR[mm][0]), med_roznica: kwota(SR[mm][0] - ME[mm][0]), med_udzial: proc((ME[mm][0] / SR[mm][0]) * 100), med_pub: dataPl(med.opublikowano), med_luka: proc((1 - ME[mm][2] / ME[mm][1]) * 100),
  dec1: kwota(DECYLE[0][0]), dec9: kwota(DECYLE[8][0]), dec8: kwota(DECYLE[7][0]), dec2: kwota(DECYLE[1][0]),
  woj_max: woj[0][0].toLowerCase(), woj_max_kw: kwota(woj[0][1]), woj_min: ost(woj)[0].toLowerCase(), woj_min_kw: kwota(ost(woj)[1]),
  pow_max: nazwaPow(pow[0]), pow_max_kw: kwota(pow[0][3]), pow_min: nazwaPow(ost(pow)), pow_min_kw: kwota(ost(pow)[3]), pow_ile: String(pow.length),
  waw: kwota(pow.find((p) => p[0] === 'Warszawa')![3]), krk: kwota(pow.find((p) => p[0] === 'Kraków')![3]), wro: kwota(pow.find((p) => p[0] === 'Wrocław')![3]), poz: kwota(pow.find((p) => p[0] === 'Poznań')![3]), gda: kwota(pow.find((p) => p[0] === 'Gdańsk')![3]), lodz: kwota(pow.find((p) => p[0] === 'Łódź')![3]),
  // stopy
  ref: proc(stopa.ref, 2), lomb: proc(stopa.lomb, 2), dep: proc(stopaH[3] ?? 0, 2), ref_od: dataPl(stopa.od), ref_przed: proc(refPrzed.ref, 2), rpp_ostatnia: dataPl(d.rpp.ostatnia), rpp_nast: dataPl(nastRpp()), rpp_terminy: d.rpp.terminy.join(','),
  kap: proc(stopa.ref + 3.5, 2), op: proc(stopa.ref + 5.5, 2), max_kap: proc((stopa.ref + 3.5) * 2, 2), max_op: proc((stopa.ref + 5.5) * 2, 2), podatkowe: proc(Math.max(8, stopa.lomb * 2 + 2), 2),
  rata_przed: kwota(rataPrzy(500000, 25, 6)), rata_plus: kwota(rataPrzy(500000, 25, 6, 1)), rata_roznica: kwota(rataPrzy(500000, 25, 6, 1) - rataPrzy(500000, 25, 6)), rata_025: kwota(rataPrzy(500000, 25, 6) - rataPrzy(500000, 25, 6, -0.25)),
  // inflacja
  inf: proc(inflacjaTeraz.rr), inf_okres: miesW(inflacjaTeraz.miesiac), inf_rodzaj: inflacjaTeraz.szybki ? 'szybki szacunek GUS' : 'dane GUS', inf_mm: znak(ost(odczyt12).mm ?? 0), inf_pop: proc(odczyt12[10].rr), inf_pop_okres: miesW(odczyt12[10].ym),
  inf_rok_temu: proc(odczyty(13)[0].rr), inf_sr: proc(CPI[cpiRok] - 100), inf_sr_rok: cpiRok, inf_sr_pop: proc(CPI[+cpiRok - 1] - 100), inf_od: proc(sredniaOd.reduce((s, o) => s + o.rr, 0) / sredniaOd.length), inf_od_rok: inflacjaTeraz.miesiac.slice(0, 4), inf_szczyt: proc(szczyt.rr), inf_szczyt_okres: miesW(szczyt.ym), inf_pelne: dataPl(d.inflacja_szybki.pelne),
  inf_podw: kwota(r2(6000 * inflacjaTeraz.rr / 100)),
  // limity
  l26: kwota(L30['2026']), l27: kwota(L30['2027']), l26_m: kwota(L30['2026'] / 12), l27_m: kwota(L30['2027'] / 12), l_wzrost: kwota(L30['2027'] - L30['2026']), l_wzrost_p: proc((L30['2027'] / L30['2026'] - 1) * 100),
  p60_26: kwota(podstawa60(2026)), p60_27: kwota(podstawa60(2027)), p30_26: kwota(stawkaLat['2026'].placa_minimalna.wartosc * 0.3), p30_27: kwota(stawkaLat['2027'].placa_minimalna.wartosc * 0.3), chor26: kwota(stawkaLat['2026'].prognozowane_przecietne.wartosc * 2.5), chor27: kwota(stawkaLat['2027'].prognozowane_przecietne.wartosc * 2.5),
  zdr_min26: kwota(r2(stawkaLat['2026'].placa_minimalna.wartosc * 0.09)), zdr_min27: kwota(r2(stawkaLat['2027'].placa_minimalna.wartosc * 0.09)),
  ex30_m: MIES_W[przekroczenie30(30000, 2027)!.miesiac - 1], ex30_s: kwota(przekroczenie30(30000, 2027)!.skladki), ex30_n: kwota(przekroczenie30(30000, 2027)!.nadwyzka),
};

// ---------- tabele ----------
const tab = (glowa: string[], w: (string | number)[][], klasa = '') => `<div class="tabela-tresc${klasa ? ` ${klasa}` : ''}"><table><thead><tr>${glowa.map((g) => `<th>${g}</th>`).join('')}</tr></thead><tbody>${w.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const wiecej = (opis: string, html: string) => `<details class="wsk-wiecej"><summary>${opis}</summary>${html}</details>`;
const odwr = <T>(a: T[]) => [...a].reverse();
const lataSr = Object.keys(ROCZNE).sort();
const wierszSr = (r: string) => [r, +r < 1995 ? `${liczba(ROCZNE[r], 0)} starych zł` : kwota(ROCZNE[r]), ROCZNE[+r - 1] && +r !== 1995 ? znak((ROCZNE[r] / ROCZNE[+r - 1] - 1) * 100) : +r === 1995 ? znak((ROCZNE[r] * 10000 / ROCZNE['1994'] - 1) * 100) : '–', kwota(Math.round(realnaPlaca(r)))];
const dni = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const czas = (od: string, do_?: string) => { const n = dni(od, do_ ?? DZIS); return n < 60 ? `${n} dni` : `${Math.round(n / 30.44)} mies.`; };
const wierszH = (z: (typeof HIST)[number], i: number) => [dataPl(z[0]), proc(z[1], 2), i ? `${z[1] - HIST[i - 1][1] > 0 ? '+' : ''}${liczba(z[1] - HIST[i - 1][1])} pp` : '–', proc(z[2], 2), z[3] == null ? '–' : proc(z[3], 2), czas(z[0], HIST[i + 1]?.[0])];
const histW = HIST.map(wierszH);
const gH = ['Obowiązuje od', 'Referencyjna', 'Zmiana', 'Lombardowa', 'Depozytowa', 'Jak długo'];
const placaW = PLACA.map(([od, v], i) => { const g = GODZ.find((x) => x[0] === od); const r = od.slice(0, 4); return [dataPl(od), kwota(v), i ? znak((v / PLACA[i - 1][1] - 1) * 100) : '–', g ? kwota(g[1]) : '–', ROCZNE[r] ? proc((v / ROCZNE[r]) * 100) : '–']; });

export const BLOKI: Record<string, string> = {
  kwartaly: tab(['Kwartał', ...Object.keys(KW)], KWART.map((k, i) => [`${k} kwartał`, ...Object.keys(KW).map((r) => (KW[r][i] == null ? '–' : kwota(KW[r][i]!)))])),
  sektor: tab(['Miesiąc', 'Sektor przedsiębiorstw (brutto)', 'Zmiana m/m'], odwr(Object.keys(SEKTOR).sort()).map((m, i, a) => [mies(m), kwota(SEKTOR[m]), a[i + 1] ? znak((SEKTOR[m] / SEKTOR[a[i + 1]] - 1) * 100) : '–'])),
  roczne: tab(['Rok', 'Przeciętne brutto', 'Wzrost', `W cenach z ${cpiRok} r.`], odwr(lataSr.slice(-12)).map(wierszSr)) + wiecej(`Pokaż wszystkie lata od ${lataSr[0]} r.`, tab(['Rok', 'Przeciętne brutto', 'Wzrost', `W cenach z ${cpiRok} r.`], odwr(lataSr.slice(0, -12)).map(wierszSr))),
  mediana_miesiace: tab(['Miesiąc', 'Mediana', 'Średnia', 'Mediana do średniej', 'Mediana rok do roku'], odwr(Object.keys(ME).sort()).map((m) => [mies(m), kwota(ME[m][0]), kwota(SR[m][0]), proc((ME[m][0] / SR[m][0]) * 100), ME[rokTemu(m)] ? znak((ME[m][0] / ME[rokTemu(m)][0] - 1) * 100) : '–'])),
  decyle: tab(['Próg', 'Ogółem', 'Mężczyźni', 'Kobiety', 'Ogółem na rękę'], DECYLE.map((w, i) => [i === 4 ? '<b>50% (mediana)</b>' : `${(i + 1) * 10}%`, ...w.map(kwota), `ok. ${kwota(Math.round(netto(w[0], +mm.slice(0, 4))))}`])),
  wiek: tab(['Wiek', 'Mediana', 'Mężczyźni', 'Kobiety'], (med.wiek as [string, number, number, number][]).map((w) => [/^\d/.test(w[0]) && w[0].includes('-') ? `${w[0].replace('-', '–')} lat` : w[0], ...w.slice(1).map((x) => kwota(x as number))])),
  wielkosc: tab(['Wielkość firmy', 'Mediana brutto'], (med.wielkosc as [string, number][]).map((w) => [w[0], kwota(w[1])])),
  wojewodztwa: tab(['Województwo', 'Mediana', 'Mężczyźni', 'Kobiety', 'Średnia'], woj.map((w) => [w[0].toLowerCase(), kwota(w[1]), kwota(w[2]), kwota(w[3]), kwota(w[4])])),
  powiaty: `<div class="wsk-szukaj"><label for="pow-szukaj">Znajdź swoje miasto lub powiat</label><input id="pow-szukaj" type="search" placeholder="np. Rzeszów, krakowski, łódzkie…" autocomplete="off"></div>${tab(['Miejsce', 'Miasto lub powiat', 'Województwo', 'Mediana brutto'], pow.map((p, i) => [i + 1, nazwaPow(p), p[2].toLowerCase(), kwota(p[3])]), 'wsk-powiaty')}`,
  stopy_teraz: tab(['Stopa NBP', 'Wysokość'], [['Referencyjna', TOKENY.ref], ['Lombardowa', TOKENY.lomb], ['Depozytowa', TOKENY.dep], ['Redyskontowa weksli', '3,80%'], ['Dyskontowa weksli', '3,85%']]),
  stopy_historia: tab(gH, odwr(histW).slice(0, 25)) + wiecej('Pokaż wszystkie zmiany od 1998 r.', tab(gH, odwr(histW).slice(25))),
  rpp: tab(['Posiedzenie RPP', 'Decyzja'], d.rpp.terminy.map((t) => { const p = new Date(Date.parse(t) - 864e5).toISOString().slice(0, 10); return [`${+p.slice(8)}–${+t.slice(8)} ${MIES_D[+t.slice(5, 7) - 1]} ${t.slice(0, 4)}`, dataPl(t)]; })),
  rata: tab(['Zmiana oprocentowania', 'Rata: 300 000 zł, 25 lat', 'Rata: 500 000 zł, 25 lat', 'Rata: 700 000 zł, 30 lat'], [-1, -0.5, -0.25, 0, 0.25, 0.5, 1].map((p) => [p ? `${p > 0 ? '+' : '−'}${liczba(Math.abs(p))} pp` : '<b>bez zmian (6%)</b>', kwota(rataPrzy(300000, 25, 6, p)), kwota(rataPrzy(500000, 25, 6, p)), kwota(rataPrzy(700000, 30, 6, p))])),
  odsetki: tab(['Odsetki', 'Wzór', 'Teraz'], [['Ustawowe kapitałowe', 'referencyjna + 3,5 pp', TOKENY.kap], ['Ustawowe za opóźnienie', 'referencyjna + 5,5 pp', TOKENY.op], ['Maksymalne kapitałowe', '2 × ustawowe', TOKENY.max_kap], ['Maksymalne za opóźnienie', '2 × ustawowe za opóźnienie', TOKENY.max_op], ['Podatkowe i od składek ZUS', '2 × lombardowa + 2 pp, co najmniej 8%', TOKENY.podatkowe]]),
  inflacja_miesiace: tab(['Miesiąc', 'Rok do roku', 'Miesiąc do miesiąca'], odwr(odczyty(13)).map((o) => [mies(o.ym) + (o.szybki ? ' (szybki szacunek)' : ''), proc(o.rr), o.mm == null ? '–' : znak(o.mm)])),
  inflacja_roczna: tab(['Rok', 'Inflacja średnioroczna'], odwr(Object.keys(CPI).sort().slice(-16)).map((r) => [r, proc(CPI[r] - 100)])) + wiecej('Pokaż wszystkie lata od 1950 r.', tab(['Rok', 'Inflacja średnioroczna'], odwr(Object.keys(CPI).sort().slice(0, -16)).map((r) => [r, proc(CPI[r] - 100)]))),
  realna_pensja: tab(['Podwyżka przez rok', 'Realnie przy obecnej inflacji'], [0, 2, 3, 5, 8, 10].map((p) => [proc(p, 0), znak(realnie(p, inflacjaTeraz.rr))])),
  limity: tab(['Podstawa lub limit', '2026', '2027', 'Z czego wynika'], [
    ['Roczny limit podstawy emerytalnej i rentowej (30-krotność)', TOKENY.l26, TOKENY.l27, '30 × prognozowane przeciętne'],
    ['Prognozowane przeciętne wynagrodzenie', TOKENY.prog26, TOKENY.prog27, 'obwieszczenie ministra'],
    ['Najniższa podstawa „dużego” ZUS', TOKENY.p60_26, TOKENY.p60_27, '60% prognozowanego przeciętnego'],
    ['Najniższa podstawa preferencyjna', TOKENY.p30_26, TOKENY.p30_27, '30% płacy minimalnej'],
    ['Najwyższa miesięczna podstawa dobrowolnej chorobowej', TOKENY.chor26, TOKENY.chor27, '250% prognozowanego przeciętnego'],
    ['Najniższa składka zdrowotna (skala, liniowy)', TOKENY.zdr_min26, `${TOKENY.zdr_min27} od lutego`, '9% płacy minimalnej'],
    ['Płaca minimalna', kwota(stawkaLat['2026'].placa_minimalna.wartosc), kwota(stawkaLat['2027'].placa_minimalna.wartosc), 'rozporządzenie Rady Ministrów'],
  ]),
  limit30: tab(['Rok', 'Limit 30-krotności', 'Wzrost', 'Najniższa podstawa „dużego” ZUS'], odwr(Object.keys(L30).sort()).map((r) => [r, kwota(L30[r]), L30[+r - 1] ? znak((L30[r] / L30[+r - 1] - 1) * 100) : '–', +r >= 2010 ? kwota(podstawa60(r)) : '–'])),
  kto_kiedy: tab(['Pensja brutto', 'Limit przekroczony w 2027 r.', 'Mniej składek w roku', 'Oszczędność pracodawcy'], [26000, 28000, 30000, 35000, 40000, 50000].map((b) => { const w = przekroczenie30(b, 2027)!; return [kwota(b), `w ${MIES_W[w.miesiac - 1]}`, kwota(w.skladki), kwota(w.firma)]; })),
  placa: tab(['Od', 'Płaca minimalna brutto', 'Wzrost', 'Stawka godzinowa', 'Do przeciętnego z tego roku'], odwr(placaW)),
};

// ---------- wykresy i CSV ----------
export interface Seria { nazwa: string; pkt: [string, number][]; schodki?: boolean }
export interface Wykres { tytul: string; jednostka: string; serie: Seria[]; zakresy: [string, number][]; zrodlo: string }
const rr = (r: string | number) => `${r}-01-01`;
export const WYKRESY: Record<string, Wykres> = {
  'przecietne-wynagrodzenie': { tytul: 'Przeciętne wynagrodzenie i płaca minimalna od 1995 r.', jednostka: 'zł', zrodlo: 'GUS, ZUS; linia „w cenach” – przeliczenie wskaźnikami CPI GUS', zakresy: [['10 lat', 10], ['20 lat', 20], ['Od 1995', 0]], serie: [
    { nazwa: 'Przeciętne brutto', pkt: lataSr.filter((r) => +r >= 1995).map((r) => [rr(r), ROCZNE[r]]) },
    { nazwa: `Przeciętne w cenach z ${cpiRok} r.`, pkt: lataSr.filter((r) => +r >= 1995).map((r) => [rr(r), realnaPlaca(r)]) },
    { nazwa: 'Płaca minimalna', pkt: PLACA.filter(([od]) => od <= `${rokSr}-12-31`), schodki: true }] },
  'mediana-zarobkow': { tytul: 'Mediana i średnia zarobków miesiąc po miesiącu', jednostka: 'zł', zrodlo: 'GUS, rozkład wynagrodzeń w gospodarce narodowej', zakresy: [['Rok', 1], ['Od 2024', 0]], serie: [
    { nazwa: 'Mediana', pkt: Object.keys(ME).sort().map((m) => [`${m}-01`, ME[m][0]]) }, { nazwa: 'Średnia', pkt: Object.keys(SR).sort().map((m) => [`${m}-01`, SR[m][0]]) }] },
  'stopy-procentowe-nbp': { tytul: 'Stopy procentowe NBP od 1998 r.', jednostka: '%', zrodlo: 'NBP', zakresy: [['5 lat', 5], ['10 lat', 10], ['Od 1998', 0]], serie: [
    { nazwa: 'Referencyjna', pkt: HIST.map((z) => [z[0], z[1]]), schodki: true }, { nazwa: 'Lombardowa', pkt: HIST.map((z) => [z[0], z[2]]), schodki: true }] },
  inflacja: { tytul: 'Inflacja rok do roku i stopa referencyjna NBP', jednostka: '%', zrodlo: 'GUS, NBP', zakresy: [['3 lata', 3], ['10 lat', 10], ['Od 2000', 0]], serie: [
    { nazwa: 'Inflacja r/r', pkt: odczyty(1000).filter((o) => o.ym >= '2000').map((o) => [`${o.ym}-01`, o.rr]) }, { nazwa: 'Stopa referencyjna', pkt: HIST.filter((z) => z[0] >= '2000').map((z) => [z[0], z[1]]), schodki: true }] },
  'limity-zus': { tytul: 'Roczny limit 30-krotności od 1999 r.', jednostka: 'zł', zrodlo: 'ZUS, Monitor Polski', zakresy: [['10 lat', 10], ['Od 1999', 0]], serie: [
    { nazwa: 'Limit 30-krotności', pkt: Object.keys(L30).sort().map((r) => [rr(r), L30[r]]) }] },
};
const csvL = (n: number | null | undefined) => (n == null ? '' : String(n).replace('.', ','));
export const CSV: Record<string, (string | number)[][]> = {
  'przecietne-wynagrodzenie': [['rok', 'przecietne_brutto', `w_cenach_${cpiRok}_nowe_zl`], ...lataSr.map((r) => [r, csvL(ROCZNE[r]), csvL(realnaPlaca(r))])],
  'mediana-zarobkow': [['rodzaj', 'nazwa', 'wojewodztwo', 'mediana_brutto'], ...Object.keys(ME).sort().map((m) => ['miesiac', m, '', csvL(ME[m][0])]), ...pow.map((p) => [p[1], p[0], p[2], csvL(p[3])])],
  'stopy-procentowe-nbp': [['od', 'referencyjna', 'lombardowa', 'depozytowa'], ...HIST.map((z) => [z[0], csvL(z[1]), csvL(z[2]), csvL(z[3])])],
  inflacja: [['miesiac', 'inflacja_rr', 'inflacja_mm', 'uwagi'], ...odczyty(1000).map((o) => [o.ym, csvL(o.rr), csvL(o.mm), o.szybki ? 'szybki szacunek' : ''])],
  'limity-zus': [['rok', 'limit_30_krotnosci'], ...Object.keys(L30).sort().map((r) => [r, csvL(L30[r])])],
};
export const csvTekst = (k: string) => '﻿' + CSV[k].map((w) => w.join(';')).join('\r\n') + '\r\n';

// ---------- podstawianie ----------
export const podstaw = (t: string) => t.replace(/\{\{([a-z0-9_]+)\}\}/g, (_, k) => { if (!(k in TOKENY)) throw new Error(`Nieznany token {{${k}}} w treści wskaźnika`); return TOKENY[k]; }).replace(/(^|[\s>(])([Ww]) wrześniu/g, '$1$2e wrześniu');
export const podstawHtml = (h: string) => podstaw(h.replace(/<p>\{\{blok:([a-z0-9_]+)\}\}<\/p>/g, (_, k) => { if (!(k in BLOKI)) throw new Error(`Nieznany blok ${k}`); return BLOKI[k]; }));
export const ROK_BUDOWY = ROK;
