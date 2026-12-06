// PIT-37 (31) za 2025 i 2026 r. – wyliczenie kluczowych pozycji zeznania z danych z PIT-11.
// Wzór: gov.pl/web/finanse/pit-37 (wersja 31, publ. 18.06.2025). PIT (Dz.U. 2026 poz. 592): art. 6 ust. 2 i 4,
// art. 26 ust. 1 pkt 2, art. 27 ust. 1, art. 27f ust. 1, 8 i 9, art. 45 ust. 1. Zaokrąglenia: Ordynacja podatkowa art. 63 § 1.
import { pit, podatekSkala } from './ikze';
import { r2 } from './format';

export type Sposob = 'indywidualnie' | 'malzonek' | 'samotny';

export interface DanePit37 {
  etatPrzychod: number; etatKoszty: number; etatZaliczka: number;
  zleceniePrzychod?: number; zlecenieKoszty?: number; zlecenieZaliczka?: number;
  /** Składki społeczne pracownika z PIT-11 (wszystkie źródła). */
  spoleczne: number;
  /** Składka zdrowotna z PIT-11 – potrzebna tylko do części J (zwrot ulgi na dzieci). */
  zdrowotna?: number;
  /** Odliczenia od dochodu z PIT/O część B (IKZE, internet, rehabilitacja, darowizny…). */
  odliczeniaDochodu?: number;
  /** Ulga na dzieci należna za rok (PIT/O część E). */
  ulgaNaDzieci?: number;
  /** Dochód małżonka po składkach (przy wspólnym rozliczeniu); zaliczki małżonka. */
  malzonekDochod?: number; malzonekZaliczka?: number;
  sposob?: Sposob;
  rok?: number;
}

const plus = (n?: number) => Math.max(0, n || 0);
/** Zaokrąglenie do pełnych złotych: poniżej 50 gr w dół, od 50 gr w górę (art. 63 § 1 Ordynacji). */
export const doZl = (n: number) => Math.floor(n + 0.5 + 1e-9);

export function pit37(x: DanePit37) {
  const sposob = x.sposob ?? 'indywidualnie', p = pit(x.rok ?? 2026);
  const p52 = r2(plus(x.etatPrzychod)), p53 = r2(plus(x.etatKoszty));
  const p54 = r2(plus(p52 - p53)), p55 = r2(plus(p53 - p52)), p56 = Math.round(plus(x.etatZaliczka));
  const p62 = r2(plus(x.zleceniePrzychod)), p63 = r2(plus(x.zlecenieKoszty));
  const p64 = r2(plus(p62 - p63)), p66 = Math.round(plus(x.zlecenieZaliczka));
  const p85 = r2(p52 + p62), p86 = r2(p53 + p63), p87 = r2(p54 + p64), p88 = p56 + p66;
  const p126 = r2(Math.min(plus(x.spoleczne), p87));
  const p128 = r2(Math.min(plus(x.odliczeniaDochodu), plus(p87 - p126)));
  const wspolnie = sposob !== 'indywidualnie';
  const malzonek = sposob === 'malzonek' ? plus(x.malzonekDochod) : 0;
  const p131 = r2(plus(p87 + malzonek - p126 - p128));
  const p133 = wspolnie ? doZl(p131 / 2) : doZl(p131);
  const p134 = r2(wspolnie ? 2 * podatekSkala(p133, p) : podatekSkala(p133, p));
  const ulga = plus(x.ulgaNaDzieci);
  const p137 = r2(Math.min(ulga, p134));
  const p139 = r2(p134 - p137);
  const p141 = doZl(p139);
  const zaliczki = p88 + (sposob === 'malzonek' ? Math.round(plus(x.malzonekZaliczka)) : 0);
  const p142 = Math.max(0, p141 - zaliczki), p143 = Math.max(0, zaliczki - p141);
  const p144 = r2(plus(x.spoleczne) + plus(x.zdrowotna));
  const p146 = r2(plus(ulga - p137));
  const p148 = r2(Math.min(p146, p144));
  const p149 = r2(p143 + p148);
  return {
    sposob, p52, p53, p54, p55, p56, p62, p63, p64, p66, p85, p86, p87, p88,
    p126, p128, p131, p133, p134, p137, p139, p141, p142, p143, p144, p146, p148, p149,
    /** Zwrot (+) albo dopłata (−) łącznie z dodatkowym zwrotem ulgi na dzieci. */
    wynik: r2(p149 - p142),
    /** Maksymalna kwota dla OPP (1,5% podatku należnego, w dół do 10 gr). */
    opp: Math.floor(p141 * 0.015 * 10 + 1e-9) / 10,
  };
}
