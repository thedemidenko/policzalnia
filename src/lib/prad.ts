// Rachunek za prąd dla gospodarstwa domowego (grupy G11, G12, G12w) – taryfy na 2026 i 2027 r.
// Źródła stawek (netto, bez VAT):
// - ceny energii: taryfy sprzedawców z urzędu na 2026 r. zatwierdzone 17.12.2025 (Biuletyn Branżowy URE – Energia elektryczna,
//   PGE Obrót, TAURON Sprzedaż, ENERGA-OBRÓT; Enea – taryfa dla grupy G od 1.01.2026); ceny bez VAT i akcyzy;
// - opłata abonamentowa sprzedawcy: decyzje Prezesa URE z 17.11.2026 (BB URE nr 201–204/2026) – rozporządzenie Ministra Energii
//   z 3.09.2026 (Dz.U. 2026 poz. 1182) § 56 ust. 3: operatorzy sieci przestali naliczać opłatę abonamentową od 1.10.2026,
//   pobierają ją sprzedawcy (osobna, wyższa stawka dla prosumentów);
// - dystrybucja: taryfy OSD na 2026 r. (PGE Dystrybucja – BB URE nr 269/2025 pkt 7.9; TAURON Dystrybucja, ENEA Operator,
//   Energa-Operator – wyciągi z taryf; Stoen Operator – taryfa pkt 7.5);
// - stawka jakościowa 0,0332 zł/kWh od 1.02.2026 (zmiana taryfy OSP), opłata OZE 7,30 zł/MWh (2026) i 6,40 zł/MWh (2027,
//   Informacja Prezesa URE nr 52/2026), opłata kogeneracyjna 3,00 zł/MWh (2026) i 3,41 zł/MWh (2027, Dz.U. 2026 poz. 1577);
// - opłata mocowa dla gospodarstw domowych – Informacja Prezesa URE nr 51/2026 (2027 = 2026): 4,29 / 10,31 / 17,18 / 24,05 zł/mies.;
// - TARYFY 2027: decyzje Prezesa URE z 17.12.2026 (BB URE nr 223–228/2026: Enea Operator, Stoen, TAURON Dystrybucja, PGE Dystrybucja,
//   PGE Obrót, TAURON Sprzedaż; Energa-Operator – taryfa 2027 pkt 8.1) i z 21.12.2026 (BB URE nr 236/2026, Energa-Obrót);
//   ceny energii i opłaty abonamentowe bez zmian, Enea (sprzedaż) – postępowanie w toku, do końca obowiązuje dotychczasowa taryfa;
//   stawka jakościowa dla gospodarstw 0,0358 zł/kWh (w każdej z pięciu taryf OSD);
// - akcyza 5,00 zł/MWh – ustawa o podatku akcyzowym (t.j. Dz.U. 2026 poz. 412) art. 89 ust. 3; VAT 23%.

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export const STAN_NA = '2026-12-30';
export const VAT = 0.23;
export const AKCYZA = 0.005; // zł/kWh
export type RokTaryfy = 2026 | 2027;
export const ROK_TARYFY: RokTaryfy = 2027;
/** opłaty za kWh jednakowe u wszystkich operatorów, zł/kWh */
export const ZA_KWH: Record<RokTaryfy, { jakosciowa: number; oze: number; kogeneracyjna: number }> = {
  2026: { jakosciowa: 0.0332, oze: 0.0073, kogeneracyjna: 0.003 },
  2027: { jakosciowa: 0.0358, oze: 0.0064, kogeneracyjna: 0.00341 },
};
export const zaKwhRazem = (rok: RokTaryfy = ROK_TARYFY) => ZA_KWH[rok].jakosciowa + ZA_KWH[rok].oze + ZA_KWH[rok].kogeneracyjna;

export type Osd = 'pge' | 'tauron' | 'enea' | 'energa' | 'stoen';
export type Taryfa = 'G11' | 'G12' | 'G12w';

interface StawkiSieci {
  /** składnik zmienny stawki sieciowej [dzień, noc] */
  zmienna: [number, number];
  /** składnik stały stawki sieciowej [1-fazowy, 3-fazowy] zł/mies. */
  stala: [number, number];
}

export interface DaneOsd {
  nazwa: string;
  sprzedawca: string;
  /** opłata abonamentowa sprzedawcy z urzędu od XII 2026 [pozostali, prosument] zł/mies. */
  abonament: [number, number];
  /** czy ceny energii pochodzą z taryfy zatwierdzonej przez URE (false = średnia, wpisz z umowy) */
  taryfaUre: boolean;
  /** cena energii netto bez akcyzy [dzień/szczyt, noc/pozaszczyt]; dla G11 obie równe; 2027 = 2026 */
  energia: Record<Taryfa, [number, number]>;
  siec: Record<RokTaryfy, Record<Taryfa, StawkiSieci>>;
}

