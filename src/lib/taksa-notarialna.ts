// Taksa notarialna za dowolną czynność.
// Rozporządzenie MS w sprawie maksymalnych stawek taksy notarialnej (Dz.U. 2024 poz. 1566,
//   zm. Dz.U. 2026 poz. 1370 – od 5.11.2026):
//   § 2 ust. 3 (podstawa: zamiana – najwyższa wartość, dział – wartość całego majątku), § 3 (skala), § 4 (bez odliczania obciążeń),
//   § 6 (½: umowa zobowiązująca pod warunkiem/z terminem, przeniesienie w jej wykonaniu, spółdzielcze prawo, hipoteka,
//        darowizna lokalu w I grupie z ulgą, umowa deweloperska, odrębna własność lokalu, działka budowlana, dom, lokal mieszkalny),
//   § 7 ust. 1 (¼: hipoteka pod kredyt mieszkaniowy lub na działalność), § 8 (stawki stałe – testament, pełnomocnictwo,
//   intercyza, spadek), § 10a (dziedziczenie), § 11 ust. 3 (kilka osób – za każdą czynność osobno), § 12 (wypisy),
//   § 13 (poświadczenia), § 15c (wniosek o wpis w KW – 300 zł), § 17 (poza kancelarią – 100/200 zł za godzinę).
// Opłata sądowa za wpis własności lub hipoteki: ustawa o kosztach sądowych w sprawach cywilnych, art. 42 – 200 zł.
import { r2 } from './format';
import { taksaPelna, kosztWypisu, VAT, WNIOSEK_KW, OPLATA_WPIS } from './koszty-mieszkania';

export { taksaPelna, kosztWypisu };

type Czynnosc =
  | { id: string; nazwa: string; grupa: string; typ: 'wartosc'; ulamek: number; podstawa: string; kw?: boolean; wartosc?: string; uwaga?: string }
  | { id: string; nazwa: string; grupa: string; typ: 'stala'; kwota: number; podstawa: string; naOsobe?: boolean; uwaga?: string }
  | { id: string; nazwa: string; grupa: string; typ: 'podpis'; podstawa: string; uwaga?: string }
  | { id: string; nazwa: string; grupa: string; typ: 'strony'; podstawa: string; uwaga?: string };

