// EKUZ: okresy ważności i czas wydania karty według NFZ („Jak wyrobić kartę EKUZ”, aktualizacja 15.06.2026).
import { dodajMiesiace } from './okresy-miesiace';
import { czyRoboczy, dodajDni } from './kalendarz';

export type GrupaEkuz = 'praca' | 'zlecenie' | 'emeryt' | 'emeryt-wczesniej' | 'rencista' | 'dziecko' | 'student' | 'bezrobotny' | 'ciaza' | 'inny';
export const MIESIACE_EKUZ: Record<Exclude<GrupaEkuz, 'dziecko'>, number> = {
  praca: 36, zlecenie: 6, emeryt: 240, 'emeryt-wczesniej': 60, rencista: 18, student: 18, bezrobotny: 2, ciaza: 6, inny: 2,
};

/** Do kiedy karta będzie ważna; dziecko – do 18. urodzin (urodzone wymagane). */
export function waznoscEkuz(grupa: GrupaEkuz, wydana: string, urodzone?: string): string {
  if (grupa === 'dziecko') return dodajMiesiace(urodzone!, 216);
  return dodajMiesiace(wydana, MIESIACE_EKUZ[grupa]);
}

/** Wysyłka: 5 dni roboczych, od czerwca do września 10. */
export const dniNaWydanie = (zlozony: string): number => { const m = +zlozony.slice(5, 7); return m >= 6 && m <= 9 ? 10 : 5; };

/** Najpóźniejszy dzień złożenia wniosku, żeby NFZ wysłał kartę, a poczta miała jeszcze `poczta` dni przed wyjazdem. */
export function zlozDo(wyjazd: string, poczta = 7): string {
  let d = dodajDni(wyjazd, -poczta), robocze = 0;
  // cofamy się dzień po dniu, licząc dni robocze po złożeniu wniosku
  for (let i = 0; i < 60 && robocze < dniNaWydanie(d); i++) { if (czyRoboczy(d)) robocze++; d = dodajDni(d, -1); }
  return d;
}
