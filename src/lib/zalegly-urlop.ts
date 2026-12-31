// Zaległy urlop – terminy (KP t.j. Dz.U. 2026 poz. 1245):
// art. 161 – urlop w roku nabycia, art. 168 – zaległy do 30 września następnego roku, art. 291 § 1 – przedawnienie po 3 latach.
// Początek 3 lat (SN z 11.04.2001 r., I PKN 367/00): koniec roku, za który jest urlop, albo – gdy urlop przesunięto
// z przyczyn po stronie pracownika lub pracodawcy – termin z art. 168. Dlatego są dwie daty: ostrożna i najpóźniejsza.
import { dodajDni } from './kalendarz';
import { dodajDniRobocze } from './dni-robocze';

export type StanUrlopu = 'biezacy' | 'w-terminie' | 'po-terminie' | 'niepewny' | 'przedawniony';
export interface TerminyUrlopu {
  /** do tego dnia firma ma udzielić urlopu */
  udzielenie: string;
  /** 3 lata od końca roku, za który jest urlop */
  ostroznie: string;
  /** 3 lata od 30 września następnego roku */
  najpozniej: string;
  stan: StanUrlopu;
}

export function terminyUrlopu(rok: number, dzis: string): TerminyUrlopu {
  const udzielenie = `${rok + 1}-09-30`, ostroznie = `${rok + 3}-12-31`, najpozniej = `${rok + 4}-09-30`;
  const stan: StanUrlopu = dzis <= `${rok}-12-31` ? 'biezacy' : dzis <= udzielenie ? 'w-terminie' : dzis <= ostroznie ? 'po-terminie' : dzis <= najpozniej ? 'niepewny' : 'przedawniony';
  return { udzielenie, ostroznie, najpozniej, stan };
}

/** Ostatni dzień rozpoczęcia, żeby n dni pracy (pon.–pt. bez świąt) skończyć najpóźniej w dniu „koniec”. */
export const ostatniStart = (dni: number, koniec: string) => dodajDniRobocze(dodajDni(koniec, 1), -Math.max(1, Math.ceil(dni)));
