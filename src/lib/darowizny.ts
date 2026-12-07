// Odliczenie darowizn w PIT (stan prawny XII 2026):
// ustawa o PIT (t.j. Dz.U. 2026 poz. 592) art. 26 ust. 1 pkt 9 lit. a–e (OPP, kult religijny, krwiodawstwo, szkoły zawodowe,
// Pałac Saski), ust. 5 (łącznie do 6% dochodu; bez osób fizycznych), ust. 6b, ust. 7 pkt 1–3 (dowody); art. 30c ust. 2 pkt 4 –
// na liniowym tylko darowizny na kształcenie zawodowe (art. 26 ust. 6eb – tylko przy działalności).
// Ryczałt: ustawa o ryczałcie (t.j. Dz.U. 2025 poz. 843) art. 11 ust. 1–2 – od przychodu, art. 26 ust. 5 „odpowiednio”.
// Krew: 130 zł za litr krwi lub składników (podatki.gov.pl, aktualizacja 1.12.2026); od dochodów 2027 r. stawka podwojona
// (Dz.U. 2026 poz. 1541 art. 1 pkt 1 lit. a, art. 4) – 260 zł/l.
// Kościelna działalność charytatywno-opiekuńcza – ustawy o stosunku Państwa do 11 kościołów: bez limitu, warunek – sprawozdanie
// o przeznaczeniu w ciągu 2 lat (podatki.gov.pl, „darowizny z innych ustaw”).

export const LIMIT_PROC = 0.06;
export const STAWKA_KRWI: Record<2026 | 2027, number> = { 2026: 130, 2027: 260 };

export type FormaD = 'skala' | 'ryczalt' | 'liniowy';

export interface DaneD {
  rok: 2026 | 2027;
  forma: FormaD;
  /** skala/liniowy: dochód po odjęciu składek na ubezpieczenia społeczne; ryczałt: przychód */
  dochod: number;
  stawkaRyczaltu?: number;
  /** organizacje pożytku publicznego (zł) */
  opp?: number;
  /** cele kultu religijnego (zł) */
  kult?: number;
  /** litry oddanej krwi lub jej składników (honorowo) */
  krewLitry?: number;
  /** kościelna działalność charytatywno-opiekuńcza – bez limitu (zł) */
  koscielne?: number;
  /** kształcenie zawodowe – publiczne szkoły zawodowe (zł), tylko przy działalności */
  szkoly?: number;
}

export interface WynikD {
  limit: number;
  krew: number;
  limitowane: number;
  odliczoneLimitowane: number;
  przepada: number;
  koscielne: number;
  odliczenie: number;
  oszczednosc: number;
  uwagi: string[];
}

const gr = (n: number) => Math.round(n * 100) / 100;
const nn = (n?: number) => Math.max(0, +(n ?? 0) || 0);

/** podatek na skali za 2026/2027 r. (12%/32%, kwota zmniejszająca 3600 zł, próg 120 000 zł) */
export function podatekSkala(d: number): number {
  const b = Math.max(0, d);
  return gr(b <= 120000 ? Math.max(0, 0.12 * b - 3600) : 10800 + 0.32 * (b - 120000));
}

export function darowizny(x: DaneD): WynikD {
  const dochod = nn(x.dochod);
  const limit = gr(dochod * LIMIT_PROC);
  const uwagi: string[] = [];
  const krew = gr(nn(x.krewLitry) * STAWKA_KRWI[x.rok]);

  if (x.forma === 'liniowy') {
    const szkoly = nn(x.szkoly);
    const odl = gr(Math.min(szkoly, limit));
    const pomin = nn(x.opp) + nn(x.kult) + krew + nn(x.koscielne);
    if (pomin > 0) uwagi.push('Na podatku liniowym nie odliczysz darowizn na OPP, kult religijny, krwiodawstwa ani kościelnych – tylko darowizny na publiczne szkoły zawodowe (art. 30c ust. 2 pkt 4).');
    if (szkoly > limit) uwagi.push(`Nadwyżka ponad 6% dochodu (${gr(szkoly - odl)} zł) przepada – nie przechodzi na kolejny rok.`);
    return { limit, krew: 0, limitowane: szkoly, odliczoneLimitowane: odl, przepada: gr(szkoly - odl), koscielne: 0, odliczenie: odl, oszczednosc: gr(odl * 0.19), uwagi };
  }

  const limitowane = gr(nn(x.opp) + nn(x.kult) + krew + nn(x.szkoly));
  const odliczoneLimitowane = gr(Math.min(limitowane, limit));
  const przepada = gr(limitowane - odliczoneLimitowane);
  if (przepada > 0) uwagi.push(`Ponad limit 6% wychodzi ${przepada.toLocaleString('pl-PL')} zł – tej części nie odliczysz ani teraz, ani w kolejnym roku.`);
  // łączne odliczenia nie mogą przekroczyć dochodu (przychodu)
  const koscielne = gr(Math.min(nn(x.koscielne), Math.max(0, dochod - odliczoneLimitowane)));
  if (nn(x.koscielne) > 0) uwagi.push('Darowiznę na kościelną działalność charytatywno-opiekuńczą odliczysz bez limitu tylko z dowodem wpłaty i sprawozdaniem kościelnej osoby prawnej o jej przeznaczeniu (w ciągu 2 lat).');
  const odliczenie = gr(odliczoneLimitowane + koscielne);

  let oszczednosc: number;
  if (x.forma === 'ryczalt') {
    oszczednosc = gr(odliczenie * nn(x.stawkaRyczaltu ?? 0.085));
  } else {
    oszczednosc = gr(podatekSkala(dochod) - podatekSkala(dochod - odliczenie));
    if (podatekSkala(dochod) === 0 && odliczenie > 0) uwagi.push('Przy tym dochodzie podatek i tak wynosi 0 zł (kwota wolna 30 000 zł) – odliczenie nic nie da.');
  }
  return { limit, krew, limitowane, odliczoneLimitowane, przepada, koscielne, odliczenie, oszczednosc, uwagi };
}
