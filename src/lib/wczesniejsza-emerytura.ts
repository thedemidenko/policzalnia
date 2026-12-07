// Wcześniejsza emerytura – kto i od kiedy (stan prawny XII 2026):
// ustawa o emeryturach i rentach z FUS (t.j. Dz.U. 2026 poz. 1533) art. 24 (60/65), art. 50a (górnicza: 55 lat, 25/20 lat
// pracy górniczej i równorzędnej, w tym 10 lat pod ziemią; 50 lat przy 15 latach), art. 50e (25 lat pod ziemią – bez względu na wiek);
// ustawa o emeryturach pomostowych (t.j. Dz.U. 2024 poz. 1696) art. 4 (15 lat, 55/60, staż 20/25, praca po 2008 r.);
// ustawa o nauczycielskich świadczeniach kompensacyjnych (t.j. Dz.U. 2026 poz. 86) art. 4 (30 lat, w tym 20 w szkole; wiek rośnie co 2 lata);
// Karta Nauczyciela (t.j. Dz.U. 2026 poz. 515) art. 88a i 93c (praca nauczyciela od przed 1999 r., 30 lat składkowych, w tym 20 przy tablicy).

export type Plec = 'k' | 'm';

export interface DaneWE {
  plec: Plec;
  urodzenie: string; // RRRR-MM-DD
  /** okres składkowy i nieskładkowy w chwili przejścia (lata) */
  staz: number;
  /** w tym okresy nieskładkowe (studia, L4, urlop wychowawczy…) */
  nieskladkowe?: number;
  /** praca w szczególnych warunkach lub o szczególnym charakterze (lata, w rozumieniu ustawy o emeryturach pomostowych) */
  szczegolne?: number;
  /** czy praca w szczególnych warunkach była wykonywana także po 31.12.2008 r. */
  szczegolnePo2008?: boolean;
  /** lata pracy nauczyciela w szkole (co najmniej 1/2 pensum) */
  nauczyciel?: number;
  /** praca nauczyciela rozpoczęta przed 1.01.1999 r. */
  nauczycielPrzed1999?: boolean;
  /** praca górnicza łącznie z równorzędną (lata) */
  gornicza?: number;
  /** w tym praca górnicza pod ziemią (art. 50c ust. 1), stale i w pełnym wymiarze */
  podZiemia?: number;
  /** dzień, od którego liczymy (domyślnie dziś) */
  dzis?: string;
}

export interface Droga {
  kod: 'powszechna' | 'pomostowa' | 'nsk' | 'nauczycielska' | 'gornicza' | 'gornicza-50e';
  nazwa: string;
  przysluguje: boolean;
  /** najwcześniejszy dzień (data osiągnięcia wieku) */
  od?: string;
  /** czy warunki są spełnione już dziś */
  juz?: boolean;
  powod?: string;
  uwaga?: string;
}

const pad = (n: number) => String(n).padStart(2, '0');
export function plusLata(d: string, lata: number): string {
  const [r, m, dz] = d.split('-').map(Number);
  const ost = new Date(Date.UTC(r + lata, m, 0)).getUTCDate();
  return `${r + lata}-${pad(m)}-${pad(Math.min(dz, ost))}`;
}

/** Wiek uprawniający do nauczycielskiego świadczenia kompensacyjnego w danym roku (art. 4 ust. 3); null – po 2032 r. ustawa nie przewiduje. */
export function wiekNsk(rok: number, plec: Plec): number | null {
  if (rok > 2032) return null;
  const tab: [number, number, number][] = [
    [2014, 55, 55], [2016, 55, 56], [2018, 55, 57], [2020, 55, 58], [2022, 55, 59],
    [2024, 55, 60], [2026, 56, 61], [2028, 57, 62], [2030, 58, 63], [2032, 59, 64],
  ];
  for (const [do_, k, m] of tab) if (rok <= do_) return plec === 'k' ? k : m;
  return null;
}

function najwczesniejNsk(urodzenie: string, plec: Plec, dzis: string): string | null {
  const rokDzis = Number(dzis.slice(0, 4));
  for (let rok = Math.max(rokDzis, 2009); rok <= 2032; rok++) {
    const w = wiekNsk(rok, plec)!;
    const d = plusLata(urodzenie, w);
    if (d <= `${rok}-12-31`) return d < `${rok}-01-01` ? `${rok}-01-01` : d;
  }
  return null;
}

function termin(od: string, dzis: string) {
  return { od: od < dzis ? dzis : od, juz: od <= dzis };
}