export const OSD: Record<Osd, DaneOsd> = {
  pge: {
    nazwa: 'PGE Dystrybucja', sprzedawca: 'PGE Obrót', abonament: [4.59, 6.88], taryfaUre: true,
    energia: { G11: [0.4982, 0.4982], G12: [0.5656, 0.3718], G12w: [0.5821, 0.4235] },
    siec: {
      2026: {
        G11: { zmienna: [0.3469, 0.3469], stala: [5.5, 9.98] },
        G12: { zmienna: [0.4014, 0.0765], stala: [8.5, 14.4] },
        G12w: { zmienna: [0.4276, 0.0845], stala: [9.15, 14.98] },
      },
      2027: {
        G11: { zmienna: [0.3375, 0.3375], stala: [6.21, 11.26] },
        G12: { zmienna: [0.3905, 0.0744], stala: [9.59, 16.25] },
        G12w: { zmienna: [0.416, 0.0822], stala: [10.32, 16.9] },
      },
    },
  },
  tauron: {
    nazwa: 'TAURON Dystrybucja', sprzedawca: 'TAURON Sprzedaż', abonament: [4.74, 7.07], taryfaUre: true,
    energia: { G11: [0.497, 0.497], G12: [0.543, 0.413], G12w: [0.622, 0.413] },
    siec: {
      2026: {
        G11: { zmienna: [0.2464, 0.2464], stala: [7.38, 10.86] },
        G12: { zmienna: [0.2841, 0.0558], stala: [7.38, 10.86] },
        G12w: { zmienna: [0.3298, 0.0512], stala: [7.38, 10.86] },
      },
      2027: {
        G11: { zmienna: [0.236, 0.236], stala: [8.98, 13.2] },
        G12: { zmienna: [0.2758, 0.0524], stala: [8.98, 13.2] },
        G12w: { zmienna: [0.3217, 0.0491], stala: [8.98, 13.2] },
      },
    },
  },
  enea: {
    nazwa: 'ENEA Operator', sprzedawca: 'Enea', abonament: [5.3, 7.94], taryfaUre: true,
    energia: { G11: [0.498, 0.498], G12: [0.5779, 0.3369], G12w: [0.6518, 0.3465] },
    siec: {
      2026: {
        G11: { zmienna: [0.2456, 0.2456], stala: [7.45, 10.41] },
        G12: { zmienna: [0.2779, 0.0913], stala: [9.59, 14.56] },
        G12w: { zmienna: [0.2702, 0.0813], stala: [16.85, 26.23] },
      },
      2027: {
        G11: { zmienna: [0.2406, 0.2406], stala: [9.06, 11.96] },
        G12: { zmienna: [0.2723, 0.0895], stala: [11.16, 16.03] },
        G12w: { zmienna: [0.2647, 0.0797], stala: [18.28, 27.48] },
      },
    },
  },
  energa: {
    nazwa: 'Energa-Operator', sprzedawca: 'Energa Obrót', abonament: [5.32, 7.98], taryfaUre: true,
    energia: { G11: [0.4968, 0.4968], G12: [0.5789, 0.3753], G12w: [0.6057, 0.394] },
    siec: {
      2026: {
        G11: { zmienna: [0.3485, 0.3485], stala: [7.83, 11.77] },
        G12: { zmienna: [0.3844, 0.0827], stala: [14.35, 20.17] },
        G12w: { zmienna: [0.4017, 0.0851], stala: [14.35, 20.17] },
      },
      2027: {
        G11: { zmienna: [0.3422, 0.3422], stala: [8.53, 12.47] },
        G12: { zmienna: [0.3775, 0.0812], stala: [15.05, 20.87] },
        G12w: { zmienna: [0.3944, 0.0836], stala: [15.05, 20.87] },
      },
    },
  },
  stoen: {
    // E.ON (sprzedawca na obszarze Stoen) nie ma taryfy dla gospodarstw zatwierdzanej przez URE – ceny energii to średnia
    // czterech sprzedawców z urzędu, opłatę abonamentową/handlową trzeba wpisać z umowy
    nazwa: 'Stoen Operator (Warszawa)', sprzedawca: 'E.ON', abonament: [0, 0], taryfaUre: false,
    energia: { G11: [0.4975, 0.4975], G12: [0.5664, 0.3743], G12w: [0.6154, 0.3943] },
    siec: {
      2026: {
        G11: { zmienna: [0.2342, 0.2342], stala: [11.46, 18.53] },
        G12: { zmienna: [0.2545, 0.0555], stala: [11.46, 18.53] },
        G12w: { zmienna: [0.257, 0.1079], stala: [11.46, 18.53] },
      },
      2027: {
        G11: { zmienna: [0.228, 0.228], stala: [12.08, 19.54] },
        G12: { zmienna: [0.2438, 0.0532], stala: [12.08, 19.54] },
        G12w: { zmienna: [0.257, 0.1079], stala: [12.08, 19.54] },
      },
    },
  },
};

