// Praca zdalna – ryczałt i okazjonalna praca zdalna (stan prawny XII 2026):
// Kodeks pracy (t.j. Dz.U. 2026 poz. 1245) art. 67[18]–67[34]: art. 67[24] § 4–5 (ryczałt odpowiada przewidywanym kosztom –
// normy zużycia energii, koszty usług telekomunikacyjnych), art. 67[25] (ryczałt nie jest przychodem w PIT),
// art. 67[33] (okazjonalna praca zdalna do 24 dni w roku – bez obowiązku ryczałtu).
// Składki: ustawa o sus (t.j. Dz.U. 2026 poz. 1474) art. 18 ust. 1 + art. 4 pkt 9 – podstawą jest przychód w rozumieniu PIT.

export const DNI_OKAZJONALNEJ = 24;

export interface DaneRyczaltu {
  /** dni pracy zdalnej w miesiącu */
  dni: number;
  /** godziny pracy dziennie */
  godziny?: number;
  /** łączna moc sprzętu używanego do pracy (W) – laptop, monitor, oświetlenie */
  mocW?: number;
  /** cena energii z rachunku, brutto z dystrybucją (zł/kWh) */
  cenaKwh?: number;
  /** miesięczny abonament internetowy (zł) */
  internet?: number;
  /** jaka część korzystania z internetu przypada na pracę (0–1) */
  udzialInternetu?: number;
  /** inne koszty uzgodnione z pracodawcą, np. ogrzewanie, woda (zł/mies.) */
  inne?: number;
}

export interface WynikRyczaltu {
  kwh: number;
  prad: number;
  internet: number;
  inne: number;
  razem: number;
  /** ryczałt za jeden dzień pracy zdalnej */
  dzienny: number;
  /** podwyżka brutto, która dałaby tyle samo na rękę (etat, 12% PIT, bez PPK) */
  bruttoRownowazne: number;
  /** koszt pracodawcy takiej podwyżki (składki pracodawcy 20,48%) */
  kosztPodwyzki: number;
}

const gr = (n: number) => Math.round(n * 100) / 100;
/** z 1 zł brutto pensji na rękę zostaje: (1 − 13,71%) × (1 − 9% zdrowotnej − 12% PIT) – przy wykorzystanych kosztach i kwocie wolnej */
export const NETTO_Z_BRUTTO = (1 - 0.1371) * (1 - 0.09 - 0.12);
export const SKLADKI_PRACODAWCY = 0.2048;

export function ryczalt(x: DaneRyczaltu): WynikRyczaltu {
  const dni = Math.max(0, x.dni);
  const godz = Math.max(0, x.godziny ?? 8);
  const kwh = (dni * godz * Math.max(0, x.mocW ?? 90)) / 1000;
  const prad = kwh * Math.max(0, x.cenaKwh ?? 1.1);
  const internet = Math.max(0, x.internet ?? 0) * Math.min(1, Math.max(0, x.udzialInternetu ?? 0));
  const inne = Math.max(0, x.inne ?? 0);
  const razem = gr(prad + internet + inne);
  const brutto = gr(razem / NETTO_Z_BRUTTO);
  return {
    kwh: gr(kwh), prad: gr(prad), internet: gr(internet), inne: gr(inne), razem,
    dzienny: dni > 0 ? gr(razem / dni) : 0,
    bruttoRownowazne: brutto, kosztPodwyzki: gr(brutto * (1 + SKLADKI_PRACODAWCY)),
  };
}

/** Ile dni okazjonalnej pracy zdalnej zostało w roku. */
export const zostaloOkazjonalnej = (wykorzystane: number) => Math.max(0, DNI_OKAZJONALNEJ - Math.max(0, Math.floor(wykorzystane)));
