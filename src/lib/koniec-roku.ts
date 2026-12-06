// Ile podatku za 2026 r. można jeszcze obniżyć do 31 grudnia: IKZE, darowizny, internet.
// Ustawa o PIT (t.j. Dz.U. 2026 poz. 592): art. 26 ust. 1 pkt 2b (IKZE), pkt 6a (internet do 760 zł), pkt 9 i ust. 5
// (darowizny łącznie do 6% dochodu), art. 30c ust. 2 (liniowy: IKZE, darowizna tylko na kształcenie zawodowe – pkt 9 lit. d).
// Ustawa o ryczałcie: art. 11 – odliczenia od przychodu (IKZE, darowizny w limicie 6%, internet).
// Limity IKZE: src/data/ike-ikze.json (1,2× / 1,8× prognozowanego przeciętnego wynagrodzenia).
import limity from '../data/ike-ikze.json';

const r2 = (x: number) => Math.round(x * 100) / 100;

export type Forma = 'skala12' | 'skala32' | 'liniowy' | 'ryczalt';

export interface DaneKoncaRoku {
  forma: Forma;
  /** stawka ryczałtu w % (gdy forma = ryczalt) */
  stawkaRyczaltu?: number;
  dzialalnosc: boolean;
  /** dochód (przy ryczałcie: przychód) za rok – do limitu 6% darowizn */
  dochod: number;
  /** wpłacone już w tym roku na IKZE */
  ikzeWplacone: number;
  /** ile jeszcze chcesz wpłacić na IKZE */
  ikzeDoplata: number;
  darowizna: number;
  /** czy darowizna jest na kształcenie zawodowe (jedyna odliczalna na liniowym) */
  darowiznaSzkola?: boolean;
  internet: number;
  rok?: number;
}

export function koniecRoku(d: DaneKoncaRoku) {
  const rok = String(d.rok ?? 2026);
  const lim = (limity.lata as Record<string, { ikze: number; ikzeJdg: number }>)[rok];
  const limitIkze = d.dzialalnosc ? lim.ikzeJdg : lim.ikze;
  const ikzeWolne = r2(Math.max(0, limitIkze - Math.max(0, d.ikzeWplacone)));
  const ikze = r2(Math.min(ikzeWolne, Math.max(0, d.ikzeDoplata)));
  const stawka = d.forma === 'skala12' ? 0.12 : d.forma === 'skala32' ? 0.32 : d.forma === 'liniowy' ? 0.19 : (d.stawkaRyczaltu ?? 8.5) / 100;
  const limitDarowizn = r2(Math.max(0, d.dochod) * 0.06);
  const darowiznaOk = d.forma !== 'liniowy' || !!d.darowiznaSzkola;
  const darowizna = darowiznaOk ? r2(Math.min(limitDarowizn, Math.max(0, d.darowizna))) : 0;
  const internet = d.forma === 'liniowy' ? 0 : r2(Math.min(760, Math.max(0, d.internet)));
  const pozycje = [
    { nazwa: 'IKZE', odliczenie: ikze, oszczednosc: r2(ikze * stawka) },
    { nazwa: 'Darowizna', odliczenie: darowizna, oszczednosc: r2(darowizna * stawka) },
    { nazwa: 'Internet', odliczenie: internet, oszczednosc: r2(internet * stawka) },
  ];
  const razem = r2(pozycje.reduce((s, p) => s + p.oszczednosc, 0));
  return { limitIkze, ikzeWolne, limitDarowizn, darowiznaOk, stawka, pozycje, razem };
}
