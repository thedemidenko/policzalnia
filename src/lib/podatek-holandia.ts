// Holenderski podatek dochodowy 2026 (box 1) – szacunek zwrotu dla pracownika mieszkającego w Polsce.
// Źródła: Belastingdienst – „Belastingschijven en tarieven” (2026), Fiscale informatie 2026 rozdz. 21 (heffingskortingen)
// i rozdz. 30 („U woont buiten Nederland”), „Tabel arbeidskorting 2026”, „Heffingskortingen (internationaal)”,
// Handboek Loonheffingen 2026 (październik), Toelichting aangifte C 2025 (premie-inkomen – metoda 2, inkomensverklaring).
// Stawka w 1. progu 35,75% = 8,10% podatku + 27,65% składek volksverzekeringen (AOW 17,90 + Anw 0,10 + Wlz 9,65).

export const PROG_1 = 38883;
export const PROG_2 = 78426;
export const STAWKA_PODATEK_1 = 0.081;
export const STAWKA_PREMIE = 0.2765;
export const STAWKA_2 = 0.3756;
export const STAWKA_3 = 0.495;
/** udział podatku i składek w ulgach (belastingdeel 8,10/35,75, premiedeel 27,65/35,75) */
export const BELASTINGDEEL = 8.1 / 35.75;
export const PREMIEDEEL = 27.65 / 35.75;
/** granica, do której Belastingdienst przejmuje arbeidskorting naliczoną przez pracodawcę */
export const AK_GRANICA_PRACODAWCY = 45593;

/** algemene heffingskorting 2026 (przed wiekiem AOW) */
export function ahk2026(dochod: number): number {
  const x = Math.max(0, dochod);
  if (x <= 29736) return 3115;
  if (x >= PROG_2) return 0;
  return Math.max(0, Math.round(3115 - 0.06398 * (x - 29736)));
}

/** arbeidskorting 2026 (przed wiekiem AOW) – Tabel arbeidskorting 2026 */
export function ak2026(arbeidsinkomen: number): number {
  const x = Math.max(0, arbeidsinkomen);
  let k: number;
  if (x <= 11965) k = 0.08324 * x;
  else if (x <= 25845) k = 996 + 0.31009 * (x - 11965);
  else if (x <= 45592) k = 5300 + 0.0195 * (x - 25845);
  else if (x <= 132920) k = 5685 - 0.0651 * (x - 45592);
  else k = 0;
  return Math.max(0, Math.round(k));
}

/** sam podatek (bez składek) od dochodu w box 1 */
export function podatekBox1(dochod: number): number {
  const x = Math.max(0, dochod);
  return STAWKA_PODATEK_1 * Math.min(x, PROG_1) + STAWKA_2 * Math.max(0, Math.min(x, PROG_2) - PROG_1) + STAWKA_3 * Math.max(0, x - PROG_2);
}

/**
 * Szacunek podatku pobranego przez pracodawcę: tabela miesięczna liczy tak, jakby pensja trwała cały rok,
 * i co miesiąc odlicza 1/12 ulg (loonheffingskorting), jeśli pracownik o nią poprosił.
 * Mieszkańcowi innego państwa UE pracodawca odlicza część składkową obu ulg, a część podatkową tylko z arbeidskorting
 * (Handboek Loonheffingen 2026, par. 9.3.7 – landenkring 2c – i 24.1).
 */
export function pobranySzacunek(dochod: number, miesiace: number, zUlga: boolean): { pobrany: number; akPracodawcy: number } {
  const m = Math.min(12, Math.max(1, miesiace));
  const roczny = Math.max(0, dochod) * 12 / m;
  const podatek = podatekBox1(roczny), skladki = STAWKA_PREMIE * Math.min(roczny, PROG_1);
  const ahk = zUlga ? ahk2026(roczny) : 0, ak = zUlga ? ak2026(roczny) : 0;
  const pobranyRok = Math.max(0, podatek - BELASTINGDEEL * ak) + Math.max(0, skladki - PREMIEDEEL * (ahk + ak));
  return { pobrany: pobranyRok * m / 12, akPracodawcy: zUlga ? ak2026(roczny) * m / 12 : 0 };
}

