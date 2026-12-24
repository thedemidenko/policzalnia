// Zwolnienie od pracy z ważnych powodów rodzinnych („urlop okolicznościowy”) – § 15 i 16 rozporządzenia z 15.05.1996
// (t.j. Dz.U. 2014 poz. 1632): 2 dni albo 1 dzień, z wynagrodzeniem. Lista osób jest zamknięta.
export type Zdarzenie = 'slub' | 'dziecko' | 'pogrzeb';
export type Osoba = 'ja' | 'dziecko' | 'malzonek' | 'rodzic' | 'ojczym' | 'rodzenstwo' | 'tesciowie' | 'dziadkowie' | 'wnuk' | 'dziadkowie-malzonka' | 'szwagier' | 'wujek' | 'partner';

const POGRZEB: Partial<Record<Osoba, number>> = { malzonek: 2, dziecko: 2, rodzic: 2, ojczym: 2, rodzenstwo: 1, tesciowie: 1, dziadkowie: 1 };

/** podOpieka – osoba na utrzymaniu pracownika lub pod jego bezpośrednią opieką (§ 15 pkt 2) */
export function dniOkolicznosciowe(zdarzenie: Zdarzenie, osoba: Osoba = 'ja', podOpieka = false): number {
  if (zdarzenie === 'dziecko') return 2;
  if (zdarzenie === 'slub') return osoba === 'ja' ? 2 : osoba === 'dziecko' ? 1 : 0;
  return POGRZEB[osoba] ?? (podOpieka && osoba !== 'ja' ? 1 : 0);
}
