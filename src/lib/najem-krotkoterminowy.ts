// Najem krótkoterminowy – opłacalność i podatek (stan prawny XII 2026):
// ryczałt – ustawa o ryczałcie (t.j. Dz.U. 2025 poz. 843) art. 12 ust. 1 pkt 4: 8,5% do 100 000 zł, 12,5% od nadwyżki
// (najem prywatny – lit. a, usługi zakwaterowania PKWiU 55 – lit. c); małżonkowie – każde z nich ma własny próg 100 000 zł.
// VAT – ustawa o VAT (t.j. Dz.U. 2026 poz. 1263) art. 113 ust. 1: zwolnienie do 240 000 zł sprzedaży rocznie;
// usługi zakwaterowania 8% (zał. 3 poz. 47, PKWiU 55); zwolnienie z art. 43 ust. 1 pkt 36 tylko „na cele mieszkaniowe”.
// Rejestr – ustawa o zmianie ustawy o usługach hotelarskich (druk 3119, uchwalona 8.10.2026, poprawki Senatu przyjęte
// 19.11.2026, u prezydenta od 20.11.2026): usługa hotelarska < 30 dni, wpis do ewidencji gminy (opłata skarbowa 40 zł),
// numer ID w CWTON w ofercie, kara do 50 000 zł; zakazy wspólnot i stref gminnych od 1.01.2028.

export const PROG = 100000;
export const LIMIT_VAT = 240000;

export interface DaneNK {
  /** cena za noc płacona przez gościa (zł) */
  cenaNoc: number;
  /** obłożenie – odsetek nocy w roku (0–1) */
  oblozenie: number;
  /** średnia długość pobytu (noce) */
  pobyt: number;
  /** prowizja platformy od gospodarza (0–1) */
  prowizja: number;
  /** koszt sprzątania i prania za jeden pobyt (zł) */
  sprzatanie: number;
  /** media, internet, środki czystości – miesięcznie (zł), przy krótkim najmie płaci właściciel */
  media: number;
  /** czynsz do wspólnoty/spółdzielni – miesięcznie (zł), w obu wariantach */
  czynszAdm: number;
  /** czynsz przy najmie długoterminowym – miesięcznie (zł), media płaci najemca */
  czynszDlugi: number;
  /** współwłasność małżonków – próg 100 000 zł u każdego */
  malzonkowie?: boolean;
}

export interface WariantNK {
  przychod: number;
  podatek: number;
  koszty: number;
  naCzysto: number;
}

export interface WynikNK {
  noce: number;
  pobyty: number;
  krotki: WariantNK & { prowizja: number; sprzatanie: number; media: number };
  dlugi: WariantNK;
  roznica: number;
  /** cena za noc, przy której krótki najem daje tyle co długi */
  progOplacalnosci: number;
  vat: boolean;
  uwagi: string[];
}

const zl = (n: number) => Math.round(n * 100) / 100;

export function ryczaltNajem(przychod: number, malzonkowie = false): number {
  const prog = malzonkowie ? 2 * PROG : PROG;
  const p = Math.max(0, przychod);
  return zl(Math.min(p, prog) * 0.085 + Math.max(0, p - prog) * 0.125);
}

function krotki(x: DaneNK, cenaNoc: number) {
  const noce = Math.round(365 * Math.min(1, Math.max(0, x.oblozenie)));
  const pobyty = x.pobyt > 0 ? Math.ceil(noce / x.pobyt) : 0;
  const przychod = zl(noce * Math.max(0, cenaNoc));
  const prowizja = zl(przychod * Math.max(0, x.prowizja));
  const sprzatanie = zl(pobyty * Math.max(0, x.sprzatanie));
  const media = zl(12 * Math.max(0, x.media));
  const adm = 12 * Math.max(0, x.czynszAdm);
  const podatek = ryczaltNajem(przychod, x.malzonkowie);
  const koszty = zl(prowizja + sprzatanie + media + adm);
  return { noce, pobyty, przychod, prowizja, sprzatanie, media, podatek, koszty, naCzysto: zl(przychod - koszty - podatek) };
}

export function najemKrotkoterminowy(x: DaneNK): WynikNK {
  const k = krotki(x, x.cenaNoc);
  const przychodD = zl(12 * Math.max(0, x.czynszDlugi));
  const podatekD = ryczaltNajem(przychodD, x.malzonkowie);
  const kosztyD = zl(12 * Math.max(0, x.czynszAdm));
  const dlugi = { przychod: przychodD, podatek: podatekD, koszty: kosztyD, naCzysto: zl(przychodD - kosztyD - podatekD) };

  // próg opłacalności – bisekcja po cenie za noc
  let lo = 0, hi = 100000;
  if (k.noce === 0 || krotki(x, hi).naCzysto < dlugi.naCzysto) lo = hi = NaN;
  else for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (krotki(x, m).naCzysto >= dlugi.naCzysto) hi = m; else lo = m; }

  const uwagi: string[] = [];
  const vat = k.przychod > LIMIT_VAT;
  if (vat) uwagi.push('Przychód przekracza 240 000 zł – trzeba zarejestrować się do VAT i doliczać 8% VAT do noclegów.');
  if (k.przychod > (x.malzonkowie ? 2 * PROG : PROG)) uwagi.push('Nadwyżka ponad próg 100 000 zł jest opodatkowana stawką 12,5%.');
  const { noce, pobyty, ...reszta } = k;
  return {
    noce, pobyty, krotki: reszta, dlugi,
    roznica: zl(k.naCzysto - dlugi.naCzysto),
    progOplacalnosci: Number.isNaN(hi) ? NaN : Math.ceil(hi),
    vat, uwagi,
  };
}