export type DaneNl = {
  /** dochód opodatkowany w Holandii (fiscaal loon z jaaropgaaf), € */
  dochod: number;
  /** miesiące pracy i ubezpieczenia w Holandii */
  miesiace: number;
  /** dochody spoza Holandii w tym samym roku (np. w Polsce), € */
  dochodPoza: number;
  /** podatek pobrany przez pracodawcę (ingehouden loonheffing); 0 = oszacuj */
  pobrany: number;
  /** czy pracodawca stosował ulgę (loonheffingskorting) */
  zUlga: boolean;
};

export type WynikNl = {
  kwalifikujacy: boolean;
  udzialNl: number;
  podatek: number;
  skladki: number;
  ahk: number;
  ak: number;
  ulgaPodatek: number;
  ulgaSkladki: number;
  nalezny: number;
  pobrany: number;
  pobranySzacowany: boolean;
  zwrot: number;
  /** ulgę za pracę przejęto od pracodawcy (krótka praca) – wynik mniej pewny */
  akPrzejeta: boolean;
};

export function zwrotHolandia(d: DaneNl): WynikNl {
  const m = Math.min(12, Math.max(1, d.miesiace || 12));
  const y = Math.max(0, d.dochod), poza = Math.max(0, d.dochodPoza);
  const swiat = y + poza;
  const udzialNl = swiat > 0 ? y / swiat : 1;
  // 90%-eis: co najmniej 90% dochodu światowego opodatkowane w Holandii (wymaga inkomensverklaring z polskiego US)
  const kwalifikujacy = udzialNl >= 0.9;

  const szac = pobranySzacunek(y, m, d.zUlga);
  const pobranySzacowany = !(d.pobrany > 0);
  const pobrany = pobranySzacowany ? szac.pobrany : d.pobrany;

  // ulgi: kwalifikujący – od dochodu światowego; pozostali – od dochodu holenderskiego
  const baza = kwalifikujacy ? swiat : y;
  const ahk = ahk2026(baza);
  let ak = ak2026(baza);
  // pracodawca naliczył wyższą arbeidskorting, a dochód z pracy ≤ 45 593 € → urząd ją przejmuje (do 5685 €)
  if (d.zUlga && baza <= AK_GRANICA_PRACODAWCY) ak = Math.max(ak, Math.min(5685, Math.round(szac.akPracodawcy)));

  const akPrzejeta = ak > ak2026(baza);

  const podatek = podatekBox1(y);
  // premie-inkomen: najwyżej próg 1 proporcjonalnie do okresu ubezpieczenia (metoda 2)
  const skladki = STAWKA_PREMIE * Math.min(y, PROG_1 * m / 12);
  // część podatkowa ulg: kwalifikujący – wszystkie, pozostali z UE – tylko arbeidskorting
  const ulgaPodatek = Math.min(podatek, BELASTINGDEEL * (kwalifikujacy ? ahk + ak : ak));
  // część składkowa ulg – tylko za okres ubezpieczenia w Holandii
  const ulgaSkladki = Math.min(skladki, PREMIEDEEL * (ahk + ak) * m / 12);
  const nalezny = podatek - ulgaPodatek + skladki - ulgaSkladki;
  const r = (n: number) => Math.round(n) || 0;
  return {
    kwalifikujacy, udzialNl, podatek: r(podatek), skladki: r(skladki), ahk, ak,
    ulgaPodatek: r(ulgaPodatek), ulgaSkladki: r(ulgaSkladki), nalezny: r(nalezny),
    pobrany: r(pobrany), pobranySzacowany, zwrot: r(pobrany - nalezny), akPrzejeta,
  };
}
