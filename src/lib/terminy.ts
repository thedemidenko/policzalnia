// Terminarz podatkowy: lista terminów roku z podstawą prawną i przesunięciem na dzień roboczy.
import { czySwieto, dzienTygodnia, terminRoboczy } from './kalendarz';

export const ROK = 2027;
export const KATEGORIE = {
  osoba: 'PIT roczny', jdg: 'Własna firma', vat: 'VAT', pracodawca: 'Pracodawca', spolka: 'Spółka (CIT)', najem: 'Najem', majatek: 'Dom i auto', rodzina: 'Rodzina', emeryt: 'Emeryt i rencista',
} as const;
export type Kat = keyof typeof KATEGORIE;
export type Wariant = 'pit-m' | 'pit-k' | 'vat-m' | 'vat-k';
export interface Termin { id: string; ustawowo: string; data: string; tytul: string; opis: string; kat: Kat[]; wariant?: Wariant; podstawa: string; href?: string; czemu?: string }

export const MIES = ['styczeń', 'luty', 'marzec', 'kwiecień', 'maj', 'czerwiec', 'lipiec', 'sierpień', 'wrzesień', 'październik', 'listopad', 'grudzień'];
const MIES_D = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
const KW = ['I', 'II', 'III', 'IV'];
export const DNI = ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota'];
export const dzien = (iso: string) => `${+iso.slice(8)} ${MIES_D[+iso.slice(5, 7) - 1]}`;
export const dzienTyg = (iso: string) => DNI[dzienTygodnia(iso)];
const powod = (iso: string) => { const s = czySwieto(iso); return s ?? dzienTyg(iso); };

