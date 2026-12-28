// Dochody zwolnione z PIT (art. 21 ust. 1 ustawy o PIT, Dz.U. 2026 poz. 592) i wpływy, które w ogóle nie są dochodem
// w PIT – dane do widżetu „czy to wpisać do PIT?”. Limity kwotowe według stanu na 2026 r.
export type Okres = 'rok' | 'miesiac' | 'jednorazowo';
export type Rodzaj = 'zwolnione' | 'limit' | 'opodatkowane' | 'poza';

export interface Pozycja {
  id: string;
  nazwa: string;
  rodzaj: Rodzaj;
  limit?: number;
  okres?: Okres;
  podstawa: string;
  /** co dzieje się z całością (opodatkowane) albo z nadwyżką ponad limit */
  nadwyzka?: string;
  uwaga?: string;
}

export const POZYCJE: Pozycja[] = [
  { id: '800-plus', nazwa: '800 plus', rodzaj: 'zwolnione', podstawa: 'art. 21 ust. 1 pkt 8' },
  { id: 'dobry-start', nazwa: 'Dobry start (300 plus)', rodzaj: 'zwolnione', podstawa: 'art. 187a ust. 3 ustawy o wspieraniu rodziny' },
  { id: 'rodzinne', nazwa: 'Zasiłek rodzinny, becikowe, zasiłek pielęgnacyjny', rodzaj: 'zwolnione', podstawa: 'art. 21 ust. 1 pkt 8', uwaga: 'Dotyczy wszystkich świadczeń rodzinnych z MOPS lub urzędu gminy, także świadczenia pielęgnacyjnego.' },
  { id: 'aktywny-rodzic', nazwa: 'Aktywny rodzic (babciowe, aktywnie w żłobku)', rodzaj: 'zwolnione', podstawa: 'art. 21 ust. 1 pkt 8f' },
  { id: 'fundusz-alimentacyjny', nazwa: 'Fundusz alimentacyjny', rodzaj: 'zwolnione', podstawa: 'art. 21 ust. 1 pkt 8' },
  { id: 'alimenty-dziecko', nazwa: 'Alimenty na dziecko do 25 lat', rodzaj: 'zwolnione', podstawa: 'art. 21 ust. 1 pkt 127 lit. a' },
  { id: 'alimenty-inne', nazwa: 'Alimenty na byłego małżonka (z wyroku)', rodzaj: 'limit', limit: 700, okres: 'miesiac', podstawa: 'art. 21 ust. 1 pkt 127 lit. b', nadwyzka: 'Nadwyżkę wpisujesz w PIT-36 jako przychód z innych źródeł.', uwaga: 'Alimenty dobrowolne, bez wyroku lub ugody sądowej, są opodatkowane w całości.' },
  { id: 'pomoc-spoleczna', nazwa: 'Zasiłki z pomocy społecznej (MOPS, GOPS)', rodzaj: 'zwolnione', podstawa: 'art. 21 ust. 1 pkt 79' },
  { id: 'wspierajace', nazwa: 'Świadczenie wspierające', rodzaj: 'zwolnione', podstawa: 'art. 21 ust. 1 pkt 8e' },
  { id: 'pogrzebowy', nazwa: 'Zasiłek pogrzebowy, odprawa pośmiertna', rodzaj: 'zwolnione', podstawa: 'art. 21 ust. 1 pkt 7' },
  { id: 'stypendium-uczelnia', nazwa: 'Stypendium socjalne lub rektora z uczelni', rodzaj: 'zwolnione', podstawa: 'art. 21 ust. 1 pkt 39' },
  { id: 'stypendium-szkolne', nazwa: 'Stypendium szkolne (gmina, szkoła)', rodzaj: 'zwolnione', podstawa: 'art. 21 ust. 1 pkt 40' },
  { id: 'stypendium-fundacja', nazwa: 'Stypendium z uchwały samorządu lub od fundacji', rodzaj: 'limit', limit: 3800, okres: 'rok', podstawa: 'art. 21 ust. 1 pkt 40b', nadwyzka: 'Nadwyżka jest opodatkowana – płatnik pobiera zaliczkę i wykazuje ją w PIT-11, a ty przepisujesz ją do PIT-37.' },
  { id: 'zfss', nazwa: 'Paczka lub pieniądze z ZFŚS', rodzaj: 'limit', limit: 1000, okres: 'rok', podstawa: 'art. 21 ust. 1 pkt 67', nadwyzka: 'Nadwyżkę pracodawca dolicza do pensji i wykazuje w PIT-11.' },
  { id: 'bony-zfss', nazwa: 'Bony i karty podarunkowe z ZFŚS', rodzaj: 'opodatkowane', podstawa: 'art. 21 ust. 1 pkt 67', nadwyzka: 'Bony nie są świadczeniem rzeczowym – pracodawca dolicza ich wartość do pensji (PIT-11).' },
  { id: 'zapomoga-zfss', nazwa: 'Zapomoga losowa z ZFŚS (choroba, wypadek, śmierć)', rodzaj: 'zwolnione', podstawa: 'art. 21 ust. 1 pkt 26 lit. a' },
  { id: 'zapomoga-inna', nazwa: 'Zapomoga losowa z innego źródła', rodzaj: 'limit', limit: 6000, okres: 'rok', podstawa: 'art. 21 ust. 1 pkt 26 lit. b', nadwyzka: 'Nadwyżka jest opodatkowana – wykazuje ją płatnik albo wpisujesz ją w PIT-36.' },
  { id: 'kolonie', nazwa: 'Dopłata do kolonii dziecka spoza ZFŚS', rodzaj: 'limit', limit: 2000, okres: 'rok', podstawa: 'art. 21 ust. 1 pkt 78 lit. b', nadwyzka: 'Nadwyżka jest opodatkowana. Dopłata z ZFŚS do wypoczynku dziecka do 18 lat jest zwolniona w całości.' },
  { id: 'zlobek', nazwa: 'Dopłata pracodawcy do żłobka lub przedszkola', rodzaj: 'limit', limit: 1000, okres: 'miesiac', podstawa: 'art. 21 ust. 1 pkt 67b', nadwyzka: 'Nadwyżkę pracodawca dolicza do pensji (PIT-11). Dopłata z ZFŚS jest zwolniona bez limitu (pkt 67a).' },
  { id: 'wygrana', nazwa: 'Wygrana w loterii lub zakładach', rodzaj: 'limit', limit: 2280, okres: 'jednorazowo', podstawa: 'art. 21 ust. 1 pkt 6a', nadwyzka: 'Od wyższej wygranej organizator pobiera 10% ryczałtu – nie wpisujesz jej do PIT.' },
  { id: 'konkurs', nazwa: 'Nagroda w konkursie lub sprzedaży premiowej', rodzaj: 'limit', limit: 2000, okres: 'jednorazowo', podstawa: 'art. 21 ust. 1 pkt 68', nadwyzka: 'Od wyższej nagrody organizator pobiera 10% ryczałtu – nie wpisujesz jej do PIT.' },
  { id: 'gadzet', nazwa: 'Prezent reklamowy od firmy', rodzaj: 'limit', limit: 200, okres: 'jednorazowo', podstawa: 'art. 21 ust. 1 pkt 68a', nadwyzka: 'Wyższy prezent to przychód z innych źródeł – firma wystawia PIT-8C, a ty wpisujesz go w PIT-36.' },
  { id: 'krwiodawca', nazwa: 'Rekompensata dla krwiodawcy', rodzaj: 'zwolnione', podstawa: 'art. 21 ust. 1 pkt 101' },
  { id: 'rodzina-zmarlego', nazwa: 'Świadczenie dla rodziny zmarłego pracownika lub emeryta', rodzaj: 'limit', limit: 3000, okres: 'rok', podstawa: 'art. 21 ust. 1 pkt 92', nadwyzka: 'Nadwyżka jest opodatkowana – wykazuje ją płatnik.' },
  { id: 'darowizna', nazwa: 'Darowizna od rodziny', rodzaj: 'poza', podstawa: 'art. 2 ust. 1 pkt 3', uwaga: 'Darowizny podlegają podatkowi od spadków i darowizn, nie PIT. Najbliższa rodzina musi tylko zgłosić je na SD-Z2, gdy przekraczają limit.' },
  { id: 'sprzedaz-rzeczy', nazwa: 'Sprzedaż używanych rzeczy (np. na Vinted, OLX)', rodzaj: 'poza', podstawa: 'art. 10 ust. 1 pkt 8 lit. d', uwaga: 'Nie ma podatku, jeśli od końca miesiąca zakupu minęło pół roku. Wcześniej zysk wpisujesz w PIT-36.' },
  { id: 'odsetki', nazwa: 'Odsetki z lokaty, konta lub obligacji', rodzaj: 'poza', podstawa: 'art. 30a ust. 1 pkt 3', uwaga: 'Bank pobiera 19% podatku Belki sam – nie wpisujesz odsetek do zeznania.' },
  { id: 'zerowy-pit', nazwa: 'Pensja w uldze dla młodych lub innym zerowym PIT', rodzaj: 'zwolnione', limit: 85528, okres: 'rok', podstawa: 'art. 21 ust. 1 pkt 148, 152–154', uwaga: 'Zwolnienie działa do 85 528 zł, ale przychód z PIT-11 i tak przepisujesz do PIT-37 – w kolumnie przychodów zwolnionych.' },
  { id: 'emerytura-13', nazwa: '13. i 14. emerytura', rodzaj: 'opodatkowane', podstawa: 'art. 9 ust. 1', nadwyzka: 'To przychód jak emerytura – ZUS pobiera zaliczkę i wykazuje kwotę w PIT-40A lub PIT-11A.' },
  { id: 'zasilek-chorobowy', nazwa: 'Zasiłek chorobowy lub macierzyński z ZUS', rodzaj: 'opodatkowane', podstawa: 'art. 9 ust. 1', nadwyzka: 'Zasiłek jest opodatkowany – wykazuje go pracodawca w PIT-11 albo ZUS w PIT-11A. Macierzyński może być objęty ulgą dla młodych lub dla rodzin 4+.' },
];

