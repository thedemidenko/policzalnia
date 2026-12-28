// Mandat karny. Terminy: art. 98 § 3 i 5 KPW (Dz.U. 2026 poz. 1336); przedawnienie wykonania: art. 45 § 3 KW (Dz.U. 2026 poz. 1372).
// Prędkość: rozporządzenie Prezesa RM z 24.11.2003, tabela B lp. 72–81 (Dz.U. 2021 poz. 2484); punkty: Dz.U. 2026 poz. 724, E 01–E 10.
// Koszty: upomnienie 16 zł (Dz.U. 2021 poz. 67), opłata manipulacyjna 100 zł i egzekucyjna 10% (art. 64 u.p.e.a., Dz.U. 2026 poz. 1311).
import { r2 } from './format';
import { dodajMiesiace } from './daty';
import { dodajDni } from './kalendarz';

/** [od km/h ponad limit, kwota, kwota w recydywie, punkty] */
export const PREDKOSC: [number, number, number, number][] = [
  [71, 2500, 5000, 15], [61, 2000, 4000, 14], [51, 1500, 3000, 13], [41, 1000, 2000, 11], [31, 800, 1600, 9],
  [26, 400, 400, 7], [21, 300, 300, 5], [16, 200, 200, 3], [11, 100, 100, 2], [1, 50, 50, 1],
];

export type Droga = 'zabudowany' | 'jednojezdniowa' | 'inna';

export function mandatPredkosc(ponad: number, recydywa: boolean, droga: Droga) {
  const p = PREDKOSC.find(([od]) => Math.ceil(ponad) >= od);
  if (!p) return null;
  // utrata prawa jazdy na 3 miesiące: ponad 50 km/h w zabudowanym lub na jednojezdniowej dwukierunkowej poza nim (od 3.03.2026)
  return { kwota: recydywa ? p[2] : p[1], punkty: p[3], zatrzymanie: ponad > 50 && droga !== 'inna', podwojenie: p[2] !== p[1] };
}

export function kosztyEgzekucji(kwota: number) {
  const upomnienie = 16, manipulacyjna = 100, egzekucyjna = r2((kwota + upomnienie) * 0.1);
  return { upomnienie, manipulacyjna, egzekucyjna, razem: r2(kwota + upomnienie + manipulacyjna + egzekucyjna) };
}

export function mandatTerminy(rodzaj: 'kredytowany' | 'zaoczny', odbior: string, kwota: number) {
  return {
    zaplata: dodajDni(odbior, rodzaj === 'kredytowany' ? 7 : 14),
    /** ostatni dzień trzech lat od uprawomocnienia; mandat zaoczny bez wpłaty nie staje się prawomocny */
    przedawnienie: rodzaj === 'kredytowany' ? dodajMiesiace(odbior, 36) : null,
    koszty: rodzaj === 'kredytowany' ? kosztyEgzekucji(kwota) : null,
  };
}
