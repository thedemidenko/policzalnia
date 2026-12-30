// Mobbing (art. 94³ KP w brzmieniu z Dz.U. 2026 poz. 1046, od 5.11.2026): uporczywe = powtarzalne, nawracające lub stałe (§ 3),
// rzeczowa krytyka we właściwej formie to nie mobbing (§ 9), zadośćuczynienie co najmniej 6 × płaca minimalna (§ 11).
// Nowe zasady obejmują też nękanie zaczęte wcześniej, jeśli trwało po 5.11.2026 (art. 3 ustawy zmieniającej). Liczy się więc ostatnie zdarzenie.
// Ustawa nie mówi, z którego roku brać płacę minimalną – pokazujemy kwotę z roku ostatniego zdarzenia.
import { PLACA_MINIMALNA } from './najem-okazjonalny';

export const NOWE_OD = '2026-11-05';
export type Czeste = 'raz' | 'kilka' | 'stale';
export type Co = 'nekanie' | 'utrudnianie' | 'krytyka';
export type Umowa = 'praca' | 'inna';
export type Ocena = 'poza-kodeksem' | 'incydent' | 'krytyka' | 'mozliwe' | 'prawdopodobne';

export const minimumMobbing = (rok: number) => 6 * (PLACA_MINIMALNA[rok] ?? PLACA_MINIMALNA[2027]);

export function ocenMobbing(x: { umowa: Umowa; co: Co; czesto: Czeste; ostatnio: string }): { ocena: Ocena; nowe: boolean; minimum: number | null } {
  const nowe = x.ostatnio >= NOWE_OD;
  const ocena: Ocena = x.umowa === 'inna' ? 'poza-kodeksem' : x.co === 'krytyka' ? 'krytyka' : x.czesto === 'raz' ? 'incydent' : x.czesto === 'kilka' ? 'mozliwe' : 'prawdopodobne';
  const szansa = ocena === 'mozliwe' || ocena === 'prawdopodobne';
  return { ocena, nowe, minimum: szansa && nowe ? minimumMobbing(+x.ostatnio.slice(0, 4)) : null };
}