export const CZYNNOSCI: Czynnosc[] = [
  { id: 'sprzedaz-mieszkania', grupa: 'Sprzedaż i zakup', nazwa: 'Sprzedaż mieszkania', typ: 'wartosc', ulamek: 0.5, podstawa: '§ 6 pkt 19', kw: true, wartosc: 'Cena mieszkania' },
  { id: 'sprzedaz-domu', grupa: 'Sprzedaż i zakup', nazwa: 'Sprzedaż domu jednorodzinnego', typ: 'wartosc', ulamek: 0.5, podstawa: '§ 6 pkt 18', kw: true, wartosc: 'Cena domu z działką' },
  { id: 'sprzedaz-dzialki', grupa: 'Sprzedaż i zakup', nazwa: 'Sprzedaż działki budowlanej', typ: 'wartosc', ulamek: 0.5, podstawa: '§ 6 pkt 17', kw: true, wartosc: 'Cena działki', uwaga: 'Połowa stawki dotyczy działki budowlanej w rozumieniu ustawy o planowaniu (z planem miejscowym lub warunkami zabudowy). Działka rolna czy leśna – pełna stawka.' },
  { id: 'sprzedaz-spoldzielcze', grupa: 'Sprzedaż i zakup', nazwa: 'Zbycie spółdzielczego prawa do lokalu', typ: 'wartosc', ulamek: 0.5, podstawa: '§ 6 pkt 5–6', wartosc: 'Cena lokalu', uwaga: 'Gdy dla spółdzielczego prawa założono księgę wieczystą, dochodzi wniosek o wpis (300 zł + VAT) i 200 zł opłaty sądowej.' },
  { id: 'sprzedaz-inna', grupa: 'Sprzedaż i zakup', nazwa: 'Sprzedaż innej nieruchomości (lokal użytkowy, grunt rolny)', typ: 'wartosc', ulamek: 1, podstawa: '§ 3', kw: true, wartosc: 'Cena' },
  { id: 'przedwstepna', grupa: 'Sprzedaż i zakup', nazwa: 'Umowa przedwstępna', typ: 'wartosc', ulamek: 0.5, podstawa: '§ 6 pkt 1', wartosc: 'Cena z umowy', uwaga: 'Połowę stawki stosuje się do umowy zawartej pod warunkiem lub z terminem – tak jest zwykle przy przedwstępnej. Umowa przyrzeczona zawarta w jej wykonaniu też ma ½ stawki (§ 6 pkt 2).' },
  { id: 'deweloperska', grupa: 'Sprzedaż i zakup', nazwa: 'Umowa deweloperska', typ: 'wartosc', ulamek: 0.5, podstawa: '§ 6 pkt 15a', wartosc: 'Cena z umowy', uwaga: 'Koszty notarialne umowy deweloperskiej strony ponoszą po połowie – tak stanowi ustawa deweloperska.' },
  { id: 'zamiana', grupa: 'Sprzedaż i zakup', nazwa: 'Zamiana nieruchomości', typ: 'wartosc', ulamek: 1, podstawa: '§ 2 ust. 3 pkt 1, § 3', kw: true, wartosc: 'Wartość droższej nieruchomości', uwaga: 'Taksę liczy się od wartości droższego z zamienianych przedmiotów.' },
  { id: 'darowizna', grupa: 'Darowizna i rodzina', nazwa: 'Darowizna nieruchomości', typ: 'wartosc', ulamek: 1, podstawa: '§ 3', kw: true, wartosc: 'Wartość rynkowa', uwaga: 'Przy darowiźnie lokalu w I grupie podatkowej, gdy obdarowany może skorzystać z ulgi z art. 16 ustawy o podatku od spadków i darowizn, stawka to połowa (§ 6 pkt 15) – zapytaj notariusza, czy ją stosuje.' },
  { id: 'dozywocie', grupa: 'Darowizna i rodzina', nazwa: 'Umowa dożywocia', typ: 'wartosc', ulamek: 1, podstawa: '§ 3', kw: true, wartosc: 'Wartość nieruchomości' },
  { id: 'dzial-spadku', grupa: 'Darowizna i rodzina', nazwa: 'Dział spadku lub zniesienie współwłasności', typ: 'wartosc', ulamek: 1, podstawa: '§ 2 ust. 3 pkt 2, § 3', kw: true, wartosc: 'Wartość całego majątku', uwaga: 'Podstawą jest wartość całego dzielonego majątku, a nie spłat czy udziałów.' },
  { id: 'intercyza', grupa: 'Darowizna i rodzina', nazwa: 'Intercyza (umowa majątkowa małżeńska)', typ: 'stala', kwota: 400, podstawa: '§ 8 pkt 2' },
  { id: 'hipoteka-kredyt', grupa: 'Hipoteka i inne', nazwa: 'Hipoteka pod kredyt mieszkaniowy lub firmowy', typ: 'wartosc', ulamek: 0.25, podstawa: '§ 7 ust. 1 pkt 1', kw: true, wartosc: 'Suma hipoteki', uwaga: 'Oświadczenie o hipotece na rzecz banku wystarczy złożyć na piśmie (art. 95 ust. 4 Prawa bankowego) – wtedy bez taksy.' },
  { id: 'hipoteka', grupa: 'Hipoteka i inne', nazwa: 'Inna hipoteka (np. pożyczka prywatna)', typ: 'wartosc', ulamek: 0.5, podstawa: '§ 6 pkt 11', kw: true, wartosc: 'Suma hipoteki' },
  { id: 'inna-wartosc', grupa: 'Hipoteka i inne', nazwa: 'Inna umowa z określoną wartością (np. służebność, umowa spółki)', typ: 'wartosc', ulamek: 1, podstawa: '§ 3', wartosc: 'Wartość przedmiotu' },
  { id: 'testament', grupa: 'Testament i spadek', nazwa: 'Testament', typ: 'stala', kwota: 200, podstawa: '§ 8 pkt 3' },
  { id: 'testament-zapis', grupa: 'Testament i spadek', nazwa: 'Testament z zapisem, poleceniem lub wydziedziczeniem', typ: 'stala', kwota: 300, podstawa: '§ 8 pkt 4' },
  { id: 'testament-windykacyjny', grupa: 'Testament i spadek', nazwa: 'Testament z zapisem windykacyjnym', typ: 'stala', kwota: 400, podstawa: '§ 8 pkt 4a' },
  { id: 'odwolanie-testamentu', grupa: 'Testament i spadek', nazwa: 'Odwołanie testamentu', typ: 'stala', kwota: 50, podstawa: '§ 8 pkt 5' },
  { id: 'odrzucenie-spadku', grupa: 'Testament i spadek', nazwa: 'Odrzucenie lub przyjęcie spadku', typ: 'stala', kwota: 100, podstawa: '§ 8 pkt 9, § 11 ust. 3', naOsobe: true, uwaga: 'Gdy oświadczenie składa kilka osób w jednym akcie, taksę liczy się za każdą z osobna.' },
  { id: 'poswiadczenie-dziedziczenia', grupa: 'Testament i spadek', nazwa: 'Poświadczenie dziedziczenia (protokół + akt)', typ: 'stala', kwota: 400, podstawa: '§ 10a ust. 1 i 3', uwaga: 'Protokół dziedziczenia (200 zł) i akt poświadczenia dziedziczenia (200 zł). Wypisy aktu zwykle dostaje każdy spadkobierca.' },
  { id: 'poswiadczenie-windykacyjne', grupa: 'Testament i spadek', nazwa: 'Poświadczenie dziedziczenia z zapisem windykacyjnym', typ: 'stala', kwota: 500, podstawa: '§ 10a ust. 2 i 3', uwaga: 'Protokół dziedziczenia (200 zł) i akt poświadczenia z zapisem windykacyjnym (300 zł).' },
  { id: 'pelnomocnictwo', grupa: 'Pełnomocnictwo i poświadczenia', nazwa: 'Pełnomocnictwo do jednej czynności', typ: 'stala', kwota: 100, podstawa: '§ 8 pkt 8' },
  { id: 'pelnomocnictwo-ogolne', grupa: 'Pełnomocnictwo i poświadczenia', nazwa: 'Pełnomocnictwo do wielu czynności', typ: 'stala', kwota: 200, podstawa: '§ 8 pkt 8' },
  { id: 'podpis', grupa: 'Pełnomocnictwo i poświadczenia', nazwa: 'Poświadczenie podpisu (pełnomocnictwo, zgoda)', typ: 'stala', kwota: 60, podstawa: '§ 13 pkt 1 lit. b', naOsobe: true, uwaga: 'Stawka za każdy poświadczany podpis.' },
  { id: 'podpis-kwota', grupa: 'Pełnomocnictwo i poświadczenia', nazwa: 'Poświadczenie podpisu na umowie z kwotą', typ: 'podpis', podstawa: '§ 13 pkt 1 lit. a', uwaga: '1/10 pełnej stawki od wartości umowy, najwyżej 500 zł – np. przy umowie sprzedaży udziałów w spółce z o.o. z podpisami poświadczonymi.' },
  { id: 'odpis', grupa: 'Pełnomocnictwo i poświadczenia', nazwa: 'Poświadczenie zgodności odpisu (kopii)', typ: 'strony', podstawa: '§ 13 pkt 2' },
  { id: 'wspolnota', grupa: 'Pełnomocnictwo i poświadczenia', nazwa: 'Protokół zebrania wspólnoty mieszkaniowej', typ: 'stala', kwota: 500, podstawa: '§ 9 ust. 1 pkt 4' },
];

