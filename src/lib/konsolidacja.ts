// Konsolidacja: suma obecnych rat i pozostałych kosztów wobec jednego nowego kredytu (raty równe, prowizja doliczona do kwoty).
import { r2 } from './format';
import { rataRowna } from './nadplata';

export interface Dlug { saldo: number; stopa: number; miesiace: number }
export function konsoliduj(dlugi: Dlug[], nowa: { stopa: number; miesiace: number; prowizja?: number }) {
  const saldo = r2(dlugi.reduce((a, x) => a + x.saldo, 0));
  const raty = dlugi.map((x) => r2(rataRowna(x.saldo, x.stopa / 1200, x.miesiace)));
  const rataDzis = r2(raty.reduce((a, x) => a + x, 0));
  const kosztDzis = r2(dlugi.reduce((a, x, i) => a + raty[i] * x.miesiace, 0) - saldo);
  const kwota = r2(saldo * (1 + (nowa.prowizja ?? 0) / 100));
  const rataNowa = r2(rataRowna(kwota, nowa.stopa / 1200, nowa.miesiace));
  const kosztNowy = r2(rataNowa * nowa.miesiace - saldo);
  return { saldo, raty, rataDzis, kosztDzis, kwota, rataNowa, kosztNowy, ulga: r2(rataDzis - rataNowa), roznica: r2(kosztDzis - kosztNowy) };
}
