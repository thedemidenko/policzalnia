// Wypowiedzenie najmu mieszkania. Kodeks cywilny (t.j. Dz.U. 2026 poz. 795): art. 673 i 688 (terminy), 673 § 3 (czas oznaczony),
// art. 664, 682 (wady). Właściciel: art. 11 ustawy o ochronie praw lokatorów (t.j. Dz.U. 2023 poz. 725) – zamknięta lista przyczyn.
export type PowodWlasciciela = 'zaleglosc' | 'niszczenie' | 'podnajem' | 'nie-mieszka' | 'inny-lokal' | 'zamieszkam-zamienny' | 'zamieszkam';
export const TERMINY_WLASCICIELA: Record<PowodWlasciciela, number> = { zaleglosc: 1, niszczenie: 1, podnajem: 1, 'nie-mieszka': 6, 'inny-lokal': 1, 'zamieszkam-zamienny': 6, zamieszkam: 36 };

const data = (r: number, m: number, d: number) => new Date(Date.UTC(r, m, d)).toISOString().slice(0, 10);

/** Ostatni dzień najmu, gdy termin to n miesięcy naprzód na koniec miesiąca kalendarzowego. */
export function naKoniecMiesiaca(doreczenie: string, miesiace: number): string {
  return data(+doreczenie.slice(0, 4), +doreczenie.slice(5, 7) + miesiace, 0);
}

/** n miesięcy od dnia doręczenia (art. 112 KC: dzień o tej samej dacie, a gdy go brak – ostatni dzień miesiąca) */
export function odDoreczenia(doreczenie: string, miesiace: number): string {
  const r = +doreczenie.slice(0, 4), m = +doreczenie.slice(5, 7) - 1 + miesiace, d = +doreczenie.slice(8);
  return data(r, m, Math.min(d, new Date(Date.UTC(r, m + 1, 0)).getUTCDate()));
}

/** Najemca, umowa na czas nieokreślony, czynsz miesięczny: 3 miesiące (art. 688), chyba że umowa mówi inaczej. */
export const koniecNajemca = (doreczenie: string, miesiaceZUmowy?: number) => naKoniecMiesiaca(doreczenie, miesiaceZUmowy || 3);

/** Właściciel: termin zależy od przyczyny z art. 11. */
export function koniecWlasciciel(doreczenie: string, powod: PowodWlasciciela): string {
  const n = TERMINY_WLASCICIELA[powod];
  return powod === 'nie-mieszka' ? odDoreczenia(doreczenie, n) : naKoniecMiesiaca(doreczenie, n);
}
