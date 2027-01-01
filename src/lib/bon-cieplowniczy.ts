// Bon ciepłowniczy – ustawa z 12.09.2025 (Dz.U. 2025 poz. 1302, zm. 2026 poz. 32 i 900): art. 2 ust. 1 – próg dochodu
// 3272,69 zł (1 osoba) / 2454,52 zł na osobę, ust. 4 – „złotówka za złotówkę”, ust. 10 pkt 2 – kwoty za 2026 r. według
// jednoskładnikowej ceny ciepła netto z 31.05.2026, ust. 11 – poniżej 20 zł nie przysługuje. Za 2027 r. bonu nie ma
// (nabór skończył się 31.08.2026). Gdy wejdzie ustawa o maksymalnej cenie ciepła – zaktualizować poradnik i ten plik.
// Pomoc w 2027 r.: dodatek mieszkaniowy (progi z dodatek-mieszkaniowy.ts) i zasiłek celowy (zasilek-celowy.ts).
import { PRZECIETNE } from './dodatek-mieszkaniowy';
import { zasilekCelowy, type Sciezka } from './zasilek-celowy';

const r2 = (n: number) => Math.round(n * 100) / 100;
export const PROG_BONU = { sam: 3272.69, osoba: 2454.52 };
/** kwoty bonu za 2026 r.: powyżej 170, 200 i 230 zł/GJ netto */
export const BONY_2026 = [1000, 2000, 3500] as const;

export function bon2026(kwota: number, osoby: number, dochodNaOsobe: number) {
  const nadwyzka = Math.max(0, r2(dochodNaOsobe - (osoby <= 1 ? PROG_BONU.sam : PROG_BONU.osoba)));
  const bon = r2(kwota - nadwyzka);
  return bon < 20 ? 0 : bon;
}

export type Ogrzewanie = 'siec' | 'kotlownia' | 'gaz' | 'opal' | 'prad';
export interface Pomoc {
  /** próg dodatku mieszkaniowego na osobę */
  prog: number;
  naOsobe: number;
  /** o ile dochód na osobę przekracza próg dodatku (0 = mieści się) */
  nadwyzka: number;
  zasilek: Sciezka;
  /** gaz po cenie maksymalnej z ustawy na 2027 r. (Dz.U. 2026 poz. 1780) */
  gazZamrozony: boolean;
}

export function pomocNaOgrzewanie(osoby: number, dochod: number, ogrzewanie: Ogrzewanie): Pomoc {
  const n = Math.max(1, Math.floor(osoby)), d = Math.max(0, dochod);
  const prog = r2(PRZECIETNE * (n === 1 ? 0.4 : 0.3)), naOsobe = r2(d / n);
  return {
    prog, naOsobe, nadwyzka: Math.max(0, r2(naOsobe - prog)),
    zasilek: zasilekCelowy(n, d).sciezka,
    gazZamrozony: ogrzewanie === 'gaz' || ogrzewanie === 'kotlownia',
  };
}
