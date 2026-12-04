// Wymiar czasu pracy w okresie rozliczeniowym (art. 129–131 KP): suma wymiarów miesięcy (art. 130 § 1–2, święto poza
// niedzielą obniża wymiar o 8 h), proporcjonalnie do etatu; usprawiedliwiona nieobecność obniża wymiar o godziny, które
// pracownik miałby przepracować (art. 130 § 3); tydzień z nadgodzinami przeciętnie najwyżej 48 h (art. 131 § 1).
import { rokPracy, NAZWY_MIESIECY } from './dni-robocze';

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export interface MiesiacOkresu { rok: number; miesiac: number; nazwa: string; godziny: number; godzinyEtat: number; dni: number }
export interface WymiarOkresu {
  miesiace: MiesiacOkresu[];
  /** wymiar pełnego etatu */
  godzinyPelne: number;
  /** wymiar przy danym etacie */
  godziny: number;
  /** godziny nieobecności (urlop, L4) zdjęte z wymiaru */
  nieobecnosc: number;
  /** do przepracowania po odjęciu nieobecności */
  doPracy: number;
  dniKalendarzowe: number;
  /** górna granica pracy z nadgodzinami: przeciętnie 48 h tygodniowo (pełny etat) */
  limit48: number;
}

/** od – pierwszy miesiąc (1–12), miesiecy – długość okresu, nieobecnoscDni – dni pracy opuszczone (po dobowym wymiarze). */
export function wymiarOkresu(rok: number, od: number, miesiecy: number, etat = 1, nieobecnoscDni = 0, dobowy = 8 * etat): WymiarOkresu {
  const miesiace: MiesiacOkresu[] = [];
  let dniKalendarzowe = 0;
  for (let k = 0; k < miesiecy; k++) {
    const m0 = od - 1 + k, r = rok + Math.floor(m0 / 12), m = (m0 % 12) + 1;
    const x = rokPracy(r).miesiace[m - 1];
    dniKalendarzowe += new Date(Date.UTC(r, m, 0)).getUTCDate();
    miesiace.push({ rok: r, miesiac: m, nazwa: NAZWY_MIESIECY[m - 1], godziny: x.godziny, godzinyEtat: r2(x.godziny * etat), dni: x.dniRobocze });
  }
  const godzinyPelne = miesiace.reduce((a, m) => a + m.godziny, 0);
  const godziny = r2(godzinyPelne * etat);
  const nieobecnosc = r2(Math.min(godziny, Math.max(0, nieobecnoscDni) * dobowy));
  return { miesiace, godzinyPelne, godziny, nieobecnosc, doPracy: r2(godziny - nieobecnosc), dniKalendarzowe, limit48: r2((48 * dniKalendarzowe) / 7) };
}
