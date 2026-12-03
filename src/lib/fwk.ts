// Fundusz Wsparcia Kredytobiorców – ustawa z 9.10.2015 (Dz.U. 2024 poz. 1385): art. 3 (warunki), 5 (40 rat do 3000 zł), 19 (200 rat, umorzenie po 134).
// Progi: 2,5 × kryterium z pomocy społecznej (1010 zł / 823 zł na osobę).
import { r2 } from './format';

export const KRYTERIUM = { sam: 1010, osoba: 823 };
export const progFwk = (osob: number) => r2(osob <= 1 ? 2.5 * KRYTERIUM.sam : 2.5 * KRYTERIUM.osoba * osob);
export interface DaneFwk { dochod: number; osob: number; rata: number; bezrobotny?: boolean; miesiace?: number }
export function fwk(d: DaneFwk) {
  const rdd = d.dochod > 0 ? (d.rata / d.dochod) * 100 : d.rata > 0 ? Infinity : 0, prog = progFwk(d.osob), zostaje = r2(d.dochod - d.rata);
  const powody = [d.bezrobotny ? 'bezrobocie' : '', rdd > 40 ? 'rata' : '', zostaje <= prog ? 'dochod' : ''].filter(Boolean);
  const wsparcieMies = r2(Math.min(3000, d.rata)), m = Math.min(40, Math.max(0, d.miesiace ?? 40)), razem = r2(wsparcieMies * m);
  const rataZwrotu = r2(razem / 200);
  return { rdd, prog, zostaje, powody, ok: powody.length > 0, wsparcieMies, razem, rataZwrotu, doZwrotu: r2((razem / 200) * 134), umorzenie: r2((razem / 200) * 66) };
}
