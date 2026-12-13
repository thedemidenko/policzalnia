// Alimenty na dziecko – szacunek i zaległości.
// Kodeks rodzinny i opiekuńczy (t.j. Dz.U. 2026 poz. 236): art. 129 § 2 (krewni w tym samym stopniu – w częściach
//   odpowiadających możliwościom), art. 133 § 1 (rodzice wobec dziecka, które nie może utrzymać się samodzielnie),
//   art. 135 § 1 (potrzeby uprawnionego i możliwości zobowiązanego), § 2 (osobiste starania), § 3 (800 plus, świadczenia
//   rodzinne, fundusz alimentacyjny nie wpływają na zakres alimentów), art. 137 § 1 (przedawnienie – 3 lata).
// Brak ustawowego wzoru ani tabeli – szacunek: koszty dziecka dzielone proporcjonalnie do dochodów rodziców.
// Zaległości: odsetki ustawowe za opóźnienie (art. 481 KC) od dnia po terminie każdej raty; termin w dzień wolny
//   przesuwany na najbliższy dzień roboczy (art. 115 KC).
import { r2 } from './format';
import { obliczOdsetki } from './odsetki';

export const KATEGORIE = [
  { id: 'jedzenie', nazwa: 'Jedzenie i higiena', domyslnie: 900 },
  { id: 'ubrania', nazwa: 'Ubrania i buty', domyslnie: 200 },
  { id: 'mieszkanie', nazwa: 'Część kosztów mieszkania i mediów', domyslnie: 450 },
  { id: 'nauka', nazwa: 'Szkoła, przedszkole, korepetycje', domyslnie: 200 },
  { id: 'zajecia', nazwa: 'Zajęcia dodatkowe, sport, hobby', domyslnie: 200 },
  { id: 'zdrowie', nazwa: 'Leki, lekarz, dentysta', domyslnie: 100 },
  { id: 'wypoczynek', nazwa: 'Wakacje, rozrywka, prezenty', domyslnie: 200 },
  { id: 'inne', nazwa: 'Telefon, kieszonkowe, inne', domyslnie: 100 },
] as const;

export type Opieka = 'kontakty' | 'naprzemienna';

export interface DaneAlimentow {
  /** miesięczne koszty utrzymania dziecka (suma kategorii) */
  koszty: number;
  /** dochód netto rodzica, z którym mieszka dziecko */
  dochodOpiekuna: number;
  /** dochód netto (lub możliwości zarobkowe) drugiego rodzica */
  dochodDrugiego: number;
  /** jaką część udziału rodzica opiekującego się dzieckiem pokrywają jego osobiste starania (0–1) */
  starania?: number;
  opieka?: Opieka;
}

export interface WynikAlimentow {
  udzialDrugiego: number;
  udzialOpiekuna: number;
  /** szacowane alimenty miesięcznie */
  alimenty: number;
  /** wariant bez osobistych starań – czysty podział kosztów */
  podzialKosztow: number;
  /** ile pokrywa rodzic, z którym mieszka dziecko */
  opiekun: number;
  procentDochodu: number;
  zostajeDrugiemu: number;
  rocznie: number;
}

export function szacujAlimenty(x: DaneAlimentow): WynikAlimentow {
  const N = Math.max(0, x.koszty), A = Math.max(0, x.dochodOpiekuna), B = Math.max(0, x.dochodDrugiego);
  const suma = A + B;
  const udzialDrugiego = suma > 0 ? B / suma : 0.5;
  const udzialOpiekuna = 1 - udzialDrugiego;
  const s = Math.min(1, Math.max(0, x.starania ?? 0));
  const podzialKosztow = r2(N * udzialDrugiego);
  let alimenty: number;
  if (x.opieka === 'naprzemienna') {
    // przy opiece po połowie każdy pokrywa ok. połowę kosztów na bieżąco – dopłata wyrównuje różnicę udziałów
    alimenty = r2(Math.max(0, N * (udzialDrugiego - 0.5)));
  } else {
    alimenty = r2(podzialKosztow + s * N * udzialOpiekuna);
  }
  alimenty = Math.min(alimenty, r2(N));
  return {
    udzialDrugiego: r2(udzialDrugiego * 100), udzialOpiekuna: r2(udzialOpiekuna * 100), alimenty, podzialKosztow,
    opiekun: r2(N - alimenty), procentDochodu: B > 0 ? r2((alimenty / B) * 100) : 0, zostajeDrugiemu: r2(B - alimenty), rocznie: r2(alimenty * 12),
  };
}

export interface Rata { termin: string; kwota: number; odsetki: number; status: 'wymagalna' | 'moze-przedawniona' | 'przedawniona' }

export interface WynikZaleglosci {
  raty: Rata[];
  liczbaRat: number;
  kapital: number;
  odsetki: number;
  razem: number;
  /** raty starsze niż 3 lata – wyłączone z sumy */
  przedawnione: number;
  /** raty, które mogą być przedawnione (spór o koniec roku) – wliczone do sumy */
  watpliwe: number;
}

const pad = (n: number) => String(n).padStart(2, '0');
const ostatniDzien = (r: number, m: number) => new Date(Date.UTC(r, m, 0)).getUTCDate();

/**
 * @param kwota miesięczna rata alimentów
 * @param od pierwszy niezapłacony miesiąc (YYYY-MM)
 * @param doDnia dzień obliczenia (YYYY-MM-DD)
 * @param dzienPlatnosci dzień miesiąca, do którego trzeba płacić (zwykle 10)
 */
export function zalegleAlimenty(kwota: number, od: string, doDnia: string, dzienPlatnosci = 10, bezOdsetek = false): WynikZaleglosci {
  const raty: Rata[] = [];
  const k = Math.max(0, kwota);
  let r = +od.slice(0, 4), m = +od.slice(5, 7);
  if (!(k > 0) || !r || !m || !/^\d{4}-\d{2}-\d{2}$/.test(doDnia)) return { raty, liczbaRat: 0, kapital: 0, odsetki: 0, razem: 0, przedawnione: 0, watpliwe: 0 };
  for (let i = 0; i < 600; i++) {
    const termin = `${r}-${pad(m)}-${pad(Math.min(dzienPlatnosci, ostatniDzien(r, m)))}`;
    if (termin > doDnia) break;
    const trzyLata = `${r + 3}-${pad(m)}-${termin.slice(8)}`;
    const koniecRoku = `${r + 3}-12-31`;
    const status: Rata['status'] = koniecRoku < doDnia ? 'przedawniona' : trzyLata < doDnia ? 'moze-przedawniona' : 'wymagalna';
    const ods = bezOdsetek || termin >= doDnia ? 0 : obliczOdsetki(k, termin, doDnia, 'opoznienie', { przesunTermin: true }).odsetki;
    raty.push({ termin, kwota: k, odsetki: r2(ods), status });
    m++; if (m > 12) { m = 1; r++; }
  }
  const liczone = raty.filter((x) => x.status !== 'przedawniona');
  const kapital = r2(liczone.reduce((s, x) => s + x.kwota, 0));
  const odsetki = r2(liczone.reduce((s, x) => s + x.odsetki, 0));
  return {
    raty, liczbaRat: liczone.length, kapital, odsetki, razem: r2(kapital + odsetki),
    przedawnione: raty.filter((x) => x.status === 'przedawniona').length, watpliwe: raty.filter((x) => x.status === 'moze-przedawniona').length,
  };
}
