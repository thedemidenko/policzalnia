// Zasiłek celowy z pomocy społecznej – ustawa z 12.03.2004 (t.j. Dz.U. 2026 poz. 639): art. 8 ust. 1 – kryterium dochodowe
// (kwoty: rozporządzenie RM z 12.07.2024, Dz.U. 2024 poz. 1044, od 1.01.2025; kolejna weryfikacja od 1.01.2028),
// art. 38 – zasiłek okresowy (50–100% różnicy, min. 20 zł, dla jednej osoby najwyżej 823 zł), art. 39–40 – celowy,
// art. 41 – specjalny do wysokości kryterium osoby lub rodziny. Żywność i posiłek: 200% kryterium (M.P. 2023 poz. 881).
import { KRYTERIUM } from './fwk';

export const prog = (osoby: number) => (osoby <= 1 ? KRYTERIUM.sam : KRYTERIUM.osoba * Math.floor(osoby));
const r2 = (n: number) => Math.round(n * 100) / 100;

export type Sciezka = 'celowy' | 'zywnosc' | 'specjalny';
export interface WynikZC {
  prog: number; progZywnosc: number;
  sciezka: Sciezka;
  /** ile dochodu brakuje do progu (dodatnie) albo o ile go przekracza (ujemne) */
  zapas: number;
  /** ustawowy sufit specjalnego zasiłku celowego */
  specjalnyMax: number;
  /** zasiłek okresowy: widełki na miesiąc, null przy dochodzie równym progowi lub wyższym */
  okresowy: [number, number] | null;
}

export function zasilekCelowy(osoby: number, dochod: number): WynikZC {
  const p = prog(osoby), d = Math.max(0, dochod), roznica = p - d;
  return {
    prog: p, progZywnosc: 2 * p, specjalnyMax: p, zapas: r2(roznica),
    sciezka: d <= p ? 'celowy' : d <= 2 * p ? 'zywnosc' : 'specjalny',
    okresowy: d < p ? [r2(Math.max(20, roznica / 2)), r2(Math.max(20, osoby <= 1 ? Math.min(roznica, KRYTERIUM.osoba) : roznica))] : null,
  };
}
