// Zawieszenie jednoosobowej działalności (CEIDG) – ile składek odpada.
// Prawo przedsiębiorców (Dz.U. 2026 poz. 1484): art. 23 ust. 1 i 3 (co najmniej 30 dni, wyjątek: cały luty), art. 24 ust. 7 (skutki do dnia
// poprzedzającego wznowienie). Ustawa o sus (Dz.U. 2026 poz. 1474): art. 36a (brak obowiązku ubezpieczeń), art. 18 ust. 9 (podstawa
// proporcjonalnie do dni). Ustawa zdrowotna (Dz.U. 2025 poz. 1461): art. 79 ust. 2 (składka miesięczna i niepodzielna) – odpada tylko za
// miesiące zawieszone w całości. Ustawa o VAT (Dz.U. 2026 poz. 1263): art. 96 ust. 9a pkt 1 (wykreślenie przy co najmniej 6 kolejnych miesiącach).
import { parametry, skladki } from './maly-zus';
import { zdrowotnaParametry } from './skladki-zus';
import { dniMiedzy, dniWMiesiacu, dodajMiesiace, poprawna } from './daty';
import { r2 } from './format';

export type EtapZaw = 'pelny' | 'pref' | 'start' | 'etat';
export interface DaneZaw { od: string; wznowienie: string; etap: EtapZaw; chorobowe?: boolean }
export interface MiesiacZaw { miesiac: string; dniZaw: number; dniMies: number; spoleczne: number; zdrowotna: number }
export interface WynikZaw { miesiace: MiesiacZaw[]; dni: number; spoleczne: number; zdrowotna: number; razem: number; zaKrotko: boolean; vat: boolean; pelne: number }

const OSTATNI_ROK = 2027;

/** składki społeczne z FP od najniższej podstawy za miesiąc, w którym firma działała `dni` z `wszystkie` dni */
function spoleczneZa(rok: number, etap: EtapZaw, dni: number, wszystkie: number, chorobowe: boolean): number {
  if (etap === 'start' || etap === 'etat' || !dni) return 0;
  const p = parametry(Math.min(rok, OSTATNI_ROK))!, ulamek = dni / wszystkie;
  // FP płaci się, gdy podstawa w przeliczeniu na pełny miesiąc sięga płacy minimalnej
  return skladki(r2((etap === 'pref' ? p.min : p.max) * ulamek), { chorobowe, bezFP: etap === 'pref' }, 0).razem;
}

export function obliczZawieszenie(x: DaneZaw): WynikZaw | null {
  if (!poprawna(x.od) || !poprawna(x.wznowienie) || x.wznowienie <= x.od) return null;
  const chor = x.chorobowe !== false, miesiace: MiesiacZaw[] = [];
  for (let m = x.od.slice(0, 7); `${m}-01` < x.wznowienie && miesiace.length < 60; m = dodajMiesiace(`${m}-01`, 1).slice(0, 7)) {
    const rok = +m.slice(0, 4), nr = +m.slice(5), wszystkie = dniWMiesiacu(rok, nr);
    const start = x.od > `${m}-01` ? x.od : `${m}-01`, nast = dodajMiesiace(`${m}-01`, 1), koniec = x.wznowienie < nast ? x.wznowienie : nast;
    const dniZaw = dniMiedzy(start, koniec);
    // rok składkowy na skali i podatku liniowym trwa od lutego, więc styczeń liczy się według poprzedniego roku
    const zdr = dniZaw === wszystkie ? r2(zdrowotnaParametry(Math.min(nr === 1 ? rok - 1 : rok, OSTATNI_ROK)).minPodstawa * 0.09) : 0;
    const spol = r2(spoleczneZa(rok, x.etap, wszystkie, wszystkie, chor) - spoleczneZa(rok, x.etap, wszystkie - dniZaw, wszystkie, chor));
    miesiace.push({ miesiac: m, dniZaw, dniMies: wszystkie, spoleczne: spol, zdrowotna: zdr });
  }
  const dni = dniMiedzy(x.od, x.wznowienie), pelne = miesiace.filter((m) => m.dniZaw === m.dniMies).length;
  const calyLuty = miesiace.length === 1 && pelne === 1 && x.od.slice(5, 7) === '02';
  const spoleczne = r2(miesiace.reduce((a, m) => a + m.spoleczne, 0)), zdrowotna = r2(miesiace.reduce((a, m) => a + m.zdrowotna, 0));
  return { miesiace, dni, spoleczne, zdrowotna, razem: r2(spoleczne + zdrowotna), zaKrotko: dni < 30 && !calyLuty, vat: x.wznowienie >= dodajMiesiace(x.od, 6), pelne };
}
