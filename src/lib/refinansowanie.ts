// Refinansowanie kredytu: ten sam dług i pozostały okres, nowe oprocentowanie, koszty płatne z góry. Bez zmiany stóp w czasie.
import { r2 } from './format';
import { rataRowna } from './hipoteczny';

export interface DaneRef { saldo: number; miesiace: number; stara: number; nowa: number; koszty: number; /** opłata za wcześniejszą spłatę, % salda */ rekompensata?: number; noweMiesiace?: number }
export interface WynikRef { rataStara: number; rataNowa: number; kosztyRazem: number; zwrotPo: number | null; zysk: (m: number) => number; zyskCaly: number }

export function refinansuj(x: DaneRef): WynikRef {
  const tor = (stopa: number, n: number) => {
    const r = stopa / 1200, rata = r2(rataRowna(x.saldo, r, n)), s: number[] = []; let saldo = x.saldo, suma = 0;
    for (let i = 0; i < n; i++) { const o = r2(saldo * r); suma += o; saldo = i === n - 1 ? 0 : r2(saldo + o - rata); s.push(suma); }
    return { rata, po: (m: number) => (m <= 0 ? 0 : s[Math.min(m, n) - 1]) };
  };
  const nn = x.noweMiesiace ?? x.miesiace, a = tor(x.stara, x.miesiace), b = tor(x.nowa, nn), kosztyRazem = r2(x.koszty + (x.saldo * (x.rekompensata ?? 0)) / 100);
  const zysk = (m: number) => r2(a.po(m) - b.po(m) - kosztyRazem), N = Math.max(nn, x.miesiace);
  let zwrotPo: number | null = null;
  for (let m = 1; m <= N; m++) if (zysk(m) >= 0) { zwrotPo = m; break; }
  return { rataStara: a.rata, rataNowa: b.rata, kosztyRazem, zwrotPo, zysk, zyskCaly: zysk(N) };
}
