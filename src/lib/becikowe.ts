// Becikowe – jednorazowa zapomoga z tytułu urodzenia dziecka, ustawa o świadczeniach rodzinnych (Dz.U. 2026 poz. 1240):
// art. 15b – 1000 zł, dochód rodziny na osobę do 1922 zł (rozporządzenie RM z 13.08.2024, Dz.U. 2024 poz. 1238), opieka
// medyczna od 10. tygodnia ciąży, wniosek w 12 miesięcy od narodzin. Art. 9 – dodatek do zasiłku rodzinnego z tytułu
// urodzenia dziecka 1000 zł (dla rodzin z prawem do zasiłku rodzinnego: 674 zł na osobę, 764 zł z dzieckiem z orzeczeniem).
// Dochód – przeciętny miesięczny netto z roku poprzedzającego okres zasiłkowy (1 listopada – 31 października), art. 3 pkt 2a.
export const PROG_BECIKOWE = 1922;
export const PROG_ZASILEK = 674;
export const PROG_ZASILEK_NIEPELNOSPRAWNE = 764;

/** Rok, z którego dochód liczy się przy urodzeniu dziecka w danym miesiącu (okres zasiłkowy od listopada). */
export const rokDochodu = (rokUrodzenia: number, miesiac: number) => (miesiac >= 11 ? rokUrodzenia - 1 : rokUrodzenia - 2);

export function becikowe(x: { osoby: number; dochod: number; opieka10: boolean; niepelnosprawne?: boolean }) {
  const naOsobe = Math.round((x.dochod / Math.max(1, x.osoby)) * 100) / 100;
  const zapomoga = x.opieka10 && naOsobe <= PROG_BECIKOWE ? 1000 : 0;
  const prog = x.niepelnosprawne ? PROG_ZASILEK_NIEPELNOSPRAWNE : PROG_ZASILEK;
  const dodatek = x.opieka10 && naOsobe <= prog ? 1000 : 0;
  return { naOsobe, zapomoga, dodatek, razem: zapomoga + dodatek };
}

/** Miesięczny dochód z etatu według ustawy (art. 3 pkt 1 lit. a): przychód minus koszty 250 zł, składki 13,71%, zdrowotna 9%
 *  i należny podatek roczny (skala, kwota zmniejszająca 3600 zł). Pełny rok pracy, bez ulg. Parametry te same w 2025 i 2026 r. */
export function dochodZEtatu(brutto: number): number {
  const rok = brutto * 12, skladki = rok * 0.1371, zdrowotna = (rok - skladki) * 0.09, koszty = 3000;
  const podstawa = Math.round(rok - skladki - koszty);
  const podatek = Math.max(0, Math.round(podstawa <= 120000 ? podstawa * 0.12 - 3600 : 10800 + (podstawa - 120000) * 0.32));
  return Math.round(((rok - skladki - zdrowotna - podatek - koszty) / 12) * 100) / 100;
}
/** Najwyższa pensja brutto (w pełnych złotych) każdego z pracujących rodziców, przy której rodzina mieści się w progu. */
export function maksBrutto(osoby: number, pracujacy: number): number {
  let b = 0;
  while ((dochodZEtatu(b + 1) * pracujacy) / osoby <= PROG_BECIKOWE) b++;
  return b;
}
