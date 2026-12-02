// Kasa fiskalna – art. 111 ustawy o VAT (Dz.U. 2026 poz. 1263) i rozporządzenie MF z 17.12.2024 w sprawie zwolnień
// z obowiązku ewidencji przy zastosowaniu kas rejestrujących (Dz.U. 2024 poz. 1902, zm. Dz.U. 2026 poz. 420), ważne do
// 31.12.2027: § 3 – zwolnienie przy sprzedaży dla osób prywatnych do 20 000 zł rocznie (u rozpoczynających – w proporcji
// do okresu działalności), bez VAT; § 5 – zwolnienie traci moc po upływie 2 miesięcy następujących po miesiącu
// przekroczenia; § 4 – czynności zawsze z kasą (m.in. fryzjer, kosmetyka, gastronomia stacjonarna, naprawy aut, lekarze,
// prawnicy, doradcy podatkowi, elektronika, paliwa, alkohol, tytoń); poz. 42 załącznika – usługi opłacone w całości
// przelewem. Art. 111 ust. 4 – ulga 90% ceny netto kasy, najwyżej 700 zł, przy zakupie do 6 miesięcy od startu ewidencji.
export const LIMIT_KASY = 20000;

export const limitProporcjonalny = (miesiacStartu: number) => Math.round((LIMIT_KASY * (13 - Math.min(12, Math.max(1, miesiacStartu)))) / 12 * 100) / 100;

/** Miesiąc (1–12), od którego trzeba używać kasy, przy równomiernej sprzedaży; null – zwolnienie przez cały rok. */
export function odKiedyKasa(sprzedazRoczna: number, miesiacStartu = 1) {
  const start = Math.min(12, Math.max(1, miesiacStartu));
  const miesiace = 13 - start;
  const limit = limitProporcjonalny(start);
  if (sprzedazRoczna <= limit) return { limit, miesiacPrzekroczenia: null as number | null, od: null as number | null };
  const naMiesiac = sprzedazRoczna / miesiace;
  let narast = 0, m = start;
  for (; m <= 12; m++) { narast += naMiesiac; if (narast > limit) break; }
  const od = m + 3; // traci moc po upływie 2 miesięcy następujących po miesiącu przekroczenia
  return { limit, miesiacPrzekroczenia: m, od: od <= 12 ? od : od - 12, rok: od <= 12 ? 2027 : 2028 };
}

export const ulgaNaKase = (cenaNetto: number) => Math.min(700, Math.round(cenaNetto * 0.9 * 100) / 100);