/** opłata mocowa netto zł/mies. wg rocznego zużycia (art. 89b ust. 3 ustawy o rynku mocy, Informacja URE 51/2026) */
export function oplataMocowa(kwhRok: number): number {
  if (kwhRok < 500) return 4.29;
  if (kwhRok <= 1200) return 10.31;
  if (kwhRok <= 2800) return 17.18;
  return 24.05;
}

export interface Stawki {
  energia: [number, number];
  zmienna: [number, number];
  /** składnik stały sieciowy zł/mies. */
  stala: number;
  /** opłata abonamentowa (handlowa) sprzedawcy zł/mies. */
  abonament: number;
  /** stawki za kWh niezależne od strefy (jakościowa + OZE + kogeneracyjna) */
  zaKwh?: number;
}

export function stawkiDomyslne(osd: Osd, taryfa: Taryfa, trojfazowa = false, prosument = false, rok: RokTaryfy = ROK_TARYFY): Stawki {
  const o = OSD[osd], t = o.siec[rok][taryfa];
  return { energia: [...o.energia[taryfa]], zmienna: [...t.zmienna], stala: t.stala[trojfazowa ? 1 : 0], abonament: o.abonament[prosument ? 1 : 0], zaKwh: zaKwhRazem(rok) };
}

export interface Rachunek {
  kwh: number; miesiace: number; kwhRok: number;
  energia: number; akcyza: number; abonament: number;
  zmienna: number; zaKwh: number; stala: number; mocowa: number; mocowaMies: number;
  sprzedaz: number; dystrybucja: number;
  netto: number; vat: number; brutto: number;
  naMiesiac: number; naRok: number;
  /** średni koszt 1 kWh brutto ze wszystkimi opłatami */
  zaKwhBrutto: number;
  /** koszt każdej dodatkowej kWh brutto (bez opłat stałych) */
  krancowy: number;
}

/**
 * rachunek za okres: kwh – zużycie w okresie, miesiace – długość okresu, noc – udział zużycia w tańszej strefie (0–1),
 * kwhRok – roczne zużycie do progu opłaty mocowej (domyślnie zużycie przeliczone na rok)
 */
export function rachunek(x: { kwh: number; miesiace: number; noc?: number; stawki: Stawki; kwhRok?: number }): Rachunek {
  const kwh = Math.max(0, x.kwh), m = Math.max(0, x.miesiace);
  const noc = Math.min(1, Math.max(0, x.noc ?? 0));
  const s = x.stawki, zaKwhSt = s.zaKwh ?? zaKwhRazem();
  const kwhRok = x.kwhRok ?? (m > 0 ? (kwh * 12) / m : 0);
  const kd = kwh * (1 - noc), kn = kwh * noc;
  const energia = r2(kd * s.energia[0] + kn * s.energia[1]);
  const akcyza = r2(kwh * AKCYZA);
  const abonament = r2(s.abonament * m);
  const zmienna = r2(kd * s.zmienna[0] + kn * s.zmienna[1]);
  const zaKwh = r2(kwh * zaKwhSt);
  const stala = r2(s.stala * m);
  const mocowaMies = oplataMocowa(kwhRok);
  const mocowa = r2(mocowaMies * m);
  const sprzedaz = r2(energia + akcyza + abonament);
  const dystrybucja = r2(zmienna + zaKwh + stala + mocowa);
  const netto = r2(sprzedaz + dystrybucja);
  const vat = r2(netto * VAT);
  const brutto = r2(netto + vat);
  const krancowyNetto = (1 - noc) * (s.energia[0] + s.zmienna[0]) + noc * (s.energia[1] + s.zmienna[1]) + AKCYZA + zaKwhSt;
  return {
    kwh, miesiace: m, kwhRok, energia, akcyza, abonament, zmienna, zaKwh, stala, mocowa, mocowaMies,
    sprzedaz, dystrybucja, netto, vat, brutto,
    naMiesiac: m > 0 ? r2(brutto / m) : 0, naRok: m > 0 ? r2((brutto * 12) / m) : 0,
    zaKwhBrutto: kwh > 0 ? brutto / kwh : 0,
    krancowy: krancowyNetto * (1 + VAT),
  };
}

