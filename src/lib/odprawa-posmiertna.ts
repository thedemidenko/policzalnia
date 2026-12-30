// Odprawa pośmiertna – podział między rodzinę i dopłata przy polisie (art. 93 KP, t.j. Dz.U. 2026 poz. 1245):
// § 2 – 1, 3 albo 6 pensji zależnie od stażu; § 5 – równe części; § 6 – jedna uprawniona osoba dostaje połowę;
// § 7 – gdy pracodawca ubezpieczył pracownika na życie, dopłaca tylko różnicę. Polisę odejmujemy od części osoby, która ją dostała
// (SN z 20.12.2017 r., III PK 10/17).
const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
export type StazOdprawy = 'do10' | 'od10' | 'od15';
export const PENSJE: Record<StazOdprawy, number> = { do10: 1, od10: 3, od15: 6 };

export interface PodzialOdprawy {
  osob: number;
  /** pełna kwota z § 2 */
  pelna: number;
  /** kwota dla całej rodziny – połowa pełnej, gdy uprawniona jest jedna osoba */
  razem: number;
  naOsobe: number;
  /** ile pracodawca dopłaci osobie, która dostała pieniądze z polisy opłaconej przez firmę */
  poPolisie: number;
}

export function podzialOdprawy(x: { pensja: number; staz: StazOdprawy; malzonek: boolean; dzieci: number; rodzice: number; polisa: number }): PodzialOdprawy {
  const osob = (x.malzonek ? 1 : 0) + x.dzieci + x.rodzice;
  const pelna = r2(x.pensja * PENSJE[x.staz]);
  if (!osob) return { osob, pelna, razem: 0, naOsobe: 0, poPolisie: 0 };
  const razem = osob === 1 ? r2(pelna / 2) : pelna;
  const naOsobe = r2(razem / osob);
  return { osob, pelna, razem, naOsobe, poPolisie: Math.max(0, r2(naOsobe - x.polisa)) };
}
