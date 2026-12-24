// Emerytura rolnicza z KRUS (ustawa o ubezpieczeniu społecznym rolników, t.j. Dz.U. 2025 poz. 1770): art. 19 ust. 1 – wiek 60/65 lat
//   i 25 lat ubezpieczenia; art. 20 – okresy zaliczane do stażu (praca w gospodarstwie przed 1983 r. także bez składek);
//   art. 25 ust. 1 – część składkowa: 1% emerytury podstawowej za rok; art. 26 – część uzupełniająca: 95%, minus 0,5 pkt za każdy
//   pełny rok ponad 20, nie mniej niż 85%; art. 6 pkt 7–8 – emerytura podstawowa = 90% najniższej, wskaźniki do 2 miejsc;
//   art. 48 ust. 2a–2b – podwyższenie do najniższej emerytury. Poniżej 25 lat: zwiększenie w ZUS (art. 26a ustawy o FUS, 1% za rok).
// Kontrola: przykłady KRUS z marca 2026 r. – 25 lat → wskaźnik 1,18 i 2101,16 zł; 23 lata → 0,23 + 0,94.
// Projekt (druk sejmowy 3497): po 10 latach 5% podstawy za rok do 20 lat, potem po 3,6 pkt za rok.
import { MINIMALNA } from './emerytura';
import { r2 } from './format';

export const STAZ_KRUS = 25;
/** Emerytura podstawowa od 1.03.2026 r. – 90% najniższej emerytury. */
export const PODSTAWOWA = r2(MINIMALNA * 0.9);
/** Wskaźnik w setnych, zaokrąglony; mały dodatek chroni połówki (87,5 → 88). */
const setne = (n: number) => Math.round(n + 1e-9);

/** Wskaźniki wymiaru w setnych: część składkowa i uzupełniająca. */
export function wskazniki(lata: number) {
  const l = Math.max(0, lata), ponad = Math.max(0, Math.floor(l + 1e-9) - 20);
  return { skladkowa: setne(l), uzupelniajaca: setne(Math.max(85, 95 - 0.5 * ponad)) };
}
/** Emerytura rolnicza brutto z lat ze składkami (bez podwyższenia do najniższej). */
export function kwotaKrus(lata: number, podstawowa = PODSTAWOWA) {
  const w = wskazniki(lata);
  return r2(r2((podstawowa * w.skladkowa) / 100) + r2((podstawowa * w.uzupelniajaca) / 100));
}
/** Dodatek do emerytury z ZUS za lata w KRUS, gdy jest ich mniej niż 25. */
export const zwiekszenieZus = (lata: number, podstawowa = PODSTAWOWA) => r2((podstawowa * setne(Math.max(0, lata))) / 100);
/** Kwota według projektu z druku 3497 (tylko 10–25 lat składek). */
export function projekt3497(lata: number, podstawowa = PODSTAWOWA) {
  if (lata < 10 || lata >= STAZ_KRUS) return 0;
  return r2((podstawowa * (lata <= 20 ? 5 * lata : 100 + 3.6 * (lata - 20))) / 100);
}

export interface WynikKrus { prawo: boolean; staz: number; brakuje: number; krus: number; dodatek: number; razem: number; podwyzszona: boolean; rokDluzej: number }
/** skladki – lata ze składkami KRUS; bezSkladek – praca w gospodarstwie przed 1983 r. bez składek; zus – emerytura z ZUS brutto. */
export function obliczKrus(skladki: number, bezSkladek = 0, zus = 0): WynikKrus {
  const s = Math.max(0, skladki), staz = s + Math.max(0, bezSkladek), z = Math.max(0, zus);
  if (staz < STAZ_KRUS) {
    const dodatek = z > 0 ? zwiekszenieZus(s) : 0;
    return { prawo: false, staz, brakuje: r2(STAZ_KRUS - staz), krus: 0, dodatek, razem: r2(z + dodatek), podwyzszona: false, rokDluzej: 0 };
  }
  const wlasna = kwotaKrus(s), podwyzszona = wlasna < MINIMALNA && r2(wlasna + z) <= MINIMALNA;
  const krus = podwyzszona ? MINIMALNA : wlasna;
  return { prawo: true, staz, brakuje: 0, krus, dodatek: 0, razem: r2(krus + z), podwyzszona, rokDluzej: r2(Math.max(krus, kwotaKrus(s + 1)) - krus) };
}