export function terminy(rok = ROK): Termin[] {
  const w: Termin[] = [];
  const p = (n: number) => String(n).padStart(2, '0');
  /** sztywno = data, której przepis nie przesuwa (albo przesunięcie jest niepewne) */
  const dodaj = (id: string, md: string, tytul: string, opis: string, kat: Kat[], podstawa: string, o: { href?: string; wariant?: Wariant; sztywno?: boolean } = {}) => {
    const ustawowo = `${rok}-${md}`, data = o.sztywno ? ustawowo : terminRoboczy(ustawowo);
    w.push({ id: `${id}-${md}`, ustawowo, data, tytul, opis, kat, podstawa, href: o.href, wariant: o.wariant, czemu: data !== ustawowo ? powod(ustawowo) : undefined });
  };
  for (let m = 1; m <= 12; m++) {
    const pop = m === 1 ? `grudzień ${rok - 1}` : MIES[m - 2], kwartal = (m - 1) % 3 === 0, kw = KW[((m + 10) % 12) / 3 | 0] + (m === 1 ? ` kwartał ${rok - 1}` : ' kwartał');
    dodaj('zus15', `${p(m)}-15`, `ZUS spółek i innych osób prawnych za ${pop}`, 'Dokumenty rozliczeniowe i składki spółek z o.o., akcyjnych, fundacji, stowarzyszeń i spółdzielni.', ['spolka'], 'art. 47 ust. 1 pkt 3 ustawy systemowej');
    dodaj('zus20', `${p(m)}-20`, `ZUS przedsiębiorców za ${pop}`, 'Składki własne oraz za pracowników i zleceniobiorców – firmy jednoosobowe i spółki osobowe.', ['jdg', 'pracodawca'], 'art. 47 ust. 1 pkt 4 ustawy systemowej', { href: '/firma/skladki-zus/' });
    dodaj('ppk15', `${p(m)}-15`, 'Przekazanie wpłat do PPK', 'Wpłaty pobrane w poprzednim miesiącu.', ['pracodawca'], 'art. 28 ustawy o PPK', { href: '/oszczedzanie/ppk/' });
    dodaj('pit4', `${p(m)}-20`, `Zaliczki PIT od wypłat za ${pop}`, 'Podatek pobrany od pensji, zleceń i dzieł.', ['pracodawca'], 'art. 38 ust. 1 i art. 42 ust. 1 ustawy o PIT');
    dodaj('pitm', `${p(m)}-20`, `Zaliczka PIT albo ryczałt za ${pop}`, 'Skala, liniowy i ryczałt rozliczane co miesiąc.', ['jdg'], 'art. 44 ust. 6 ustawy o PIT, art. 21 ust. 1 ustawy o ryczałcie', { wariant: 'pit-m', href: '/firma/kalkulator-b2b/' });
    if (kwartal) dodaj('pitk', `${p(m)}-20`, `Zaliczka PIT albo ryczałt za ${kw}`, 'Mali podatnicy i zaczynający, którzy rozliczają się co kwartał.', ['jdg'], 'art. 44 ust. 3g ustawy o PIT, art. 21 ust. 1b ustawy o ryczałcie', { wariant: 'pit-k' });
    dodaj('najm', `${p(m)}-20`, `Ryczałt od najmu za ${pop}`, 'Od czynszu otrzymanego w tym miesiącu.', ['najem'], 'art. 21 ust. 1 ustawy o ryczałcie', { wariant: 'pit-m', href: '/poradniki/ryczalt-od-najmu/' });
    if (kwartal) dodaj('najk', `${p(m)}-20`, `Ryczałt od najmu za ${kw}`, 'Gdy ryczałt płacisz co kwartał.', ['najem'], 'art. 21 ust. 1b ustawy o ryczałcie', { wariant: 'pit-k', href: '/poradniki/ryczalt-od-najmu/' });
    dodaj('cit', `${p(m)}-20`, kwartal ? `Zaliczka CIT za ${pop} albo za ${kw}` : `Zaliczka CIT za ${pop}`, 'Spółki rozliczające CIT na zasadach ogólnych.', ['spolka'], 'art. 25 ustawy o CIT');
    dodaj('pfron', `${p(m)}-20`, `PFRON za ${pop}`, 'Deklaracja i wpłata firm z co najmniej 25 etatami i niskim zatrudnieniem osób z niepełnosprawnościami.', ['pracodawca'], 'art. 49 ust. 2 ustawy o rehabilitacji');
    dodaj('jpk', `${p(m)}-25`, `JPK_V7M i VAT za ${pop}`, 'Plik z ewidencją i deklaracją oraz zapłata podatku.', ['vat'], 'art. 99 ust. 1 i art. 103 ust. 1 ustawy o VAT', { wariant: 'vat-m', href: '/firma/kalkulator-vat/' });
    dodaj('jpkk', `${p(m)}-25`, kwartal ? `JPK_V7K z deklaracją i VAT za ${kw}` : `JPK_V7K – sama ewidencja za ${pop}`, kwartal ? 'Ewidencja za ostatni miesiąc, deklaracja za kwartał i zapłata podatku.' : 'Plik wysyła się co miesiąc, podatek płaci po kwartale.', ['vat'], 'art. 99 ust. 2–3 i art. 109 ust. 3b ustawy o VAT', { wariant: 'vat-k' });
    dodaj('vatue', `${p(m)}-25`, `VAT-UE za ${pop}`, 'Tylko przy transakcjach z firmami z Unii.', ['vat'], 'art. 100 ust. 3 ustawy o VAT');
  }
  const r1 = rok - 1;
  dodaj('rtv', '01-25', 'Abonament RTV za cały rok ze zniżką 10%', 'Ostatni dzień najwyższej zniżki przy wpłacie z góry.', ['majatek'], 'rozporządzenie KRRiT', { href: '/poradniki/abonament-rtv/', sztywno: true });
  dodaj('pit11u', '01-31', 'PIT-11, PIT-8C i PIT-R do urzędu', `Informacje za ${r1} r. wysłane elektronicznie.`, ['pracodawca'], 'art. 39 ust. 1 i art. 45ba ustawy o PIT', { href: '/poradniki/pit-11/' });
  dodaj('pit4r', '01-31', 'PIT-4R i PIT-8AR', `Roczne deklaracje płatnika za ${r1} r.`, ['pracodawca'], 'art. 38 ust. 1a i art. 42 ust. 1a ustawy o PIT');
  dodaj('iwa', '01-31', 'ZUS IWA', 'Dane do stopy wypadkowej – gdy w poprzednim roku zgłaszano średnio co najmniej 10 osób.', ['pracodawca'], 'art. 31 ust. 1 ustawy wypadkowej');
  dodaj('mzp', '01-31', 'Zgłoszenie do małego ZUS plus', '31 stycznia to niedziela. Bezpieczniej wysłać zgłoszenie do piątku, 29 stycznia.', ['jdg'], 'art. 18c i art. 36 ustawy systemowej', { href: '/firma/maly-zus-plus/', sztywno: true });
  dodaj('dn1', '01-31', 'DN-1 i pierwsza rata podatku od nieruchomości spółek', 'Deklaracja i rata za styczeń; kolejne raty do 15. dnia miesiąca.', ['spolka'], 'art. 6 ust. 9 ustawy o podatkach i opłatach lokalnych');
  dodaj('w800', '02-01', '800 plus – start wniosków na nowy okres', 'Nowy okres trwa od 1 czerwca.', ['rodzina'], 'ustawa o pomocy państwa w wychowywaniu dzieci', { href: '/poradniki/800-plus/', sztywno: true });
  dodaj('epit', '02-15', 'Start rozliczeń PIT i usługi Twój e-PIT', `Zeznania za ${r1} r. składa się od tego dnia.`, ['osoba', 'jdg', 'najem', 'emeryt'], 'art. 45 ust. 1 ustawy o PIT', { href: '/poradniki/jak-rozliczyc-pit/', sztywno: true });
  dodaj('dt1', '02-15', 'DT-1 i I rata podatku od środków transportowych', 'Ciężarówki od 3,5 t, ciągniki, przyczepy i autobusy.', ['majatek', 'jdg', 'spolka'], 'art. 9 ust. 6 i art. 11 ust. 1 ustawy o podatkach i opłatach lokalnych');
  dodaj('forma', '02-20', 'Wybór formy opodatkowania', 'Gdy pierwszy przychód w roku jest w styczniu. Potem – do 20. dnia po miesiącu pierwszego przychodu.', ['jdg'], 'art. 9a ust. 2 ustawy o PIT, art. 9 ust. 1 ustawy o ryczałcie', { href: '/poradniki/ryczalt-czy-liniowy/' });
  dodaj('pit11p', '02-28', 'PIT-11 i PIT-8C do podatnika', `Informacja za ${r1} r.`, ['pracodawca', 'osoba'], 'art. 39 ust. 1 ustawy o PIT', { href: '/poradniki/pit-11/' });
  dodaj('pit40a', '02-28', 'PIT-40A i PIT-11A z ZUS', 'Rozliczenie roczne emerytów i rencistów.', ['emeryt'], 'art. 34 ust. 7–8 ustawy o PIT', { href: '/poradniki/pit-dla-emeryta/' });
  dodaj('przych', '02-28', 'Rozliczenie przychodu z ZUS', `Zaświadczenie o zarobkach za ${r1} r., gdy dorabiasz przed wiekiem emerytalnym. 28 lutego to niedziela – bezpieczniej do 26 lutego.`, ['emeryt'], 'art. 127 ustawy emerytalnej', { href: '/poradniki/praca-na-emeryturze/', sztywno: true });
  dodaj('ppki', '02-28', 'PPK – informacja o autozapisie', 'Pracodawca informuje osoby, które zrezygnowały z wpłat. 28 lutego to niedziela – bezpieczniej do 26 lutego.', ['pracodawca'], 'art. 23 ust. 5–6 ustawy o PPK', { href: '/poradniki/rezygnacja-z-ppk-czy-warto/', sztywno: true });
  dodaj('ppkr', '03-01', 'PPK – od dziś nowa rezygnacja', 'Wcześniejsze deklaracje rezygnacji przestają działać. Nową składa się od 1 marca.', ['osoba'], 'art. 23 ustawy o PPK', { href: '/poradniki/rezygnacja-z-ppk-czy-warto/', sztywno: true });
  dodaj('walor', '03-01', 'Waloryzacja emerytur i rent', 'Nowe kwoty obowiązują od marca.', ['emeryt'], 'art. 88 ustawy emerytalnej', { href: '/praca/waloryzacja-emerytur/', sztywno: true });
  [['03', 'I'], ['05', 'II'], ['09', 'III'], ['11', 'IV']].forEach(([m, n]) => dodaj('nier', `${m}-15`, `Podatek od nieruchomości – ${n} rata`, n === 'I' ? 'Podatek do 100 zł płaci się w całości teraz.' : 'Rata osób fizycznych za dom, mieszkanie lub działkę.', ['majatek'], 'art. 6 ust. 7 ustawy o podatkach i opłatach lokalnych', { href: '/poradniki/podatek-od-nieruchomosci/' }));
  dodaj('cit8', '03-31', 'CIT-8 i dopłata CIT', 'Gdy rok podatkowy to rok kalendarzowy. CIT-8E składa się w tym samym terminie.', ['spolka'], 'art. 27 ust. 1 i art. 28r ustawy o CIT', { href: '/firma/estonski-cit/' });
  dodaj('spr', '03-31', 'Sporządzenie sprawozdania finansowego', `Sprawozdanie za ${r1} r. podpisane przez zarząd.`, ['spolka'], 'art. 52 ust. 1 ustawy o rachunkowości');
  dodaj('ift2', '03-31', 'IFT-2R', 'Informacja o wypłatach dla zagranicznych firm objętych podatkiem u źródła.', ['spolka'], 'art. 26 ust. 3 ustawy o CIT');
  dodaj('pit', '04-30', 'Zeznania PIT i dopłata podatku', 'PIT-36, PIT-36L, PIT-37, PIT-38, PIT-39 i PIT-28 oraz wskazanie 1,5% dla OPP.', ['osoba', 'jdg', 'najem', 'emeryt'], 'art. 45 ust. 1 ustawy o PIT, art. 21 ust. 2 ustawy o ryczałcie', { href: '/poradniki/jak-rozliczyc-pit/' });
  dodaj('jpkpit', '04-30', 'Księga lub ewidencja przychodów w JPK', `Pierwszy raz za ${r1} r. – czynni podatnicy VAT z miesięcznym JPK_V7M. Pozostali zaczynają od ${rok} r. i wyślą plik w ${rok + 1} r.`, ['jdg'], 'art. 24a ust. 1e ustawy o PIT, art. 15 ust. 12 ustawy o ryczałcie', { href: '/poradniki/pit-36/' });
  dodaj('e800', '04-30', '800 plus – wniosek bez przerwy w wypłatach', 'Złożony do tego dnia daje wypłatę za czerwiec do 30 czerwca.', ['rodzina'], 'ustawa o pomocy państwa w wychowywaniu dzieci', { href: '/poradniki/800-plus/', sztywno: true });
  dodaj('zdr', '05-20', 'Roczne rozliczenie składki zdrowotnej', 'W dokumentach za kwiecień, razem z dopłatą.', ['jdg'], 'art. 81 ust. 2k–2l ustawy o świadczeniach opieki zdrowotnej', { href: '/firma/skladka-zdrowotna/' });
  dodaj('zdrw', '05-30', 'Wniosek o zwrot nadpłaty zdrowotnej', 'Miesiąc od terminu zeznania. Spóźniony wniosek zostaje bez rozpoznania, a nadpłata trafia na konto płatnika.', ['jdg'], 'art. 81 ust. 2n–2qa ustawy o świadczeniach opieki zdrowotnej', { href: '/firma/skladka-zdrowotna/' });
  dodaj('zfss1', '05-31', 'ZFŚS – co najmniej 75% odpisu', 'Przelew na rachunek funduszu socjalnego.', ['pracodawca'], 'art. 6 ust. 2 ustawy o ZFŚS', { href: '/poradniki/swiadczenie-urlopowe/', sztywno: true });
  dodaj('zatw', '06-30', 'Zatwierdzenie sprawozdania finansowego', 'Najpóźniej pół roku po dniu bilansowym.', ['spolka'], 'art. 53 ust. 1 ustawy o rachunkowości');
  dodaj('wakstart', '07-01', 'Start wniosków: Dobry Start, świadczenia rodzinne i alimentacyjne online', 'Dobry Start – do 30 listopada. Wnioski papierowe o świadczenia rodzinne – od 1 sierpnia.', ['rodzina'], 'rozporządzenie o Dobrym Starcie, ustawa o świadczeniach rodzinnych', { href: '/poradniki/dobry-start-300-plus/', sztywno: true });
  dodaj('krs', '07-15', 'Sprawozdanie do KRS', '15 dni od zatwierdzenia – data dla zatwierdzenia 30 czerwca.', ['spolka'], 'art. 69 ust. 1 ustawy o rachunkowości');
  dodaj('jpkkr', '07-31', 'Księgi rachunkowe w JPK', `Za ${r1} r. – podatnicy z miesięcznym JPK_V7M oraz najwięksi i grupy kapitałowe. Rok podatkowy kalendarzowy.`, ['spolka'], 'art. 9 ust. 1c ustawy o CIT, art. 24a ust. 1e ustawy o PIT (Dz.U. 2026 poz. 779)');
  dodaj('transp', '09-15', 'II rata podatku od środków transportowych', 'Rata za drugie półrocze.', ['majatek', 'jdg', 'spolka'], 'art. 11 ust. 1 ustawy o podatkach i opłatach lokalnych');
  dodaj('zfss2', '09-30', 'ZFŚS – reszta odpisu', 'Pozostała część odpisów i zwiększeń.', ['pracodawca'], 'art. 6 ust. 2 ustawy o ZFŚS', { sztywno: true });
  dodaj('swr', '08-31', 'Wniosek rodzinny lub alimentacyjny bez przerwy w wypłacie', 'Fundusz alimentacyjny – wypłata do 31 października, zasiłek rodzinny – do 30 listopada.', ['rodzina'], 'ustawa o świadczeniach rodzinnych, ustawa o pomocy osobom uprawnionym do alimentów', { href: '/poradniki/fundusz-alimentacyjny/', sztywno: true });
  dodaj('tpr', '11-30', 'TPR – ceny transferowe', `Informacja za ${r1} r.`, ['spolka', 'jdg'], 'art. 11t ustawy o CIT, art. 23zf ustawy o PIT');
  dodaj('wak', '11-30', 'Wakacje składkowe – ostatni wniosek w roku', 'Złożony w listopadzie zwalnia z ZUS za grudzień.', ['jdg'], 'art. 17a ustawy systemowej', { href: '/poradniki/wakacje-skladkowe/', sztywno: true });
  dodaj('dobry', '11-30', 'Dobry Start – koniec wniosków', '300 zł na wyprawkę szkolną.', ['rodzina'], 'rozporządzenie o Dobrym Starcie', { href: '/poradniki/dobry-start-300-plus/', sztywno: true });
  dodaj('ikze', '12-31', 'Wpłaty na IKE i IKZE', 'Liczy się wpływ na konto. Wpłatę na IKZE odliczysz w zeznaniu za ten rok.', ['osoba', 'jdg'], 'ustawa o IKE i IKZE', { href: '/oszczedzanie/ikze/', sztywno: true });
  return w.sort((a, b) => a.data.localeCompare(b.data) || a.tytul.localeCompare(b.tytul, 'pl'));
}
export const TERMINY = terminy();

/** wybór terminów na stronę tematyczną i do pliku .ics */
export const WYBORY: Record<string, { nazwa: string; f: (t: Termin) => boolean }> = {
  wszystkie: { nazwa: 'Terminarz podatkowy', f: () => true },
  zus: { nazwa: 'Terminy ZUS', f: (t) => /^(zus|mzp|iwa|zdr|wak-|przych)/.test(t.id) },
  vat: { nazwa: 'Terminy VAT i JPK', f: (t) => t.kat.includes('vat') || /^jpk/.test(t.id) },
  pit: { nazwa: 'Terminy PIT', f: (t) => /^(pit|naj|epit|forma|jpkpit)/.test(t.id) },
  pracodawca: { nazwa: 'Terminy pracodawcy', f: (t) => t.kat.includes('pracodawca') },
};
export const wybor = (k: string) => TERMINY.filter(WYBORY[k].f);
