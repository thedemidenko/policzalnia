// Pomocnicze dla poradników: czas czytania i nazwy działów.
export const DZIALY: Record<string, string> = { praca: 'Praca i płace', firma: 'Firma i podatki', kredyty: 'Kredyty i leasing', oszczedzanie: 'Oszczędzanie i inwestycje' };
/** Minuty czytania przy ~200 słowach na minutę (tabele liczone jak tekst). */
export const czasCzytania = (body = '') => Math.max(1, Math.round(body.replace(/^---[\s\S]*?---/, '').split(/\s+/).filter(Boolean).length / 200));

/** 1 wzór pisma, 2–4 wzory pism, 5–21 wzorów pism */
export const odmianaWzorow = (n: number) => (n === 1 ? 'wzór pisma' : n % 10 >= 2 && n % 10 <= 4 && ![12, 13, 14].includes(n % 100) ? 'wzory pism' : 'wzorów pism');
