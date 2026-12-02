// Zwolnienie podmiotowe z VAT – art. 113 ustawy o VAT (Dz.U. 2026 poz. 1263): limit 240 000 zł sprzedaży netto w poprzednim
// i bieżącym roku (od 1.01.2026); przy starcie w trakcie roku – w proporcji do okresu działalności (ust. 9); po przekroczeniu
// zwolnienie traci moc od czynności, którą przekroczono limit (ust. 5, 10); powrót najwcześniej po roku od końca roku utraty
// lub rezygnacji (ust. 11); wyłączenia (ust. 13): m.in. prawnicy, doradcy, jubilerzy, windykacja, akcyza, części aut.
export const LIMIT_VAT = 240000;
const dniWRoku = (rok: number) => (rok % 4 === 0 && (rok % 100 !== 0 || rok % 400 === 0) ? 366 : 365);
/** Limit przy starcie od 1. dnia danego miesiąca – w proporcji do dni działalności w roku. */
export const limitVatProporcjonalny = (miesiacStartu: number, rok = 2027) => {
  const m = Math.min(12, Math.max(1, miesiacStartu));
  const dni = Math.round((Date.UTC(rok + 1, 0, 1) - Date.UTC(rok, m - 1, 1)) / 86400000);
  return Math.round((LIMIT_VAT * dni) / dniWRoku(rok));
};

/** Miesiąc przekroczenia limitu przy równomiernej sprzedaży (null – zwolnienie cały rok) i rok, od którego można wrócić. */
export function zwolnienieVat(sprzedazRoczna: number, miesiacStartu = 1, rok = 2027) {
  const start = Math.min(12, Math.max(1, miesiacStartu));
  const limit = limitVatProporcjonalny(start, rok);
  if (sprzedazRoczna <= limit) return { limit, miesiac: null as number | null, powrot: null as number | null };
  const naMiesiac = sprzedazRoczna / (13 - start);
  let narast = 0, m = start;
  for (; m <= 12; m++) { narast += naMiesiac; if (narast > limit) break; }
  return { limit, miesiac: m, powrot: rok + 2 };
}

/** Sprzedaż dla konsumentów w tej samej cenie brutto: ile kosztuje VAT 23% rocznie po odliczeniu VAT od kosztów. */
export function kosztVatDlaKonsumentow(sprzedazRoczna: number, kosztyBruttoRocznie: number, stawka = 0.23) {
  const vatNalezny = Math.round((sprzedazRoczna * stawka) / (1 + stawka));
  const vatNaliczony = Math.round((kosztyBruttoRocznie * stawka) / (1 + stawka));
  return { vatNalezny, vatNaliczony, koszt: vatNalezny - vatNaliczony };
}
