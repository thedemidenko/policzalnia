// Podatek od nieruchomości osób fizycznych – ustawa o podatkach i opłatach lokalnych (Dz.U. 2025 poz. 707):
// art. 5 ust. 1 – górne granice stawek (na 2027 r. obwieszczenie MFiG z 23.07.2026, M.P. 2026 poz. 741); gmina uchwala
// stawki nie wyższe; art. 4 ust. 2 – pomieszczenia 1,40–2,20 m w 50%, niższe pomija się; art. 6 ust. 7 – raty do 15 marca,
// 15 maja, 15 września, 15 listopada; ust. 11a – do 100 zł jednorazowo w terminie pierwszej raty. Kwota zobowiązania
// w pełnych złotych (art. 63 Ordynacji podatkowej).
export const STAWKI_MAX: Record<number, { mieszkalne: number; gruntPozostaly: number; gruntFirma: number; budynekFirma: number; budynekInny: number }> = {
  2027: { mieszkalne: 1.29, gruntPozostaly: 0.8, gruntFirma: 1.49, budynekFirma: 36.49, budynekInny: 12.33 },
};

export interface DaneNieruchomosci {
  rok?: number;
  /** powierzchnia użytkowa mieszkania lub domu (m²), pomieszczenia o wysokości 2,20 m i więcej */
  mieszkalne: number;
  /** pomieszczenia o wysokości 1,40–2,20 m (np. skosy poddasza) – liczone w 50% */
  niskie?: number;
  /** grunt (m²) – działka pod domem albo udział w gruncie pod blokiem */
  grunt: number;
  /** inne budynki: garaż wolnostojący, budynek gospodarczy, domek letniskowy (m²) */
  inne?: number;
  /** grunt i budynki (części) zajęte na działalność gospodarczą (m²) */
  gruntFirma?: number;
  budynekFirma?: number;
  /** stawki gminy – domyślnie maksymalne */
  stawki?: Partial<(typeof STAWKI_MAX)[2027]>;
}

export function podatekNieruchomosci(x: DaneNieruchomosci) {
  const s = { ...STAWKI_MAX[x.rok ?? 2027], ...(x.stawki ?? {}) };
  const pow = Math.max(0, x.mieszkalne) + Math.max(0, x.niskie ?? 0) * 0.5;
  const budynki = pow * s.mieszkalne;
  const grunt = Math.max(0, x.grunt) * s.gruntPozostaly;
  const inne = Math.max(0, x.inne ?? 0) * s.budynekInny;
  const firma = Math.max(0, x.gruntFirma ?? 0) * s.gruntFirma + Math.max(0, x.budynekFirma ?? 0) * s.budynekFirma;
  const razem = Math.round(budynki + grunt + inne + firma);
  const jednorazowo = razem <= 100;
  const rata = jednorazowo ? razem : Math.round((razem / 4) * 100) / 100;
  return { powierzchnia: pow, budynki: Math.round(budynki * 100) / 100, grunt: Math.round(grunt * 100) / 100, inne: Math.round(inne * 100) / 100, firma: Math.round(firma * 100) / 100, razem, jednorazowo, rata };
}
