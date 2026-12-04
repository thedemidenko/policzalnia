// Urlop na żądanie (art. 167² KP): najwyżej 4 dni w roku kalendarzowym, w ramach urlopu wypoczynkowego; żądanie najpóźniej
// w dniu rozpoczęcia urlopu; limit 4 dni łącznie u wszystkich pracodawców w roku (art. 167³). Urlop udziela się w godzinach
// odpowiadających dobowemu wymiarowi w danym dniu, 1 dzień = 8 h (art. 154² § 1–2); wymiar przy niepełnym etacie
// proporcjonalnie, w górę do pełnego dnia (art. 154 § 2). Niewykorzystane dni na żądanie nie przechodzą jako „na żądanie” (art. 168).
import { rocznyWymiar } from './urlop';

export interface DaneUz {
  /** 20 albo 26 dni */
  baza: number;
  etat: number;
  /** długość zmiany w dniu urlopu (h) */
  zmiana: number;
  /** wykorzystany już urlop wypoczynkowy w tym roku – w zmianach (dniach pracy), łącznie z dniami na żądanie */
  wykorzystane: number;
  /** wykorzystane dni na żądanie w tym roku (u wszystkich pracodawców) */
  uz: number;
}

export function urlopNaZadanie(d: DaneUz) {
  const pulaDni = rocznyWymiar(d.baza, d.etat);
  const pulaGodz = pulaDni * 8;
  const zmiana = Math.max(1, d.zmiana);
  const zostaloGodz = Math.max(0, pulaGodz - Math.max(0, d.wykorzystane) * zmiana);
  const zmianZPuli = Math.floor(zostaloGodz / zmiana);
  const limit = Math.max(0, 4 - Math.max(0, d.uz));
  const uzZostalo = Math.min(limit, zmianZPuli);
  return {
    pulaDni, pulaGodz, zostaloGodz, zmianZPuli, limit, uzZostalo,
    /** godziny, które zejdą z puli przy wykorzystaniu wszystkich pozostałych dni na żądanie */
    godzinUz: uzZostalo * zmiana,
    /** ile „kodeksowych” dni (po 8 h) to oznacza */
    dniKodeksowe: Math.round(((uzZostalo * zmiana) / 8) * 100) / 100,
    /** co ogranicza: limit 4 dni czy brak urlopu w puli */
    ogranicza: uzZostalo < limit ? ('pula' as const) : ('limit' as const),
  };
}
