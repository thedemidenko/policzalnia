// Fundusz alimentacyjny – ustawa o pomocy osobom uprawnionym do alimentów (t.j. Dz.U. 2026 poz. 79):
// świadczenie = bieżące alimenty, max 1000 zł (art. 10 ust. 1); kryterium 1665 zł netto na osobę od 1.10.2026
// (M.P. 2026 poz. 138; waloryzacja co 3 lata – następna od 1.10.2029); „złotówka za złotówkę” i minimum 100 zł (art. 9 ust. 2a–2b);
// okres świadczeniowy 1.10–30.09; prawo od miesiąca wniosku (art. 18); terminy wypłaty – art. 20 ust. 4–8.
export const KRYTERIUM_FA = 1665;
export const MAKS_FA = 1000;
export const MIN_FA = 100;

/** Świadczenie na jedno dziecko. */
export function swiadczenieFA(alimenty: number, dochodNaOsobe: number, kryterium = KRYTERIUM_FA) {
  const pelne = Math.min(alimenty, MAKS_FA);
  if (dochodNaOsobe <= kryterium) return { kwota: pelne, pelne, przekroczenie: 0 };
  const przekroczenie = Math.round((dochodNaOsobe - kryterium) * 100) / 100;
  const kwota = Math.round((pelne - przekroczenie) * 100) / 100;
  return { kwota: kwota >= MIN_FA ? kwota : 0, pelne, przekroczenie };
}

/** Wniosek w danym miesiącu (7 = lipiec … 12, 1 = styczeń kolejnego roku): od którego miesiąca świadczenie i do kiedy wypłata. */
export function terminFA(miesiacWniosku: number) {
  const m = miesiacWniosku;
  const od = m >= 7 && m <= 10 ? 10 : m;
  const wyplata: Record<number, string> = { 7: '31 października', 8: '31 października', 9: '30 listopada', 10: '31 grudnia', 11: '31 stycznia', 12: 'końca lutego', 1: 'końca lutego' };
  const stracone = m >= 7 && m <= 10 ? 0 : m >= 11 ? m - 10 : m + 2;
  return { od, wyplata: wyplata[m] ?? null, stracone };
}
