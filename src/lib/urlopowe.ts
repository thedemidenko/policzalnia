// Wynagrodzenie za czas urlopu wypoczynkowego (art. 172 KP; rozporządzenie MPiPS z 8.01.1997, Dz.U. 1997 nr 2 poz. 14 ze zm.:
// 2002 poz. 1810, 2003 poz. 2290, 2006 poz. 1591, 2009 poz. 1353).
// § 7 – składniki stałe w stawce miesięcznej: w wysokości należnej w miesiącu urlopu (pensja się nie zmienia);
// § 8 – składniki za okresy nie dłuższe niż miesiąc: suma wypłacona w 3 miesiącach przed miesiącem urlopu
//        (przy znacznych wahaniach do 12 miesięcy);
// § 9 ust. 1 (od 2004 r.) – podstawa ÷ godziny faktycznie przepracowane w tym okresie × godziny urlopu wg rozkładu;
// § 10 – zmiana składników lub ich wysokości przed urlopem → podstawę ustala się ponownie (np. nowa stawka godzinowa);
// § 6 – wyłączenia (m.in. jednorazowe nagrody, trzynastka, wyrównanie do płacy minimalnej, chorobowe, poprzedni urlop);
// § 12 – składniki za okresy dłuższe niż miesiąc (premie kwartalne, roczne) wypłaca się w zwykłych terminach, bez pomniejszenia.

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export interface MiesiacPodstawy { kwota: number; godziny: number; nazwa?: string }

/** linie „[nazwa] kwota godziny” – kwota zmiennych składników wypłaconych za miesiąc i godziny faktycznie przepracowane */
export function parsujMiesiace(tekst: string): { miesiace: MiesiacPodstawy[]; bledy: number[] } {
  const miesiace: MiesiacPodstawy[] = [], bledy: number[] = [];
  tekst.split(/\r?\n/).forEach((l, i) => {
    if (!l.trim()) return;
    const m = l.match(/^\s*([^\d;]*?)[\s;:–-]*((?:\d[\d ]*(?:[.,]\d+)?)\s*(?:zł)?)[\s;]+(\d+(?:[.,]\d+)?)\s*(?:h|godz\.?)?\s*$/i);
    if (!m) { bledy.push(i + 1); return; }
    const kwota = parseFloat(m[2].replace(/zł/i, '').replace(/\s/g, '').replace(',', '.'));
    const godziny = parseFloat(m[3].replace(',', '.'));
    if (!(kwota >= 0) || !(godziny > 0)) { bledy.push(i + 1); return; }
    miesiace.push({ kwota, godziny, nazwa: m[1].trim() || undefined });
  });
  return { miesiace, bledy };
}

/** stawka zmiennych składników za 1 godzinę z miesięcy podstawy */
export function stawkaZmiennych(m: MiesiacPodstawy[]) {
  const suma = r2(m.reduce((s, x) => s + x.kwota, 0));
  const godziny = m.reduce((s, x) => s + x.godziny, 0);
  const stawki = m.map((x) => x.kwota / x.godziny);
  const sr = godziny > 0 ? suma / godziny : 0;
  // rozrzut stawek godzinowych między miesiącami – sygnał „znacznego wahania” (§ 8 ust. 2)
  const wahanie = stawki.length > 1 && sr > 0 ? (Math.max(...stawki) - Math.min(...stawki)) / sr : 0;
  return { suma, godziny, naGodzine: sr, stawki, wahanie };
}

export interface DaneUrlopowego {
  /** składniki stałe w stawce miesięcznej (pensja zasadnicza, stałe dodatki); 0 przy stawce godzinowej */
  stale: number;
  /** wymiar czasu pracy w miesiącu urlopu (godziny) – do informacyjnego podziału pensji */
  wymiar: number;
  /** godziny urlopu wg rozkładu czasu pracy */
  godzinyUrlopu: number;
  /** miesiące podstawy: zmienne składniki (przy stawce godzinowej – bez wynagrodzenia zasadniczego) i godziny przepracowane */
  miesiace: MiesiacPodstawy[];
  /** aktualna stawka godzinowa (wynagrodzenie zasadnicze w stawce godzinowej, § 10) */
  stawkaGodzinowa?: number;
  /** zmienne składniki za dni przepracowane w miesiącu urlopu (do pensji za cały miesiąc) */
  zmienneZaPrace?: number;
}

export function wynagrodzenieUrlopowe(x: DaneUrlopowego) {
  const s = stawkaZmiennych(x.miesiace);
  const h = Math.max(0, x.godzinyUrlopu);
  const godzinowa = Math.max(0, x.stawkaGodzinowa ?? 0);
  const zasadniczeZaUrlop = r2(godzinowa * h);
  const zmienneZaUrlop = r2(s.naGodzine * h);
  const staleZaUrlop = x.wymiar > 0 ? r2((Math.max(0, x.stale) * Math.min(h, x.wymiar)) / x.wymiar) : 0;
  const zaUrlop = r2(staleZaUrlop + zasadniczeZaUrlop + zmienneZaUrlop);
  // pensja za miesiąc: stałe w całości + zmienne za pracę + wynagrodzenie urlopowe ze składników zmiennych (i godzinowe)
  const godzinyPracy = Math.max(0, x.wymiar - h);
  const zasadniczeZaPrace = r2(godzinowa * godzinyPracy);
  const miesiac = r2(Math.max(0, x.stale) + zasadniczeZaPrace + Math.max(0, x.zmienneZaPrace ?? 0) + zasadniczeZaUrlop + zmienneZaUrlop);
  return {
    ...s, naGodzineUrlopu: godzinowa + s.naGodzine,
    zasadniczeZaUrlop, zmienneZaUrlop, staleZaUrlop, zaUrlop, zasadniczeZaPrace, miesiac, godzinyPracy,
  };
}

/** wariant z 3 ostatnich miesięcy (§ 8 ust. 1) do porównania z dłuższym okresem (§ 8 ust. 2) */
export const ostatnie3 = (m: MiesiacPodstawy[]) => m.slice(-3);
