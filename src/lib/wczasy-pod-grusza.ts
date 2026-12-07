// Wczasy pod gruszą i inne świadczenia z ZFŚS – podatek (stan prawny XII 2026):
// PIT (t.j. Dz.U. 2026 poz. 592) art. 21 ust. 1 pkt 67 – pracownik: świadczenia rzeczowe i pieniężne z ZFŚS łącznie do 1000 zł
// w roku, bony/talony nie są świadczeniem rzeczowym; pkt 78 lit. a – dopłaty z ZFŚS do zorganizowanego wypoczynku dzieci
// do 18 lat bez limitu; pkt 38 – emeryci i renciści (byli pracownicy) do 4500 zł w roku, nadwyżka – 10% ryczałtu (art. 30 ust. 1 pkt 4).
// Składki: § 2 ust. 1 pkt 19 rozporządzenia o podstawie wymiaru składek (t.j. Dz.U. 2025 poz. 316) – świadczenia z ZFŚS bez ZUS.

export const LIMIT_PRACOWNIK = 1000;
export const LIMIT_EMERYT = 4500;

export type Osoba = 'pracownik' | 'emeryt';
export type Forma = 'pieniadze' | 'bon' | 'kolonia';

export interface DaneZfss {
  kwota: number;
  /** świadczenia już otrzymane w tym roku, które zużyły limit (pracownik: z ZFŚS bez bonów; emeryt: wszystkie od byłego pracodawcy) */
  wczesniej?: number;
  forma?: Forma;
  osoba?: Osoba;
  /** stawka zaliczki pracownika: 12% lub 32% */
  stawka?: number;
}

export interface WynikZfss {
  zwolnione: number;
  opodatkowane: number;
  podatek: number;
  naReke: number;
  limit: number;
  /** limit, który zostaje na resztę roku (Infinity – kolonia nie zużywa limitu) */
  zostaje: number;
  przepis: string;
}

export function podatekZfss(x: DaneZfss): WynikZfss {
  const kwota = Math.max(0, x.kwota);
  const wczesniej = Math.max(0, x.wczesniej ?? 0);
  const forma = x.forma ?? 'pieniadze';
  const osoba = x.osoba ?? 'pracownik';
  const limit = osoba === 'emeryt' ? LIMIT_EMERYT : LIMIT_PRACOWNIK;
  const wolne = Math.max(0, limit - wczesniej);

  if (forma === 'kolonia') {
    return { zwolnione: kwota, opodatkowane: 0, podatek: 0, naReke: kwota, limit, zostaje: wolne, przepis: 'art. 21 ust. 1 pkt 78 lit. a – bez limitu' };
  }
  if (osoba === 'emeryt') {
    const zw = Math.min(kwota, wolne);
    const op = kwota - zw;
    const podatek = Math.round(op * 0.1);
    return { zwolnione: zw, opodatkowane: op, podatek, naReke: kwota - podatek, limit, zostaje: wolne - zw, przepis: 'art. 21 ust. 1 pkt 38, nadwyżka – 10% (art. 30 ust. 1 pkt 4)' };
  }
  const stawka = x.stawka === 0.32 ? 0.32 : 0.12;
  // bon nie korzysta ze zwolnienia i nie zużywa limitu
  const zw = forma === 'bon' ? 0 : Math.min(kwota, wolne);
  const op = kwota - zw;
  const podatek = Math.round(op * stawka);
  return { zwolnione: zw, opodatkowane: op, podatek, naReke: kwota - podatek, limit, zostaje: wolne - zw, przepis: forma === 'bon' ? 'bon – bez zwolnienia (art. 21 ust. 1 pkt 67 zd. 2)' : 'art. 21 ust. 1 pkt 67' };
}

