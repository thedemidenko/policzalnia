// Darowizna mieszkania – pełny koszt u notariusza, podatek i PIT przy późniejszej sprzedaży.
// Podatek od spadków i darowizn (t.j. Dz.U. 2026 poz. 478): art. 4a (grupa zerowa, akt notarialny bez zgłoszenia – ust. 4 pkt 2),
//   art. 7 ust. 1 (czysta wartość – po potrąceniu długów i ciężarów), art. 9 (kwota wolna od każdego darczyńcy osobno),
//   art. 14 (grupy), art. 16 (ulga mieszkaniowa: do 110 m² powierzchni przy darowiźnie w I grupie, przy udziale – stosownie do udziału).
// PCC (t.j. Dz.U. 2026 poz. 191): art. 1 ust. 1 pkt 1 lit. d, art. 6 ust. 1 pkt 3, art. 7 ust. 1 pkt 2 – 2% przejętego długu, płaci obdarowany.
// Taksa (Dz.U. 2024 poz. 1566, zm. 2026 poz. 1370): § 3; § 6 pkt 15 – połowa, gdy strony są w I grupie, a nabywcy mają prawo
//   do ulgi z art. 16; § 6 pkt 5–6 – połowa przy spółdzielczym prawie; § 4 (obciążeń się nie odlicza); § 12 wypisy; § 15c wniosek do KW.
// PIT (t.j. Dz.U. 2026 poz. 592): art. 10 ust. 1 pkt 8, art. 22 ust. 6d, art. 30e.
import { r2 } from './format';
import { taksaPelna, kosztWypisu, VAT, WNIOSEK_KW, OPLATA_WPIS } from './koszty-mieszkania';
import { obliczDarowizne, type Grupa } from './spadki-darowizny';
import { obliczSprzedaz } from './sprzedaz-mieszkania';

/** najblizsi – grupa zerowa; para – dziecko z małżonkiem po połowie; ziec – zięć, synowa, teściowie; dalsza – II grupa; obcy – III */
export type Obdarowany = 'najblizsi' | 'para' | 'ziec' | 'dalsza' | 'obcy';
const GRUPA: Record<Exclude<Obdarowany, 'para'>, Grupa> = { najblizsi: 'zero', ziec: 'I', dalsza: 'II', obcy: 'III' };
export const LIMIT_ULGI_M2 = 110;
export const PCC_DLUG = 0.02;
export const WYPISY = 3, STRON = 8;

export interface DaneDarowiznyMieszkania {
  wartosc: number;
  kto: Obdarowany;
  /** liczba współwłaścicieli, którzy darują po równo (rodzice = 2) – każdy ma osobną kwotę wolną */
  darczyncy?: number;
  powierzchnia?: number;
  /** obdarowani spełniają warunki ulgi z art. 16 (tylko I grupa, w tym zerowa) */
  ulga?: boolean;
  /** kredyt przejmowany przez obdarowanego */
  dlug?: number;
  /** spółdzielcze własnościowe prawo do lokalu */
  spoldzielcze?: boolean;
}

export interface WynikDarowiznyMieszkania {
  taksa: number;
  polowaTaksy: boolean;
  /** taksa + wypisy + wniosek do KW, z VAT */
  notariusz: number;
  sad: number;
  podatek: number;
  pcc: number;
  razem: number;
  ulga: boolean;
}

export function kosztDarowizny(x: DaneDarowiznyMieszkania): WynikDarowiznyMieszkania {
  const w = Math.max(0, x.wartosc);
  const dlug = Math.min(w, Math.max(0, x.dlug ?? 0));
  const n = Math.max(1, Math.floor(x.darczyncy ?? 1));
  const grupaI = x.kto !== 'dalsza' && x.kto !== 'obcy';
  const ulga = grupaI && !!x.ulga;
  const polowaTaksy = ulga || !!x.spoldzielcze;
  const taksa = r2(taksaPelna(w, grupaI) * (polowaTaksy ? 0.5 : 1));
  const notariusz = r2((taksa + WNIOSEK_KW + WYPISY * kosztWypisu(STRON)) * (1 + VAT));
  // część wartości ponad limit ulgi; przy udziale limit maleje razem z udziałem, więc proporcja jest ta sama
  const m2 = Math.max(0, x.powierzchnia ?? 0);
  const czesc = ulga ? (m2 > LIMIT_ULGI_M2 ? 1 - LIMIT_ULGI_M2 / m2 : 0) : 1;
  const grupa: Grupa = x.kto === 'para' ? 'I' : GRUPA[x.kto];
  const udzial = x.kto === 'para' ? 0.5 : 1; // dziecko w parze jest zwolnione
  const podatek = n * obliczDarowizne({ grupa, wartosc: ((w - dlug) * udzial * czesc) / n }).podatek;
  const pcc = Math.round(dlug * PCC_DLUG);
  return { taksa, polowaTaksy, notariusz, sad: OPLATA_WPIS, podatek, pcc, razem: r2(notariusz + OPLATA_WPIS + podatek + pcc), ulga };
}

/** PIT obdarowanego, który sprzeda mieszkanie przed upływem 5 lat (bez ulgi mieszkaniowej i nakładów). */
export const pitPrzySprzedazy = (cena: number, rokDarowizny: number, rokSprzedazy: number, podatekSD = 0) =>
  obliczSprzedaz({ cena, nabycie: 'darowizna', rokNabycia: rokDarowizny, rokSprzedazy, podatekSD });