export type IdCzynnosci = string;
export const czynnosc = (id: IdCzynnosci) => CZYNNOSCI.find((c) => c.id === id) ?? CZYNNOSCI[0];

export interface DaneTaksy {
  czynnosc: IdCzynnosci;
  /** wartość przedmiotu – dla czynności liczonych od wartości */
  wartosc?: number;
  /** czynność między osobami z I grupy podatkowej (limit 15 000 zł zamiast 25 000 zł – tylko powyżej 5 mln zł) */
  grupaI?: boolean;
  /** liczba osób – przy oświadczeniach o spadku i poświadczeniach podpisu */
  osoby?: number;
  /** liczba stron dokumentu – przy poświadczeniu odpisu */
  stronDokumentu?: number;
  wypisy?: number;
  stronAktu?: number;
  /** notariusz składa wniosek o wpis w księdze wieczystej (+300 zł taksy i 200 zł opłaty sądowej) */
  wniosekKW?: boolean;
  /** godziny poza kancelarią */
  godzinyPoza?: number;
  /** pora nocna (20–8) lub dzień wolny */
  noc?: boolean;
  /** doliczać VAT 23% */
  vat?: boolean;
}

export interface PozycjaTaksy { nazwa: string; kwota: number; opis?: string; /** etykieta na paragon */ krotko: string }

