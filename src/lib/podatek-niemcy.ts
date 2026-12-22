// Niemiecki podatek dochodowy 2026 – szacunek zwrotu dla pracownika z Polski.
// §32a EStG (taryfa od VZ 2026, Grundfreibetrag 12 348 €), §32a ust. 5 (Splitting), §32b (Progressionsvorbehalt),
// §9 ust. 1 nr 4–5 (Entfernungspauschale 0,38 €/km, Familienheimfahrt, nocleg do 1000 €/mies.), §9a (1230 €), §10c (36 €),
// §1 ust. 3 i §1a EStG (rezydent na wniosek, Polska – 2. grupa państw: limity × 3/4, BMF 2.12.2025),
// §50 ust. 1 (pracownik z ograniczonym obowiązkiem zachowuje Grundfreibetrag), SolZG §3–4 (Freigrenze 20 350 / 40 700 €).
// Składki 2026: RV 9,3% do 101 400 €, KV 7,3% + 1,45% (średni Zusatzbeitrag 2,9%) do 69 750 €, PV 1,8% / 2,4% bez dzieci.

export const GRUNDFREIBETRAG_2026 = 12348;
export const PAUSCHBETRAG_AN = 1230;
export const SONDERAUSGABEN_PAUSCH = 36;
export const KM_STAWKA = 0.38;
export const NOCLEG_MAX_MIES = 1000;
/** limit dochodów spoza Niemiec dla Polski (2. grupa – 3/4 Grundfreibetrag); przy małżonkach podwójny */
export const LIMIT_PL_SAMOTNIE = Math.round(GRUNDFREIBETRAG_2026 * 0.75); // 9261 €
export const LIMIT_PL_MALZENSTWO = LIMIT_PL_SAMOTNIE * 2; // 18 522 €

/** taryfa §32a ust. 1 EStG od 2026 r. (podatek zaokrąglony w dół do pełnych euro) */
export function estTarif2026(zve: number): number {
  const x = Math.floor(Math.max(0, zve));
  let s: number;
  if (x <= 12348) s = 0;
  else if (x <= 17799) { const y = (x - 12348) / 10000; s = (914.51 * y + 1400) * y; }
  else if (x <= 69878) { const z = (x - 17799) / 10000; s = (173.1 * z + 2397) * z + 1034.87; }
  else if (x <= 277825) s = 0.42 * x - 11135.63;
  else s = 0.45 * x - 19470.38;
  return Math.floor(s);
}

/** Splitting (§32a ust. 5): podwójny podatek od połowy wspólnego dochodu */
export const estSplitting2026 = (zve: number) => 2 * estTarif2026(Math.floor(Math.max(0, zve)) / 2);

/** podatek z Progressionsvorbehalt (§32b): stawka liczona od dochodu powiększonego o dochód zagraniczny */
export function estZProgresja(zve: number, zagraniczny: number, splitting: boolean): number {
  const f = splitting ? estSplitting2026 : estTarif2026;
  const z = Math.max(0, zve), a = Math.max(0, zagraniczny);
  if (z <= 0) return 0;
  if (a <= 0) return f(z);
  const stawka = f(z + a) / (z + a);
  return Math.floor(z * stawka);
}

/** Solidaritätszuschlag z Freigrenze i strefą przejściową 11,9% */
export function soli(est: number, splitting: boolean): number {
  const fg = splitting ? 40700 : 20350;
  if (est <= fg) return 0;
  return Math.floor(Math.min(est * 0.055, (est - fg) * 0.119) * 100 + 1e-6) / 100;
}

/** odliczalne składki pracownika (Vorsorgeaufwendungen, szacunek): RV w całości, KV bez 4% (Krankengeld), PV */
export function skladkiOdliczalne(brutto: number, bezDzieci = false): number {
  const b = Math.max(0, brutto);
  const rv = Math.min(b, 101400) * 0.093;
  const kv = Math.min(b, 69750) * (0.073 + 0.0145) * 0.96;
  const pv = Math.min(b, 69750) * (bezDzieci ? 0.024 : 0.018);
  return Math.round(rv + kv + pv);
}

export interface KosztyPracy {
  /** km w jedną stronę z mieszkania do pracy */
  kmDojazd?: number;
  dniPracy?: number;
  /** podwójne gospodarstwo: km z miejsca pracy do domu w Polsce */
  kmDom?: number;
  /** liczba przejazdów do domu (najwyżej 1 tygodniowo) */
  przejazdyDom?: number;
  noclegMies?: number;
  miesiaceNoclegu?: number;
  inne?: number;
}

