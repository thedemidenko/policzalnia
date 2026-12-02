// Świadczenie wychowawcze 800 plus – ustawa o pomocy państwa w wychowywaniu dzieci (tekst jednolity Dz.U. 2026 poz. 508):
// art. 5 ust. 1 – 800 zł miesięcznie na dziecko do 18. urodzin; art. 18 – okres od 1 czerwca do 31 maja, prawo od miesiąca
// złożenia wniosku (noworodek – od urodzenia, jeśli wniosek w 3 miesiące); art. 21 ust. 3–5c – wnioski od 1 lutego, wypłata do
// 30.06 (wniosek do 30.04), 31.07 (maj), 31.08 (czerwiec), 30.09 (lipiec), 31.10 (sierpień); art. 13 ust. 5 – tylko
// elektronicznie (PUE/eZUS, bankowość, mObywatel). Zwolnione z PIT (art. 21 ust. 1 pkt 8 ustawy o PIT).
export const KWOTA_800 = 800;
const TERMINY: Record<number, string> = { 2: '30 czerwca', 3: '30 czerwca', 4: '30 czerwca', 5: '31 lipca', 6: '31 sierpnia', 7: '30 września', 8: '31 października' };

/** Plan na okres od czerwca roku `rok` do maja następnego roku przy wniosku złożonym w miesiącu `miesiac` (2–8). */
export function plan800(dzieci: number, miesiac: number, rok = 2027) {
  const n = Math.max(1, Math.floor(dzieci));
  const utracone = Math.max(0, miesiac - 6);
  const miesiace = 12 - utracone;
  return { termin: `${TERMINY[miesiac]} ${rok}`, utracone, miesiace, suma: n * KWOTA_800 * miesiace, strata: n * KWOTA_800 * utracone, rocznie: n * KWOTA_800 * 12 };
}
