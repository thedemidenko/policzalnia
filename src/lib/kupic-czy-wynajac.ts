// Kupić czy wynajmować: dwa gospodarstwa wydają co miesiąc tyle samo. Najemca inwestuje pieniądze na start i różnicę między kosztem
// własności a czynszem; gdy najem jest droższy, różnicę inwestuje kupujący. Czynsz administracyjny i media płacą oba – pomijamy.
import { r2 } from './format';
import { rataRowna } from './hipoteczny';

export interface DaneKN {
  cena: number; wklad: number; stopa: number; lataKredytu: number; kosztyZakupu: number; czynsz: number;
  /** remonty, fundusz remontowy i ubezpieczenie – % wartości rocznie */ utrzymanie: number;
  wzrostCen: number; wzrostCzynszu: number; /** zysk z inwestycji po podatku, % rocznie */ zysk: number; lata: number;
  /** koszt sprzedaży mieszkania na koniec, % ceny */ kosztSprzedazy?: number;
}
export interface WynikKN { rata: number; kosztKupna1: number; majatekKupujacy: number; majatekNajemca: number; roznica: number; wartosc: number; saldo: number; przelom: number | null }

export function kupicCzyWynajac(x: DaneKN): WynikKN {
  const kredyt = Math.max(0, x.cena - x.wklad), r = x.stopa / 1200, n = Math.round(x.lataKredytu * 12), rata = rataRowna(kredyt, r, n);
  const g = Math.pow(1 + x.zysk / 100, 1 / 12) - 1, w = Math.pow(1 + x.wzrostCen / 100, 1 / 12), c = Math.pow(1 + x.wzrostCzynszu / 100, 1 / 12);
  let saldo = kredyt, wartosc = x.cena, pN = x.wklad + x.kosztyZakupu, pK = 0, czynsz = x.czynsz, przelom: number | null = null, kosztKupna1 = 0;
  const N = Math.round(x.lata * 12);
  const majK = () => wartosc * (1 - (x.kosztSprzedazy ?? 0) / 100) - saldo + pK;
  for (let m = 1; m <= N; m++) {
    const ods = saldo * r, splata = saldo > 0.005 ? Math.min(saldo + ods, rata) : 0;
    const koszt = splata + (wartosc * x.utrzymanie) / 1200;
    if (m === 1) kosztKupna1 = koszt;
    saldo = Math.max(0, saldo + ods - splata);
    pN = pN * (1 + g) + Math.max(0, koszt - czynsz);
    pK = pK * (1 + g) + Math.max(0, czynsz - koszt);
    wartosc *= w;
    if (m % 12 === 0) { czynsz *= Math.pow(c, 12); if (przelom === null && majK() >= pN) przelom = m / 12; else if (majK() < pN) przelom = null; }
  }
  const k = majK();
  return { rata: r2(rata), kosztKupna1: r2(kosztKupna1), majatekKupujacy: r2(k), majatekNajemca: r2(pN), roznica: r2(k - pN), wartosc: r2(wartosc), saldo: r2(saldo), przelom };
}