/** roczny rachunek w G11, G12 i G12w u danego operatora przy tym samym udziale tańszej strefy */
export function porownajTaryfy(osd: Osd, kwhRok: number, noc: number, trojfazowa = false, prosument = false, rok: RokTaryfy = ROK_TARYFY) {
  return (['G11', 'G12', 'G12w'] as Taryfa[]).map((t) => ({
    taryfa: t,
    r: rachunek({ kwh: kwhRok, miesiace: 12, noc: t === 'G11' ? 0 : noc, stawki: stawkiDomyslne(osd, t, trojfazowa, prosument, rok) }),
  }));
}

/** od jakiego udziału tańszej strefy taryfa dwustrefowa jest tańsza od G11 (0–1; null = nigdy, 0 = zawsze) */
export function progOplacalnosci(osd: Osd, dwustrefowa: 'G12' | 'G12w', kwhRok: number, trojfazowa = false, rok: RokTaryfy = ROK_TARYFY): number | null {
  const a = rachunek({ kwh: kwhRok, miesiace: 12, stawki: stawkiDomyslne(osd, 'G11', trojfazowa, false, rok) }).netto;
  const b0 = rachunek({ kwh: kwhRok, miesiace: 12, noc: 0, stawki: stawkiDomyslne(osd, dwustrefowa, trojfazowa, false, rok) }).netto;
  const b1 = rachunek({ kwh: kwhRok, miesiace: 12, noc: 1, stawki: stawkiDomyslne(osd, dwustrefowa, trojfazowa, false, rok) }).netto;
  if (b0 <= a) return 0;
  if (b1 >= a) return null;
  return (b0 - a) / (b0 - b1);
}

/** zużycie z odczytów licznika: różnica stanów i liczba dni między odczytami */
export function zOdczytow(poprzedni: number, obecny: number, dni: number) {
  const kwh = Math.max(0, obecny - poprzedni);
  return { kwh, naDzien: dni > 0 ? kwh / dni : 0, naRok: dni > 0 ? (kwh / dni) * 365 : 0, miesiace: (dni * 12) / 365 };
}

export interface Urzadzenie { nazwa: string; moc: number; godziny: number; dni: number }

/** linie „nazwa; moc W; godziny dziennie; [dni w tygodniu]” – średniki opcjonalne */
export function parsujUrzadzenia(tekst: string): { lista: Urzadzenie[]; bledy: number[] } {
  const lista: Urzadzenie[] = [], bledy: number[] = [];
  const num = (s: string) => parseFloat(s.replace(',', '.'));
  tekst.split(/\r?\n/).forEach((l, i) => {
    if (!l.trim()) return;
    let nazwa: string, liczby: number[];
    if (l.includes(';') || l.includes('\t')) {
      const cz = l.split(/[;\t]/).map((c) => c.trim());
      nazwa = cz[0];
      liczby = cz.slice(1).filter(Boolean).map(num);
    } else {
      const m = l.match(/^(.*?)\s*((?:\d+(?:[.,]\d+)?\s*){2,3})$/);
      if (!m) { bledy.push(i + 1); return; }
      nazwa = m[1].trim();
      liczby = m[2].trim().split(/\s+/).map(num);
    }
    const [moc, godziny, dni = 7] = liczby;
    if (!(moc > 0) || !(godziny >= 0) || !(godziny <= 24) || !(dni > 0 && dni <= 7)) { bledy.push(i + 1); return; }
    lista.push({ nazwa: nazwa || `urządzenie ${i + 1}`, moc, godziny, dni });
  });
  return { lista, bledy };
}

/** zużycie urządzenia: W × h / 1000, średnio na dzień przy pracy przez „dni” dni w tygodniu */
export function zuzycieUrzadzenia(u: Urzadzenie) {
  const dzien = ((u.moc * u.godziny) / 1000) * (u.dni / 7);
  return { dzien, miesiac: (dzien * 365) / 12, rok: dzien * 365 };
}

/** pompa ciepła: zapotrzebowanie na ciepło / SCOP; koszt = różnica rocznych rachunków (z ewentualnym wyższym progiem mocowej) */
export function pompaCiepla(x: { cieplo: number; scop: number; bazaKwh: number; noc: number; stawki: Stawki }) {
  const prad = x.scop > 0 ? Math.max(0, x.cieplo) / x.scop : 0;
  const bez = rachunek({ kwh: x.bazaKwh, miesiace: 12, noc: x.noc, stawki: x.stawki });
  const z = rachunek({ kwh: x.bazaKwh + prad, miesiace: 12, noc: x.noc, stawki: x.stawki });
  return { prad, koszt: r2(z.brutto - bez.brutto), bez, z, zaKwhCiepla: x.cieplo > 0 ? (z.brutto - bez.brutto) / x.cieplo : 0 };
}