export interface WynikTaksy {
  /** taksa za samą czynność (netto) */
  taksa: number;
  /** pełna stawka z § 3 przed obniżeniem (dla czynności od wartości) */
  stawkaPelna: number;
  ulamek: number;
  pozycje: PozycjaTaksy[];
  netto: number;
  vat: number;
  /** opłata sądowa za wpis – bez VAT, notariusz pobiera i przekazuje do sądu */
  oplataSadowa: number;
  razem: number;
}

const ULAMKI: Record<number, string> = { 1: 'pełna stawka', 0.5: '½ stawki', 0.25: '¼ stawki' };

export function obliczTakse(x: DaneTaksy): WynikTaksy {
  const c = czynnosc(x.czynnosc);
  const pozycje: PozycjaTaksy[] = [];
  const wartosc = Math.max(0, x.wartosc ?? 0);
  const osoby = Math.max(1, Math.floor(x.osoby ?? 1));
  let taksa = 0, stawkaPelna = 0, ulamek = 1;

  if (c.typ === 'wartosc') {
    stawkaPelna = taksaPelna(wartosc, !!x.grupaI);
    ulamek = c.ulamek;
    taksa = r2(stawkaPelna * ulamek);
    pozycje.push({ nazwa: `Taksa – ${c.nazwa.toLowerCase()}`, krotko: ulamek === 1 ? 'Taksa' : `Taksa (${ulamek === 0.5 ? '½' : '¼'})`, kwota: taksa, opis: `${ULAMKI[ulamek] ?? ulamek} (${c.podstawa})` });
  } else if (c.typ === 'stala') {
    const n = c.naOsobe ? osoby : 1;
    taksa = c.kwota * n;
    pozycje.push({ nazwa: `Taksa – ${c.nazwa.toLowerCase()}`, krotko: n > 1 ? `Taksa (${n} os.)` : 'Taksa', kwota: taksa, opis: n > 1 ? `${n} × ${c.kwota} zł (${c.podstawa})` : c.podstawa });
  } else if (c.typ === 'podpis') {
    stawkaPelna = taksaPelna(wartosc, !!x.grupaI);
    ulamek = 0.1;
    taksa = Math.min(r2(stawkaPelna / 10), 500);
    pozycje.push({ nazwa: 'Taksa – poświadczenie podpisu', krotko: 'Taksa (1/10)', kwota: taksa, opis: `1/10 stawki, maks. 500 zł (${c.podstawa})` });
  } else {
    const s = Math.max(1, Math.ceil(x.stronDokumentu ?? 1));
    taksa = kosztWypisu(s);
    pozycje.push({ nazwa: 'Taksa – poświadczenie odpisu', krotko: `Odpis (${s} str.)`, kwota: taksa, opis: `${s} str. (${c.podstawa})` });
  }

  const ile = Math.max(0, Math.floor(x.wypisy ?? 0));
  if (c.typ !== 'strony' && ile > 0) {
    const strony = Math.max(1, Math.ceil(x.stronAktu ?? 1));
    pozycje.push({ nazwa: 'Wypisy', krotko: `Wypisy ${ile}×${strony} str.`, kwota: kosztWypisu(strony) * ile, opis: `${ile} × ${strony} str. (§ 12)` });
  }
  const kw = c.typ === 'wartosc' && !!c.kw && !!x.wniosekKW;
  if (kw) pozycje.push({ nazwa: 'Wniosek do księgi wieczystej', krotko: 'Wniosek do KW', kwota: WNIOSEK_KW, opis: '§ 15c' });
  const h = Math.max(0, Math.ceil(x.godzinyPoza ?? 0));
  if (h > 0) pozycje.push({ nazwa: 'Czynność poza kancelarią', krotko: `Dojazd ${h} h`, kwota: h * (x.noc ? 200 : 100), opis: `${h} h × ${x.noc ? 200 : 100} zł (§ 17)` });

  const netto = r2(pozycje.reduce((s, p) => s + p.kwota, 0));
  const vat = x.vat === false ? 0 : r2(netto * VAT);
  const oplataSadowa = kw ? OPLATA_WPIS : 0;
  return { taksa, stawkaPelna, ulamek, pozycje, netto, vat, oplataSadowa, razem: r2(netto + vat + oplataSadowa) };
}
