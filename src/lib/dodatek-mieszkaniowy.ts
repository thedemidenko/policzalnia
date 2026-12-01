// Dodatek mieszkaniowy – ustawa z 21.06.2001 o dodatkach mieszkaniowych (tekst jednolity Dz.U. 2023 poz. 1335; ostatnia
// zmiana 1.12.2022): art. 3 – dochód na osobę z 3 miesięcy do 40% (1 osoba) / 30% (więcej osób) przeciętnego wynagrodzenia
// (ostatnio ogłoszonego przez GUS – za 2025 r. 8903,56 zł, M.P. 2026 poz. 192); art. 5 – normatywna powierzchnia,
// przekroczenie do 30% (albo 50%, gdy pokoje i kuchnia to najwyżej 60% powierzchni); art. 6 – dodatek = wydatki na normatywną
// powierzchnię minus 15% / 12% / 10% dochodów gospodarstwa, najwyżej 70% tych wydatków; ust. 8 – przy dochodzie ponad próg
// dodatek pomniejsza się o nadwyżkę; art. 7 ust. 6 – nie przyznaje się, gdy byłby niższy niż 0,5% przeciętnego wynagrodzenia.
// Gmina może w uchwale podwyższyć progi dochodu i powierzchni oraz zmienić limit 70% o 20 pkt proc. – tu wartości ustawowe.
export const PRZECIETNE = 8903.56;
const r2 = (n: number) => Math.round(n * 100) / 100;

export function normatywna(osoby: number, niepelnosprawny = false) {
  const n = Math.max(1, Math.floor(osoby));
  const tab = [0, 35, 40, 45, 55, 65, 70];
  return (n <= 6 ? tab[n] : 70 + (n - 6) * 5) + (niepelnosprawny ? 15 : 0);
}

export interface DaneDodatku {
  osoby: number;
  /** łączny miesięczny dochód gospodarstwa (netto, w rozumieniu ustawy o świadczeniach rodzinnych) – średnia z 3 miesięcy */
  dochod: number;
  /** powierzchnia użytkowa lokalu (m²) */
  powierzchnia: number;
  /** miesięczne wydatki kwalifikowane: czynsz, opłaty eksploatacyjne, ciepło, woda, ścieki, odpady (bez prądu i gazu) */
  wydatki: number;
  /** pokoje i kuchnia to najwyżej 60% powierzchni – dopuszczalne przekroczenie 50% zamiast 30% */
  pokoje60?: boolean;
  niepelnosprawny?: boolean;
  przecietne?: number;
}

export function obliczDodatek(x: DaneDodatku) {
  const przec = x.przecietne ?? PRZECIETNE;
  const osoby = Math.max(1, Math.floor(x.osoby));
  const prog = r2(przec * (osoby === 1 ? 0.4 : 0.3));
  const naOsobe = r2(x.dochod / osoby);
  const norm = normatywna(osoby, x.niepelnosprawny);
  const maksPow = norm * (x.pokoje60 ? 1.5 : 1.3);
  if (x.powierzchnia > maksPow) return { prog, naOsobe, norm, maksPow, dodatek: 0, powod: 'powierzchnia' as const };
  const wydNorm = x.powierzchnia <= norm ? x.wydatki : r2((x.wydatki / x.powierzchnia) * norm);
  const udzial = r2(x.dochod * (osoby === 1 ? 0.15 : osoby <= 4 ? 0.12 : 0.1));
  let dodatek = Math.max(0, Math.min(wydNorm - udzial, wydNorm * 0.7));
  const nadwyzka = Math.max(0, naOsobe - prog);
  if (nadwyzka > 0) dodatek = nadwyzka <= dodatek ? dodatek - nadwyzka : 0;
  dodatek = r2(dodatek);
  const minimum = r2(przec * 0.005);
  if (dodatek > 0 && dodatek < minimum) return { prog, naOsobe, norm, maksPow, wydNorm, udzial, dodatek: 0, powod: 'minimum' as const };
  return { prog, naOsobe, norm, maksPow, wydNorm, udzial, dodatek, powod: dodatek > 0 ? null : (nadwyzka > 0 ? 'dochod' as const : 'wydatki' as const) };
}
