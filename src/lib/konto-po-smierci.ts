// Pieniądze z konta zmarłego (Prawo bankowe, t.j. Dz.U. 2026 poz. 38):
// art. 55 ust. 1 pkt 1 – zwrot kosztów pogrzebu za rachunkami, poza spadkiem; art. 56 – dyspozycja wkładem na wypadek śmierci,
//   razem do 20 × przeciętne wynagrodzenie w sektorze przedsiębiorstw bez wypłat nagród z zysku za ostatni miesiąc przed śmiercią;
// art. 57 – oba przepisy nie dotyczą rachunku wspólnego. Ustawa nie ustala kolejności, gdy brakuje pieniędzy – najpierw liczymy pogrzeb.
// SD-Z2 przy dyspozycji: 6 miesięcy od dnia śmierci (art. 4a ust. 1 pkt 1 i art. 6 ust. 1 pkt 3 ustawy o podatku od spadków, t.j. Dz.U. 2026 poz. 478).
import { dodajMiesiace } from './daty';

/** komunikaty Prezesa GUS na potrzeby art. 56 ust. 2 Prawa bankowego */
export const PLACA_BEZ_NAGROD: Record<string, number> = {
  '2025-12': 9582.91, '2026-01': 9002.27, '2026-02': 9135.68, '2026-03': 9652.07, '2026-04': 9530.45, '2026-05': 9172.11, '2026-06': 9399.89,
  '2026-07': 9505.91, '2026-08': 9250.25, '2026-09': 9266.33, '2026-10': 9405.04, '2026-11': 9597.17,
};
export const BEZ_ZGLOSZENIA = 36120;

export function limitDyspozycji(smierc: string): { limit: number; miesiac: string; pewny: boolean } | null {
  const klucze = Object.keys(PLACA_BEZ_NAGROD).sort();
  const szukany = dodajMiesiace(smierc.slice(0, 7) + '-01', -1).slice(0, 7);
  if (szukany < klucze[0]) return null;
  const pewny = szukany in PLACA_BEZ_NAGROD;
  const miesiac = pewny ? szukany : klucze[klucze.length - 1];
  return { limit: Math.round(PLACA_BEZ_NAGROD[miesiac] * 2000) / 100, miesiac, pewny };
}

export function podzialKonta(x: { saldo: number; pogrzeb: number; dyspozycja: number; limit: number }) {
  const pogrzeb = Math.min(x.saldo, x.pogrzeb);
  const dyspozycja = Math.min(x.saldo - pogrzeb, x.dyspozycja, x.limit);
  return { pogrzeb, dyspozycja, spadek: x.saldo - pogrzeb - dyspozycja, obcieta: x.dyspozycja > x.limit };
}

export const terminSDZ2 = (smierc: string) => dodajMiesiace(smierc, 6);
