// Zasiłek pogrzebowy z ZUS – ustawa o emeryturach i rentach z FUS (Dz.U. 2026 poz. 1533): art. 77–81.
// 7000 zł po zgonach od 1.01.2026 (ustawa z 9.05.2025, Dz.U. 2025 poz. 718, art. 13–14), wcześniej 4000 zł;
// waloryzacja od 1 marca tylko przy średniorocznej inflacji powyżej 5% (art. 80 ust. 2); rodzina dostaje pełną kwotę,
// inna osoba lub podmiot – udokumentowane koszty, najwyżej tę kwotę (art. 79); przy kilku płacących – podział
// proporcjonalnie do poniesionych kosztów (art. 78 ust. 3); wniosek w 12 miesięcy od śmierci (art. 81).
export const KWOTA_ZASILKU = 7000;
export const kwotaZasilku = (dataSmierci: string) => (dataSmierci >= '2026-01-01' ? KWOTA_ZASILKU : 4000);

export interface DanePogrzebu {
  dataSmierci: string;
  /** czy osoba składająca wniosek jest członkiem rodziny zmarłego (art. 77 ust. 2) */
  rodzina: boolean;
  /** koszty pogrzebu poniesione przez wnioskodawcę */
  koszty: number;
  /** koszty poniesione przez inne osoby (podział proporcjonalny) */
  kosztyInnych?: number;
}

export function zasilekPogrzebowy(x: DanePogrzebu) {
  const kwota = kwotaZasilku(x.dataSmierci);
  const k = Math.max(0, x.koszty), inni = Math.max(0, x.kosztyInnych ?? 0);
  const udzial = k + inni > 0 ? k / (k + inni) : 0;
  let zasilek = Math.round(kwota * udzial * 100) / 100;
  if (!x.rodzina) zasilek = Math.min(zasilek, k);
  return { kwota, udzial, zasilek, nadwyzka: Math.max(0, Math.round((k - zasilek) * 100) / 100) };
}
