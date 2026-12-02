// Podatek od wygranej – ustawa o PIT (tekst jednolity Dz.U. 2026 poz. 592): art. 30 ust. 1 pkt 2 (10% wygranej lub nagrody
// z UE/EOG, pobiera płatnik), art. 21 ust. 1 pkt 6a lit. a (gry liczbowe, loterie, zakłady wzajemne – zwolnione do 2280 zł
// jednorazowo), lit. b (automaty, karty, kości, ruletka, bingo u legalnego operatora z UE/EOG – zwolnione bez limitu),
// pkt 68 (konkursy w mediach, z nauki/kultury/sztuki/dziennikarstwa/sportu, sprzedaż premiowa – zwolnione do 2000 zł).
// Po przekroczeniu limitu podatek liczy się od całej wygranej. Zaokrąglenia – art. 63 § 1 Ordynacji.
export type RodzajWygranej = 'lotto' | 'kasyno' | 'konkurs' | 'premiowa' | 'inny';
export const LIMITY: Record<RodzajWygranej, number | null> = { lotto: 2280, kasyno: Infinity, konkurs: 2000, premiowa: 2000, inny: 0 };
const zl0 = (n: number) => Math.floor(Math.max(0, n) + 0.5);

export function podatekOdWygranej(wygrana: number, rodzaj: RodzajWygranej, zUE = true) {
  const limit = LIMITY[rodzaj] ?? 0;
  if (!zUE) return { zwolniona: false, podatek: null as number | null, naReke: wygrana, limit };
  if (wygrana <= limit) return { zwolniona: true, podatek: 0, naReke: wygrana, limit };
  const podatek = zl0(zl0(wygrana) * 0.1);
  return { zwolniona: false, podatek, naReke: Math.round((wygrana - podatek) * 100) / 100, limit };
}

/** Nagroda rzeczowa: organizator dokłada nagrodę pieniężną na podatek – 1/9 wartości (10% od sumy). */
export const doplataNaPodatek = (wartoscRzeczy: number) => Math.round((wartoscRzeczy / 9) * 100) / 100;