export interface Ocena { zwolnione: number; opodatkowane: number; werdykt: string; opis: string }

const zl = (n: number) => Math.round(n).toLocaleString('pl-PL', { useGrouping: 'always' } as Intl.NumberFormatOptions) + ' zł';
const OKRES: Record<Okres, string> = { rok: 'rocznie', miesiac: 'miesięcznie', jednorazowo: 'jednorazowo' };

/** Ile z kwoty jest wolne od podatku. Kwotę podaje się w tym samym okresie, co limit (rok, miesiąc, jedna wygrana). */
export function ocen(id: string, kwota: number): Ocena {
  const p = POZYCJE.find((x) => x.id === id);
  if (!p) throw new Error('nieznana pozycja ' + id);
  const k = Math.max(0, kwota);
  const zr = `Podstawa: ${p.podstawa} ustawy o PIT.`;
  if (p.rodzaj === 'poza') return { zwolnione: k, opodatkowane: 0, werdykt: 'Nie wpisujesz do PIT', opis: `${p.uwaga ?? ''} ${zr}`.trim() };
  if (p.rodzaj === 'opodatkowane') return { zwolnione: 0, opodatkowane: k, werdykt: 'Opodatkowane w całości', opis: `${p.nadwyzka ?? ''} ${zr}`.trim() };
  if (p.rodzaj === 'zwolnione' && !p.limit) return { zwolnione: k, opodatkowane: 0, werdykt: 'Zwolnione w całości – nie wpisujesz do PIT', opis: `${p.uwaga ?? 'Bez limitu kwoty.'} ${zr}` };
  const limit = p.limit!;
  const zw = Math.min(k, limit), op = Math.round((k - zw) * 100) / 100;
  if (p.id === 'zerowy-pit') return { zwolnione: zw, opodatkowane: op, werdykt: op > 0 ? `Zwolnione ${zl(zw)}, opodatkowane ${zl(op)}` : 'Zwolnione, ale wykazujesz w PIT-37', opis: `${p.uwaga} ${zr}` };
  const lim = `Limit: ${zl(limit)} ${OKRES[p.okres!]}.`;
  if (op <= 0) return { zwolnione: zw, opodatkowane: 0, werdykt: 'Zwolnione – mieści się w limicie', opis: `${lim} ${p.uwaga ?? ''} ${zr}`.replace(/\s+/g, ' ').trim() };
  return { zwolnione: zw, opodatkowane: op, werdykt: `Zwolnione ${zl(zw)}, opodatkowane ${zl(op)}`, opis: `${lim} ${p.nadwyzka ?? ''} ${p.uwaga ?? ''} ${zr}`.replace(/\s+/g, ' ').trim() };
}