export function wczesniejszaEmerytura(x: DaneWE): Droga[] {
  const dzis = x.dzis ?? new Date().toISOString().slice(0, 10);
  const k = x.plec === 'k';
  const staz = Math.max(0, x.staz);
  const skladkowe = Math.max(0, staz - Math.max(0, x.nieskladkowe ?? 0));
  const wynik: Droga[] = [];

  const powszechny = plusLata(x.urodzenie, k ? 60 : 65);
  wynik.push({ kod: 'powszechna', nazwa: 'Zwykła emerytura (60/65 lat)', przysluguje: true, ...termin(powszechny, dzis) });

  // emerytura pomostowa
  const sz = x.szczegolne ?? 0;
  if (sz > 0) {
    const braki: string[] = [];
    if (x.urodzenie < '1949-01-01') braki.push('urodzenie po 1948 r.');
    if (sz < 15) braki.push(`15 lat pracy w szczególnych warunkach (jest ${sz})`);
    if (staz < (k ? 20 : 25)) braki.push(`staż ${k ? 20 : 25} lat`);
    if (!x.szczegolnePo2008) braki.push('praca w szczególnych warunkach po 2008 r.');
    const od = plusLata(x.urodzenie, k ? 55 : 60);
    wynik.push(braki.length
      ? { kod: 'pomostowa', nazwa: 'Emerytura pomostowa', przysluguje: false, powod: `Brakuje: ${braki.join(', ')}.` }
      : { kod: 'pomostowa', nazwa: 'Emerytura pomostowa', przysluguje: od < powszechny, ...termin(od, dzis), uwaga: 'Po rozwiązaniu umowy; wykaz prac w załącznikach do ustawy o emeryturach pomostowych.' });
  }

  // nauczyciele
  const n = x.nauczyciel ?? 0;
  if (n > 0) {
    // nauczycielskie świadczenie kompensacyjne
    const brakiN: string[] = [];
    if (staz < 30) brakiN.push(`30 lat stażu (jest ${staz})`);
    if (n < 20) brakiN.push(`20 lat pracy w szkole (jest ${n})`);
    const odN = najwczesniejNsk(x.urodzenie, x.plec, dzis);
    if (!odN) brakiN.push('wiek – ustawa przewiduje świadczenie najpóźniej do 2032 r.');
    wynik.push(brakiN.length || !odN
      ? { kod: 'nsk', nazwa: 'Nauczycielskie świadczenie kompensacyjne', przysluguje: false, powod: `Brakuje: ${brakiN.join(', ')}.` }
      : { kod: 'nsk', nazwa: 'Nauczycielskie świadczenie kompensacyjne', przysluguje: odN < powszechny, ...termin(odN, dzis), uwaga: 'Po rozwiązaniu stosunku pracy. Wypłaca ZUS do wieku 60/65 lat – kapitał na emeryturę nie maleje.' });
    // emerytura nauczycielska z art. 88a KN
    const brakiE: string[] = [];
    if (!x.nauczycielPrzed1999) brakiE.push('praca nauczyciela rozpoczęta przed 1999 r.');
    if (skladkowe < 30) brakiE.push(`30 lat okresów składkowych (jest ${skladkowe})`);
    if (n < 20) brakiE.push(`20 lat pracy nauczyciela (jest ${n})`);
    // art. 93c – od 1.09.2026 r. wszystkie roczniki
    const odE = x.urodzenie < '1966-09-01' ? '2024-09-01' : x.urodzenie < '1969-09-01' ? '2025-09-01' : '2026-09-01';
    wynik.push(brakiE.length
      ? { kod: 'nauczycielska', nazwa: 'Emerytura nauczycielska (art. 88a KN)', przysluguje: false, powod: `Brakuje: ${brakiE.join(', ')}.` }
      : { kod: 'nauczycielska', nazwa: 'Emerytura nauczycielska (art. 88a KN)', przysluguje: true, ...termin(odE, dzis), uwaga: 'Bez względu na wiek, ale kapitał dzieli się przez dalsze trwanie życia dla faktycznego wieku – emerytura jest niska i musi wynieść co najmniej najniższą emeryturę. Wypłacone kwoty pomniejszą później kapitał.' });
  }

  // górnicy
  const g = x.gornicza ?? 0, pz = Math.min(x.podZiemia ?? 0, g);
  if (g > 0) {
    if (pz >= 25) {
      wynik.push({ kod: 'gornicza-50e', nazwa: 'Emerytura górnicza po 25 latach pod ziemią', przysluguje: true, od: dzis, juz: true, uwaga: 'Bez względu na wiek (art. 50e). Warunek: nie w OFE albo przeniesienie środków z OFE do ZUS.' });
    }
    const wymog = k ? 20 : 25;
    if (g >= wymog && pz >= 10) {
      const od = plusLata(x.urodzenie, pz >= 15 ? 50 : 55);
      wynik.push({ kod: 'gornicza', nazwa: `Emerytura górnicza (${pz >= 15 ? 50 : 55} lat)`, przysluguje: true, ...termin(od, dzis), uwaga: 'Art. 50a. Warunek: nie w OFE albo przeniesienie środków z OFE do ZUS.' });
    } else if (pz < 25) {
      wynik.push({ kod: 'gornicza', nazwa: 'Emerytura górnicza', przysluguje: false, powod: `Potrzeba ${wymog} lat pracy górniczej i równorzędnej, w tym co najmniej 10 lat pod ziemią – albo 25 lat pod ziemią.` });
    }
  }
  return wynik;
}

/** Najwcześniejsza dostępna droga (poza zwykłą emeryturą, jeśli jest wcześniejsza). */
export function najwczesniej(drogi: Droga[]): Droga {
  const ok = drogi.filter((d) => d.przysluguje && d.od);
  return ok.reduce((a, b) => (b.od! < a.od! ? b : a));
}