/** Werbungskosten: faktyczne koszty, nie mniej niż 1230 € (§9a) */
export function kosztyPracy(k: KosztyPracy) {
  const dojazd = Math.floor(Math.max(0, k.kmDojazd ?? 0)) * Math.max(0, k.dniPracy ?? 0) * KM_STAWKA;
  const dom = Math.floor(Math.max(0, k.kmDom ?? 0)) * Math.min(53, Math.max(0, k.przejazdyDom ?? 0)) * KM_STAWKA;
  const nocleg = Math.min(NOCLEG_MAX_MIES, Math.max(0, k.noclegMies ?? 0)) * Math.min(12, Math.max(0, k.miesiaceNoclegu ?? 0));
  const faktyczne = Math.round(dojazd + dom + nocleg + Math.max(0, k.inne ?? 0));
  return { dojazd: Math.round(dojazd), dom: Math.round(dom), nocleg: Math.round(nocleg), faktyczne, przyjete: Math.max(PAUSCHBETRAG_AN, faktyczne) };
}

/** szacunek Lohnsteuer pobranego w trakcie roku: miesięczne potrącenie jak przy pracy przez cały rok (klasa I albo III) */
export function lohnsteuerSzacunek(brutto: number, miesiace: number, klasa: 'I' | 'III', bezDzieci = false): number {
  const m = Math.min(12, Math.max(1, miesiace));
  const roczne = (brutto * 12) / m;
  const zve = roczne - PAUSCHBETRAG_AN - skladkiOdliczalne(roczne, bezDzieci) - SONDERAUSGABEN_PAUSCH * (klasa === 'III' ? 2 : 1);
  const est = klasa === 'III' ? estSplitting2026(zve) : estTarif2026(zve);
  return Math.round(((est + soli(est, klasa === 'III')) * m) / 12);
}

export interface DaneNiemcy extends KosztyPracy {
  brutto: number;
  miesiace?: number;
  malzenstwo?: boolean;
  /** Twój dochód spoza Niemiec (np. w Polsce) w tym samym roku, w euro */
  dochodPl?: number;
  /** dochód małżonka (liczy się tylko przy małżeństwie), w euro */
  dochodPlMalzonka?: number;
  bezDzieci?: boolean;
  /** podatek pobrany z pensji (Lohnsteuer + Soli); gdy brak – szacunek */
  pobrany?: number;
  klasa?: 'I' | 'III';
}

export function zwrotNiemcy(d: DaneNiemcy) {
  const brutto = Math.max(0, d.brutto);
  const miesiace = Math.min(12, Math.max(1, d.miesiace ?? 12));
  const plWlasny = Math.max(0, d.dochodPl ?? 0);
  const plMalzonka = d.malzenstwo ? Math.max(0, d.dochodPlMalzonka ?? 0) : 0;
  const pl = plWlasny + plMalzonka;
  const k = kosztyPracy(d);
  const skladki = skladkiOdliczalne(brutto, d.bezDzieci);
  const dochodDe = Math.max(0, brutto - k.przyjete);
  // §1 ust. 3 / §1a: co najmniej 90% dochodów w Niemczech albo dochody spoza Niemiec do limitu (Polska: 3/4)
  const limit = d.malzenstwo ? LIMIT_PL_MALZENSTWO : LIMIT_PL_SAMOTNIE;
  const warunek = pl <= limit || dochodDe >= 0.9 * (dochodDe + pl);
  const splitting = !!d.malzenstwo && warunek;
  const zve = Math.max(0, dochodDe - skladki - SONDERAUSGABEN_PAUSCH * (splitting ? 2 : 1));
  // §32b ust. 1 pkt 5: dochody spoza Niemiec podnoszą stawkę (Progressionsvorbehalt) – przy §1 ust. 3, §1a i §50;
  // Splitting: dochody obojga małżonków; bez Splittingu: tylko własne
  const est = estZProgresja(zve, splitting ? pl : plWlasny, splitting);
  const naleznyRazem = est + soli(est, splitting);
  const klasa = d.klasa ?? (splitting ? 'III' : 'I');
  const pobrany = d.pobrany != null && d.pobrany > 0 ? d.pobrany : lohnsteuerSzacunek(brutto, miesiace, klasa, d.bezDzieci);
  return {
    koszty: k,
    skladki,
    zve,
    podatek: est,
    soli: Math.round((naleznyRazem - est) * 100) / 100,
    nalezny: Math.round(naleznyRazem * 100) / 100,
    pobrany,
    zwrot: Math.round((pobrany - naleznyRazem) * 100) / 100,
    splitting,
    warunek,
    limit,
  };
}
