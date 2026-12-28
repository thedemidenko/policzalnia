// Wzory pism: pola formularza i treść dokumentu. Wszystko liczy się w przeglądarce, dane nie są wysyłane.
import type { Akapit } from './docx';
import { obliczWypowiedzenie, type Probny, type Rodzaj } from './wypowiedzenie';
import { obliczOdsetki, rekompensataEur } from './odsetki';
import { zwrotLiniowy } from './zwrot-prowizji';
import { r2, zl } from './format';
import { dodajDni, dzienTygodnia } from './kalendarz';
import { zakres } from './dni-robocze';
import { dodajMiesiace } from './okresy-miesiace';
import { pracaNaRodzicielskim, sprawdzWniosek } from './urlop-rodzicielski';
import { MACIERZYNSKI, rodzicielskiMaks } from './macierzynski';
import { terminSprostowania, terminWysylki } from './swiadectwo-pracy';
import { koniecNajemca, koniecWlasciciel, type PowodWlasciciela } from './wypowiedzenie-najmu';
import { odsetkiMaksymalne, pozyczkaPcc3 } from './pozyczka';
import type { Relacja } from './pcc';
import { zwrotKaucji, type RodzajNajmu } from './kaucja';
import { zasilekCelowy } from './zasilek-celowy';

export type Dane = Record<string, string>;
export interface Pole { k: string; e: string; typ?: 'text' | 'date' | 'number' | 'textarea' | 'select' | 'checkbox'; opcje?: [string, string][]; p?: string; wart?: string; gdy?: (d: Dane) => boolean; pomoc?: string }
/** Pusty druk w PDF pod /wzory/pdf/<plik>.pdf; `dane` ustawiają wariant, np. pismo właściciela. */
export interface Druk { plik: string; nazwa: string; podpis: string; stopka: string; dane?: Dane; /** opisy pod polami: nadawca i adresat */ pola: [string, string] }
export interface Pismo { slug: string; nazwa: string; plik: string; grupy: [string, Pole[]][]; tresc: (d: Dane) => Akapit[]; uwagi?: (d: Dane) => string[]; druki?: Druk[] }

const KROPKI = '……………………………';
/** Dwie pełne linie do pisania ręcznego (tylko w pustym druku). */
const LINIE = `\n${'…'.repeat(39)}\n${'…'.repeat(39)}`;
const MIES = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
const jestData = (s?: string) => !!s && /^\d{4}-\d\d-\d\d$/.test(s);
export const dataSlownie = (s?: string) => (jestData(s) ? `${+s!.slice(8)} ${MIES[+s!.slice(5, 7) - 1]} ${s!.slice(0, 4)} r.` : KROPKI);
const v = (d: Dane, k: string, pusty = KROPKI) => (d[k] ?? '').trim() || pusty;
const liczba = (s?: string) => { const n = Number((s ?? '').replace(/[\s ]/g, '').replace(',', '.')); return Number.isFinite(n) && n > 0 ? n : 0; };
const kw = (n: number) => (n ? zl(n) : `${KROPKI} zł`);
const miejsce = (d: Dane): Akapit => ({ t: `${v(d, 'miejsc')}, ${dataSlownie(d.data)}`, s: 'prawo' });
const podpis = (opis: string): Akapit => ({ t: `${KROPKI}\n${opis}`, s: 'podpis' });
const GDZIE: Pole[] = [{ k: 'miejsc', e: 'Miejscowość', p: 'Kraków' }, { k: 'data', e: 'Data pisma', typ: 'date' }];
const osoba = (opis = 'Imię i nazwisko'): Pole[] => [{ k: 'kto', e: opis, p: 'Jan Kowalski' }, { k: 'adres', e: 'Adres', p: 'ul. Polna 1, 30-001 Kraków' }];
const bez = (s: string) => s.replace(/[.\s]+$/, '');

const wypowiedzenie: Pismo = {
  slug: 'wypowiedzenie-umowy-o-prace', nazwa: 'Wypowiedzenie umowy o pracę', plik: 'wypowiedzenie-umowy-o-prace',
  druki: [{ plik: 'wypowiedzenie-umowy-o-prace-wzor', pola: ['imię, nazwisko i adres pracownika', 'nazwa i adres pracodawcy'], nazwa: 'Wypowiedzenie umowy o pracę – wzór do wypełnienia', podpis: 'pusty druk PDF', stopka: 'Wypełnij online i policz ostatni dzień umowy:' }],
  grupy: [
    ['Rodzaj pisma', [
      { k: 'tryb', e: 'Jak chcesz odejść?', typ: 'select', opcje: [['wyp', 'za wypowiedzeniem'], ['por', 'za porozumieniem stron']] },
      { k: 'rodzaj', e: 'Umowa', typ: 'select', opcje: [['nieokreslony', 'na czas nieokreślony'], ['okreslony', 'na czas określony'], ['probny', 'na okres próbny']] },
      { k: 'probny', e: 'Długość okresu próbnego', typ: 'select', opcje: [['do2tyg', 'do 2 tygodni'], ['ponad2tyg', 'powyżej 2 tygodni, poniżej 3 miesięcy'], ['3mies', '3 miesiące']], gdy: (d) => d.rodzaj === 'probny' && d.tryb !== 'por' },
    ]],
    ['Ty i pracodawca', [...osoba(), { k: 'prac', e: 'Nazwa pracodawcy', p: 'Firma sp. z o.o.' }, { k: 'pracadr', e: 'Adres pracodawcy', p: 'ul. Długa 5, 30-002 Kraków' }]],
    ['Daty', [
      ...GDZIE,
      { k: 'umowa', e: 'Data zawarcia umowy', typ: 'date' },
      { k: 'start', e: 'Początek pracy w tej firmie', typ: 'date', pomoc: 'Liczy się cały staż u tego pracodawcy, także z wcześniejszych umów.', gdy: (d) => d.tryb !== 'por' && d.rodzaj !== 'probny' },
      { k: 'koniec', e: 'Koniec umowy terminowej', typ: 'date', gdy: (d) => d.tryb !== 'por' && d.rodzaj !== 'nieokreslony' },
      { k: 'dor', e: 'Dzień doręczenia pisma pracodawcy', typ: 'date', gdy: (d) => d.tryb !== 'por' },
      { k: 'rozw', e: 'Proponowany ostatni dzień pracy', typ: 'date', gdy: (d) => d.tryb === 'por' },
    ]],
    ['Dodatki', [
      { k: 'zwol', e: 'Proszę o zwolnienie z obowiązku pracy w okresie wypowiedzenia', typ: 'checkbox', gdy: (d) => d.tryb !== 'por' },
      { k: 'urlop', e: 'Chcę wykorzystać zaległy i bieżący urlop', typ: 'checkbox' },
    ]],
  ],
  tresc: (d) => {
    const por = d.tryb === 'por', w = wynikWyp(d);
    const umowa = `umowę o pracę zawartą ${dataSlownie(d.umowa) === KROPKI ? `dnia ${KROPKI}` : `dnia ${dataSlownie(d.umowa)}`} na ${d._druk ? 'czas nieokreślony / czas określony / okres próbny*' : d.rodzaj === 'probny' ? 'okres próbny' : d.rodzaj === 'okreslony' ? 'czas określony' : 'czas nieokreślony'}`;
    const l: Akapit[] = [miejsce(d), { t: `${v(d, 'kto')}\n${v(d, 'adres')}`, s: 'tekst' }, { t: `${v(d, 'prac')}\n${v(d, 'pracadr')}`, s: 'adresat', b: true }, { t: por ? 'Propozycja rozwiązania umowy o pracę za porozumieniem stron' : 'Wypowiedzenie umowy o pracę', s: 'tytul' }];
    if (por) l.push({ t: `Na podstawie art. 30 § 1 pkt 1 Kodeksu pracy proponuję rozwiązać ${umowa} pomiędzy mną a ${v(d, 'prac')}, na mocy porozumienia stron, z dniem ${dataSlownie(d.rozw)}` });
    else l.push({ t: `Na podstawie art. 30 § 1 pkt 2 Kodeksu pracy wypowiadam ${umowa} pomiędzy mną a ${v(d, 'prac')}, z zachowaniem ${w ? `okresu wypowiedzenia wynoszącego ${w.nazwa}` : `okresu wypowiedzenia wynoszącego ${KROPKI}`}. Umowa rozwiąże się z dniem ${w ? dataSlownie(w.rozwiazanie) : KROPKI}` });
    if (d.zwol && !por) l.push({ t: 'Proszę o zwolnienie mnie z obowiązku świadczenia pracy do końca okresu wypowiedzenia, z zachowaniem prawa do wynagrodzenia (art. 36² Kodeksu pracy).' });
    if (d.urlop) l.push({ t: `Proszę o udzielenie mi przed rozwiązaniem umowy należnego urlopu wypoczynkowego.` });
    l.push(podpis('podpis pracownika'));
    l.push({ t: por ? `Wyrażam zgodę na rozwiązanie umowy na powyższych warunkach.\n\n${KROPKI}\ndata i podpis pracodawcy` : `Potwierdzam otrzymanie pisma.\n\n${KROPKI}\ndata i podpis pracodawcy` });
    if (d._druk) l.push({ t: '* niepotrzebne skreślić', s: 'maly' });
    return l;
  },
  uwagi: (d) => {
    if (d.tryb === 'por') return ['Porozumienie działa dopiero po zgodzie pracodawcy. Bez niej umowa trwa dalej.'];
    const w = wynikWyp(d);
    if (!w) return [];
    const u = [`Okres wypowiedzenia: ${w.nazwa}. Ostatni dzień umowy: ${dataSlownie(w.rozwiazanie)}`];
    if (w.wydluzony) u.push('W trakcie wypowiedzenia przekroczysz próg stażu, dlatego okres jest dłuższy.');
    if (w.wczesniejKoniecUmowy) u.push('Umowa terminowa skończy się wcześniej niż okres wypowiedzenia.');
    return u;
  },
};
export function wynikWyp(d: Dane) {
  const rodzaj = (d.rodzaj || 'nieokreslony') as Rodzaj;
  if (!jestData(d.dor) || (rodzaj !== 'probny' && !jestData(d.start)) || (jestData(d.start) && d.start > d.dor)) return null;
  return obliczWypowiedzenie({ rodzaj, start: jestData(d.start) ? d.start : d.dor, doreczenie: d.dor, kto: 'pracownik', probny: (d.probny || 'do2tyg') as Probny, koniecUmowy: jestData(d.koniec) && rodzaj !== 'nieokreslony' ? d.koniec : undefined });
}

const ppk: Pismo = {
  slug: 'rezygnacja-z-ppk', nazwa: 'Rezygnacja z PPK', plik: 'rezygnacja-z-ppk',
  grupy: [
    ['Uczestnik PPK', [{ k: 'imie', e: 'Imię (imiona)', p: 'JAN' }, { k: 'nazw', e: 'Nazwisko', p: 'KOWALSKI' }, { k: 'pesel', e: 'PESEL', pomoc: 'Bez numeru PESEL – data urodzenia.' }, { k: 'dok', e: 'Numer dokumentu', pomoc: 'Tylko przy braku polskiego obywatelstwa.' }]],
    ['Podmiot zatrudniający', [{ k: 'prac', e: 'Nazwa pracodawcy lub zleceniodawcy', p: 'FIRMA SP. Z O.O.' }, { k: 'data', e: 'Data podpisania', typ: 'date' }]],
  ],
  tresc: (d) => {
    const W = (k: string) => v(d, k).toLocaleUpperCase('pl');
    return [
      { t: 'DEKLARACJA O REZYGNACJI Z DOKONYWANIA WPŁAT\nDO PRACOWNICZYCH PLANÓW KAPITAŁOWYCH (PPK)', s: 'tytul' },
      { t: 'Deklarację należy wypełnić wielkimi literami.\nDeklarację składa się podmiotowi zatrudniającemu1).', s: 'srodek' },
      { t: '1. Dane dotyczące uczestnika PPK', s: 'sekcja' },
      { t: `Imię (imiona): ${W('imie')}\nNazwisko: ${W('nazw')}\nNumer PESEL, a w przypadku osób nieposiadających numeru PESEL data urodzenia: ${W('pesel')}\nSeria i numer dowodu osobistego lub numer paszportu albo innego dokumentu potwierdzającego tożsamość w przypadku osób nieposiadających obywatelstwa polskiego: ${d.dok?.trim() ? W('dok') : '–'}` },
      { t: '2. Nazwa podmiotu zatrudniającego', s: 'sekcja' }, { t: W('prac') },
      { t: '3. Oświadczenie uczestnika PPK', s: 'sekcja' },
      { t: 'Oświadczam, że rezygnuję z dokonywania wpłat do PPK oraz posiadam wiedzę o konsekwencjach złożenia niniejszej deklaracji, w tym:' },
      { t: '1) nieotrzymania wpłaty powitalnej w wysokości 250 zł, należnej uczestnikom PPK (dotyczy uczestnika PPK, który nie nabył uprawnienia do wpłaty powitalnej przed złożeniem deklaracji);', s: 'punkt' },
      { t: '2) nieotrzymywania dopłat rocznych do PPK w wysokości 240 zł, należnych uczestnikom PPK po spełnieniu warunków określonych w art. 32 ustawy z dnia 4 października 2018 r. o pracowniczych planach kapitałowych (Dz. U. z 2023 r. poz. 46, z późn. zm.);', s: 'punkt' },
      { t: '3) nieotrzymywania wpłat podstawowych finansowanych przez podmiot zatrudniający w wysokości 1,5% wynagrodzenia.', s: 'punkt' },
      { t: `${jestData(d.data) ? dataSlownie(d.data) : ''}\n${KROPKI}\ndata i podpis uczestnika PPK`, s: 'podpis' },
      { t: `${KROPKI}\ndata złożenia deklaracji podmiotowi zatrudniającemu` },
      { t: '1) Podmiot zatrudniający oznacza:\na) pracodawcę, o którym mowa w art. 3 ustawy z dnia 26 czerwca 1974 r. – Kodeks pracy (Dz. U. z 2023 r. poz. 1465) – w stosunku do osób zatrudnionych, o których mowa w art. 2 ust. 1 pkt 18 lit. a ustawy z dnia 4 października 2018 r. o pracowniczych planach kapitałowych (Dz. U. z 2023 r. poz. 46, z późn. zm.), jeżeli posiada NIP lub REGON,\nb) nakładcę – w stosunku do osób zatrudnionych, o których mowa w art. 2 ust. 1 pkt 18 lit. b ustawy z dnia 4 października 2018 r. o pracowniczych planach kapitałowych,\nc) rolnicze spółdzielnie produkcyjne lub spółdzielnie kółek rolniczych – w stosunku do osób zatrudnionych, o których mowa w art. 2 ust. 1 pkt 18 lit. c ustawy z dnia 4 października 2018 r. o pracowniczych planach kapitałowych,\nd) zleceniodawcę – w stosunku do osób zatrudnionych, o których mowa w art. 2 ust. 1 pkt 18 lit. d ustawy z dnia 4 października 2018 r. o pracowniczych planach kapitałowych, jeżeli posiada numer NIP lub REGON,\ne) podmiot, w którym działa rada nadzorcza – w stosunku do osób zatrudnionych, o których mowa w art. 2 ust. 1 pkt 18 lit. e ustawy z dnia 4 października 2018 r. o pracowniczych planach kapitałowych,\nf) płatnika – jeżeli pracodawca, o którym mowa w lit. a, lub zleceniodawca, o którym mowa w lit. d, nie posiada NIP lub REGON.', s: 'maly' },
    ];
  },
  uwagi: (d) => (jestData(d.data) && d.data >= '2026-12-01' && d.data < '2027-03-01' ? ['Deklaracja złożona przed 1 marca 2027 r. przestanie działać przy autozapisie. Żeby nie płacić dalej, złóż ją ponownie od 1 marca.'] : []),
};

const CZYNY: Record<string, [string, (o: string, k: string) => string, string]> = {
  zeznanie: ['niezłożenie zeznania PIT w terminie', (o) => `zeznanie podatkowe ${o} nie zostało przeze mnie złożone w ustawowym terminie`, 'PIT-37 za 2025 r.'],
  jpk: ['niewysłanie JPK_V7 w terminie', (o) => `plik JPK_V7 ${o} nie został przeze mnie przesłany w ustawowym terminie`, 'za październik 2026 r.'],
  wplata: ['niezapłacenie podatku w terminie', (o, k) => `podatek ${o}${k} nie został przeze mnie zapłacony w ustawowym terminie`, 'PIT za wrzesień 2026 r.'],
  inne: ['inny czyn', (o) => o, 'zeznanie SD-3 o darowiźnie z 5 maja 2026 r. nie zostało złożone'],
};
const zal: Pismo = {
  slug: 'czynny-zal', nazwa: 'Czynny żal', plik: 'czynny-zal',
  grupy: [
    ['Ty i urząd', [...osoba('Imię i nazwisko lub firma'), { k: 'nip', e: 'PESEL lub NIP' }, { k: 'us', e: 'Urząd skarbowy', p: 'Kraków-Podgórze' }, ...GDZIE]],
    ['Co się stało?', [
      { k: 'czyn', e: 'Czego dotyczy pismo?', typ: 'select', opcje: Object.entries(CZYNY).map(([k, x]) => [k, x[0]]) },
      { k: 'opis', e: 'Co dokładnie?', p: 'PIT-37 za 2025 r.', pomoc: 'Druk i okres, a przy innym czynie – pełny opis zdaniem.' },
      { k: 'termin', e: 'Termin minął', typ: 'date' },
      { k: 'kwota', e: 'Kwota niezapłaconego podatku (zł)', typ: 'number', pomoc: 'Puste, gdy nie było nic do zapłaty.' },
      { k: 'powod', e: 'Dlaczego doszło do opóźnienia?', typ: 'textarea', p: 'Choroba i pobyt w szpitalu od 20 kwietnia do 10 maja 2026 r.' },
      { k: 'inni', e: 'Osoby współdziałające', p: 'puste = nikt', pomoc: 'Przepis wymaga ich ujawnienia.' },
    ]],
    ['Naprawienie', [
      { k: 'zloz', e: 'Zaległy dokument', typ: 'select', opcje: [['teraz', 'składam razem z pismem'], ['byl', 'został już złożony'], ['brak', 'nie dotyczy']] },
      { k: 'zlozdata', e: 'Dzień złożenia', typ: 'date', gdy: (d) => d.zloz === 'byl' },
      { k: 'zapl', e: 'Podatek z odsetkami', typ: 'select', opcje: [['tak', 'zapłacony'], ['nie', 'zapłacę w terminie wyznaczonym przez urząd'], ['brak', 'nie było nic do zapłaty']] },
      { k: 'zapldata', e: 'Dzień zapłaty', typ: 'date', gdy: (d) => (d.zapl || 'tak') === 'tak' },
    ]],
  ],
  tresc: (d) => {
    const c = CZYNY[d.czyn || 'zeznanie'], k = liczba(d.kwota), l: Akapit[] = [miejsce(d), { t: `${v(d, 'kto')}\n${v(d, 'adres')}\nPESEL/NIP: ${v(d, 'nip')}` }, { t: `Naczelnik Urzędu Skarbowego\n${v(d, 'us')}`, s: 'adresat', b: true }, { t: 'Zawiadomienie o popełnieniu czynu zabronionego\n(czynny żal)', s: 'tytul' }];
    l.push({ t: `Na podstawie art. 16 § 1 Kodeksu karnego skarbowego zawiadamiam, że ${c[1](bez(v(d, 'opis')), k ? ` w kwocie ${kw(k)}` : '')}. Termin upłynął ${jestData(d.termin) ? `dnia ${dataSlownie(d.termin)}` : `dnia ${KROPKI}.`}` });
    if (d.czyn !== 'wplata' && k) l.push({ t: `Kwota niezapłaconego w terminie podatku wynosi ${kw(k)}.` });
    l.push({ t: `Okoliczności czynu: ${bez(v(d, 'powod'))}.` });
    l.push({ t: d.inni?.trim() ? `W popełnieniu czynu współdziałały następujące osoby: ${bez(d.inni)}.` : 'W popełnieniu czynu nie współdziałały ze mną inne osoby.' });
    if ((d.zloz || 'teraz') === 'teraz') l.push({ t: 'Zaległy dokument składam razem z tym zawiadomieniem.' });
    if (d.zloz === 'byl') l.push({ t: `Zaległy dokument został złożony dnia ${dataSlownie(d.zlozdata)}` });
    const z = d.zapl || 'tak';
    l.push({ t: z === 'tak' ? `Należność wraz z odsetkami za zwłokę została zapłacona dnia ${dataSlownie(d.zapldata)}` : z === 'nie' ? 'Należność wraz z odsetkami za zwłokę zapłacę w całości w terminie wyznaczonym przez organ.' : 'Opisany czyn nie spowodował uszczuplenia należności publicznoprawnej.' });
    l.push({ t: 'Proszę o niepociąganie mnie do odpowiedzialności za opisany czyn.' }, podpis('podpis'));
    if (z === 'tak') l.push({ t: 'Załącznik: potwierdzenie zapłaty.', s: 'maly' });
    return l;
  },
  uwagi: (d) => ((d.zapl || 'tak') === 'brak' && liczba(d.kwota) ? ['Podana jest kwota podatku, a zaznaczono brak należności do zapłaty.'] : []),
};

export function harmonogram(kwota: number, n: number, od: string): { data: string; kwota: number }[] {
  if (!kwota || n < 1 || !jestData(od)) return [];
  const rata = Math.floor((kwota * 100) / n) / 100, [r, m, dz] = od.split('-').map(Number);
  return Array.from({ length: n }, (_, i) => {
    const t = r * 12 + m - 1 + i, R = Math.floor(t / 12), M = (t % 12) + 1, D = Math.min(dz, new Date(Date.UTC(R, M, 0)).getUTCDate());
    return { data: `${R}-${String(M).padStart(2, '0')}-${String(D).padStart(2, '0')}`, kwota: i === n - 1 ? r2(kwota - rata * (n - 1)) : rata };
  });
}
const raty: Pismo = {
  slug: 'wniosek-o-raty-podatku', nazwa: 'Wniosek o raty podatku', plik: 'wniosek-o-raty-podatku',
  grupy: [
    ['Ty i urząd', [...osoba('Imię i nazwisko lub firma'), { k: 'nip', e: 'PESEL lub NIP' }, { k: 'tel', e: 'Telefon (nieobowiązkowo)' }, { k: 'us', e: 'Urząd skarbowy', p: 'Kraków-Podgórze' }, ...GDZIE]],
    ['Podatek', [
      { k: 'stan', e: 'Czy termin zapłaty minął?', typ: 'select', opcje: [['tak', 'tak, to zaległość'], ['nie', 'nie, jeszcze trwa']] },
      { k: 'podatek', e: 'Jaki podatek i za jaki okres?', p: 'podatek dochodowy z PIT-36 za 2026 r.' },
      { k: 'kwota', e: 'Kwota podatku (zł)', typ: 'number' },
      { k: 'termin', e: 'Termin zapłaty', typ: 'date' },
    ]],
    ['Propozycja rat', [{ k: 'n', e: 'Liczba rat', typ: 'number', wart: '6' }, { k: 'od', e: 'Termin pierwszej raty', typ: 'date' }]],
    ['Uzasadnienie', [
      { k: 'powod', e: 'Dlaczego nie możesz zapłacić od razu?', typ: 'textarea', p: 'utrata głównego klienta w styczniu 2027 r. i spadek przychodu o połowę' },
      { k: 'skutek', e: 'Co by się stało przy zapłacie całości?', typ: 'textarea', p: 'zabrakłoby pieniędzy na czynsz i leki' },
      { k: 'splata', e: 'Z czego spłacisz raty?', typ: 'textarea', p: 'z wynagrodzenia 6000 zł na rękę miesięcznie' },
      { k: 'firma', e: 'Prowadzisz działalność?', typ: 'select', opcje: [['nie', 'nie'], ['minimis', 'tak – proszę o pomoc de minimis'], ['bezpom', 'tak – ulga niebędąca pomocą publiczną']] },
      { k: 'zal', e: 'Załączniki', p: 'wyciąg z konta, umowa kredytu, faktury za leki' },
    ]],
  ],
  tresc: (d) => {
    const k = liczba(d.kwota), n = Math.min(60, Math.floor(liczba(d.n) || 0)), zaleg = (d.stan || 'tak') === 'tak', h = harmonogram(k, n, d.od);
    const l: Akapit[] = [miejsce(d), { t: `${v(d, 'kto')}\n${v(d, 'adres')}\nPESEL/NIP: ${v(d, 'nip')}${d.tel?.trim() ? `\ntel. ${d.tel.trim()}` : ''}` }, { t: `Naczelnik Urzędu Skarbowego\n${v(d, 'us')}`, s: 'adresat', b: true }, { t: zaleg ? 'Wniosek o rozłożenie na raty zaległości podatkowej' : 'Wniosek o rozłożenie na raty zapłaty podatku', s: 'tytul' }];
    l.push({ t: `Na podstawie art. 67a § 1 pkt ${zaleg ? 2 : 1} Ordynacji podatkowej wnoszę o rozłożenie na ${n || KROPKI} ${n === 1 ? 'ratę' : n % 10 >= 2 && n % 10 <= 4 && !(n % 100 >= 12 && n % 100 <= 14) ? 'raty' : 'rat'} ${zaleg ? 'zaległości podatkowej' : 'zapłaty podatku'}: ${bez(v(d, 'podatek'))}, w kwocie ${kw(k)}${zaleg ? ' wraz z odsetkami za zwłokę' : ''}. Termin płatności ${zaleg ? 'upłynął' : 'upływa'} dnia ${jestData(d.termin) ? dataSlownie(d.termin) : `${KROPKI}.`}` });
    l.push({ t: 'Proponowane raty', s: 'sekcja' });
    if (h.length) { h.forEach((x, i) => l.push({ t: `${i + 1}) ${kw(x.kwota)} – do ${dataSlownie(x.data)}`, s: 'punkt' })); if (zaleg) l.push({ t: 'Odsetki za zwłokę proszę doliczyć proporcjonalnie do rat.' }); } else l.push({ t: `${KROPKI}${KROPKI}${KROPKI}` });
    l.push({ t: 'Uzasadnienie', s: 'sekcja' }, { t: `Nie mogę zapłacić całej kwoty jednorazowo. Przyczyna: ${bez(v(d, 'powod'))}.` }, { t: `Skutki jednorazowej zapłaty: ${bez(v(d, 'skutek'))}.` }, { t: `Źródło spłaty rat: ${bez(v(d, 'splata'))}. Pozwoli to zapłacić podatek w całości, bez egzekucji i jej kosztów.` }, { t: 'Opisane okoliczności stanowią ważny interes podatnika w rozumieniu art. 67a § 1 Ordynacji podatkowej.' });
    if (d.firma === 'minimis') l.push({ t: 'Prowadzę działalność gospodarczą. Wnoszę o udzielenie ulgi jako pomocy de minimis (art. 67b § 1 pkt 2 Ordynacji podatkowej). Załączam wymagane informacje o otrzymanej pomocy.' });
    if (d.firma === 'bezpom') l.push({ t: 'Prowadzę działalność gospodarczą. Wnoszę o udzielenie ulgi, która nie stanowi pomocy publicznej (art. 67b § 1 pkt 1 Ordynacji podatkowej).' });
    l.push(podpis('podpis'));
    if (d.zal?.trim()) l.push({ t: `Załączniki: ${bez(d.zal)}.`, s: 'maly' });
    return l;
  },
  uwagi: (d) => {
    const h = harmonogram(liczba(d.kwota), Math.min(60, Math.floor(liczba(d.n) || 0)), d.od);
    return h.length ? [`Rata: ${zl(h[0].kwota)}. Do tego dojdzie opłata prolongacyjna, a przy zaległości także odsetki.`] : [];
  },
};

export function sumaWezwania(d: Dane) {
  const k = liczba(d.kwota), r = d.ods || 'opoznienie';
  let o = 0;
  if (k && r !== 'nie' && jestData(d.termin) && jestData(d.data) && d.data > d.termin) o = obliczOdsetki(k, d.termin, d.data, r as 'opoznienie' | 'handlowe').odsetki;
  return { k, o: r2(o), razem: r2(k + o) };
}
const wezwanie: Pismo = {
  slug: 'wezwanie-do-zaplaty', nazwa: 'Wezwanie do zapłaty', plik: 'wezwanie-do-zaplaty',
  druki: [{ plik: 'wezwanie-do-zaplaty-wzor', pola: ['wierzyciel: imię, nazwisko lub nazwa i adres', 'dłużnik: imię, nazwisko lub nazwa i adres'], nazwa: 'Wezwanie do zapłaty – wzór do wypełnienia', podpis: 'pusty druk PDF', stopka: 'Wypełnij online i policz odsetki:' }],
  grupy: [
    ['Kto kogo wzywa?', [{ k: 'kto', e: 'Wierzyciel (ty)', p: 'Jan Kowalski' }, { k: 'adres', e: 'Adres wierzyciela' }, { k: 'dl', e: 'Dłużnik', p: 'Firma sp. z o.o.' }, { k: 'dladr', e: 'Adres dłużnika' }, ...GDZIE]],
    ['Dług', [
      { k: 'tytul', e: 'Za co?', p: 'faktura nr 12/2026 z 1 października 2026 r.' },
      { k: 'kwota', e: 'Kwota główna (zł)', typ: 'number' },
      { k: 'termin', e: 'Termin zapłaty minął', typ: 'date' },
      { k: 'ods', e: 'Odsetki', typ: 'select', opcje: [['opoznienie', 'ustawowe za opóźnienie'], ['handlowe', 'w transakcjach handlowych (firma – firma)'], ['nie', 'bez odsetek']], pomoc: 'Liczymy je do daty pisma.' },
      { k: 'euro', e: 'Doliczam rekompensatę 40, 70 lub 100 euro', typ: 'checkbox', gdy: (d) => d.ods === 'handlowe' },
    ]],
    ['Zapłata', [{ k: 'dni', e: 'Dni na zapłatę od otrzymania', typ: 'number', wart: '7' }, { k: 'konto', e: 'Numer rachunku' }, { k: 'ostatnie', e: 'To ostateczne wezwanie przed sądem', typ: 'checkbox' }]],
  ],
  tresc: (d) => {
    const s = sumaWezwania(d), hand = d.ods === 'handlowe', dni = Math.floor(liczba(d.dni)) || 7;
    const l: Akapit[] = [miejsce(d), { t: `${v(d, 'kto')}\n${v(d, 'adres')}` }, { t: `${v(d, 'dl')}\n${v(d, 'dladr')}`, s: 'adresat', b: true }, { t: d.ostatnie ? 'Ostateczne przedsądowe wezwanie do zapłaty' : 'Wezwanie do zapłaty', s: 'tytul' }];
    l.push({ t: `Wzywam do zapłaty kwoty ${kw(s.razem)} w terminie ${d._druk ? '…………' : dni} dni od dnia otrzymania tego wezwania.` });
    l.push({ t: 'Na kwotę składają się:' }, { t: `– należność główna: ${kw(s.k)}, z tytułu: ${bez(v(d, 'tytul'))}, wymagalna od następnego dnia po ${jestData(d.termin) ? dataSlownie(d.termin) : KROPKI}`, s: 'punkt' });
    if (d.ods !== 'nie') l.push({ t: `– odsetki ustawowe za opóźnienie${hand ? ' w transakcjach handlowych' : ''} naliczone do ${jestData(d.data) ? dataSlownie(d.data) : KROPKI}: ${s.o ? zl(s.o) : `${KROPKI} zł`}`, s: 'punkt' });
    if (d.ods !== 'nie') l.push({ t: `Od następnego dnia do dnia zapłaty należą się dalsze odsetki od należności głównej (${hand ? 'art. 7 ustawy o przeciwdziałaniu nadmiernym opóźnieniom w transakcjach handlowych' : 'art. 481 Kodeksu cywilnego'}).` });
    if (hand && d.euro) l.push({ t: `Niezależnie od powyższego wzywam do zapłaty równowartości ${s.k ? rekompensataEur(s.k) : KROPKI} euro tytułem rekompensaty za koszty odzyskiwania należności (art. 10 ust. 1 powołanej ustawy), przeliczonej po średnim kursie NBP z ostatniego dnia roboczego miesiąca poprzedzającego miesiąc, w którym świadczenie stało się wymagalne.` });
    l.push({ t: `Wpłaty proszę dokonać na rachunek: ${v(d, 'konto')}.` });
    l.push({ t: `W razie braku zapłaty sprawa zostanie skierowana na drogę sądową bez kolejnego wezwania, co narazi Państwa na dodatkowe koszty postępowania sądowego i egzekucyjnego. Wezwanie stanowi próbę pozasądowego rozwiązania sporu (art. 187 § 1 pkt 3 Kodeksu postępowania cywilnego).` });
    l.push({ t: 'Jeżeli należność została już zapłacona, proszę o przesłanie potwierdzenia.' }, podpis('podpis wierzyciela'));
    return l;
  },
  uwagi: (d) => { const s = sumaWezwania(d); return s.o ? [`Odsetki do daty pisma: ${zl(s.o)}. Razem: ${zl(s.razem)}.`] : []; },
};

const kosztyKredytu = (d: Dane) => r2(liczba(d.prow) + liczba(d.ubez) + liczba(d.inne));
const prowizja: Pismo = {
  slug: 'wniosek-o-zwrot-prowizji', nazwa: 'Wniosek o zwrot prowizji', plik: 'wniosek-o-zwrot-prowizji',
  grupy: [
    ['Ty i bank', [...osoba(), { k: 'bank', e: 'Bank lub firma pożyczkowa', p: 'Bank S.A.' }, { k: 'bankadr', e: 'Adres banku' }, ...GDZIE]],
    ['Umowa', [{ k: 'nr', e: 'Numer umowy' }, { k: 'od', e: 'Data zawarcia umowy', typ: 'date' }, { k: 'koniec', e: 'Planowany koniec spłaty', typ: 'date' }, { k: 'splata', e: 'Dzień wcześniejszej spłaty', typ: 'date' }]],
    ['Koszty zapłacone lub skredytowane', [{ k: 'prow', e: 'Prowizja (zł)', typ: 'number' }, { k: 'ubez', e: 'Ubezpieczenie za cały okres (zł)', typ: 'number', pomoc: 'Wpisz tylko opłacone z góry.' }, { k: 'inne', e: 'Inne opłaty (zł)', typ: 'number' }]],
    ['Zwrot', [{ k: 'jest', e: 'Bank oddał już (zł)', typ: 'number' }, { k: 'konto', e: 'Numer rachunku' }]],
  ],
  tresc: (d) => {
    const k = kosztyKredytu(d), w = zwrotLiniowy(k, d.od, d.koniec, d.splata), jest = liczba(d.jest), nal = w ? Math.max(0, r2(w.zwrot - jest)) : 0;
    const l: Akapit[] = [miejsce(d), { t: `${v(d, 'kto')}\n${v(d, 'adres')}` }, { t: `${v(d, 'bank')}\n${v(d, 'bankadr')}`, s: 'adresat', b: true }, { t: 'Reklamacja\nWniosek o zwrot kosztów po wcześniejszej spłacie kredytu', s: 'tytul' }];
    l.push({ t: `Dotyczy umowy kredytu konsumenckiego nr ${v(d, 'nr')}, zawartej dnia ${jestData(d.od) ? dataSlownie(d.od) : `${KROPKI}.`} Termin spłaty wynikający z umowy: ${jestData(d.koniec) ? dataSlownie(d.koniec) : `${KROPKI}.`} Kredyt został spłacony w całości dnia ${jestData(d.splata) ? dataSlownie(d.splata) : `${KROPKI}.`}` });
    l.push({ t: `Na podstawie art. 49 ust. 1 ustawy z dnia 12 maja 2011 r. o kredycie konsumenckim wnoszę o zwrot kosztów za okres, o który skrócono umowę, w kwocie ${kw(nal)}.` });
    l.push({ t: 'Wyliczenie', s: 'sekcja' }, { t: `– koszty pobrane z góry: prowizja ${kw(liczba(d.prow))}${liczba(d.ubez) ? `, ubezpieczenie ${zl(liczba(d.ubez))}` : ''}${liczba(d.inne) ? `, inne opłaty ${zl(liczba(d.inne))}` : ''}${k > liczba(d.prow) && liczba(d.prow) ? `, razem ${zl(k)}` : ''},`, s: 'punkt' });
    l.push({ t: `– okres umowy: ${w ? w.dniUmowy : KROPKI} dni, okres skrócenia: ${w ? w.dniSkrocenia : KROPKI} dni,`, s: 'punkt' }, { t: `– należny zwrot: ${kw(k)} : ${w ? w.dniUmowy : KROPKI} × ${w ? w.dniSkrocenia : KROPKI} = ${kw(w?.zwrot ?? 0)}${jest ? `, pomniejszony o już zwrócone ${zl(jest)}` : ''}.`, s: 'punkt' });
    l.push({ t: 'Uzasadnienie', s: 'sekcja' }, { t: 'Zgodnie z uchwałą Sądu Najwyższego z 12 grudnia 2019 r. (III CZP 45/19) obniżenie całkowitego kosztu kredytu obejmuje także prowizję. Wyrok TSUE z 19 listopada 2026 r. (C-239/25 i C-355/25) nie wyłącza tego prawa samoczynnie. Jeżeli Państwa zdaniem część kosztów nie zależy od czasu trwania umowy, proszę wskazać, które to koszty i w jakim dokumencie ich podział został mi podany przed zawarciem umowy.' });
    l.push({ t: `Kwotę proszę przelać na rachunek: ${v(d, 'konto')}. O odpowiedź proszę w terminie 30 dni od otrzymania reklamacji.` }, podpis('podpis kredytobiorcy'));
    return l;
  },
  uwagi: (d) => {
    const k = kosztyKredytu(d), w = zwrotLiniowy(k, d.od, d.koniec, d.splata);
    if (w) { const n = Math.max(0, r2(w.zwrot - liczba(d.jest))); return [n ? `Wniosek o ${zl(n)}. Umowa skrócona o ${w.dniSkrocenia} z ${w.dniUmowy} dni.` : 'Bank oddał już co najmniej tyle, ile wynika z wyliczenia.']; }
    return k && jestData(d.od) && jestData(d.koniec) && jestData(d.splata) ? ['Spłata musi wypadać między zawarciem umowy a jej planowanym końcem.'] : [];
  },
};

/** Ile zostaje na tę ratę: dochód − wydatki − raty innych kredytów. */
export const nadwyzka = (d: Dane) => r2(liczba(d.dochod) - liczba(d.wydatki) - liczba(d.inne));
const restr: Pismo = {
  slug: 'wniosek-o-restrukturyzacje-kredytu', nazwa: 'Wniosek o restrukturyzację kredytu', plik: 'wniosek-o-restrukturyzacje-kredytu',
  grupy: [
    ['Ty i bank', [...osoba(), { k: 'bank', e: 'Bank', p: 'Bank S.A.' }, { k: 'bankadr', e: 'Adres banku' }, ...GDZIE]],
    ['Kredyt', [
      { k: 'rodzaj', e: 'Rodzaj kredytu', typ: 'select', opcje: [['hipoteczny', 'hipoteczny'], ['gotowkowy', 'gotówkowy, ratalny, karta lub limit']] },
      { k: 'nr', e: 'Numer umowy' }, { k: 'od', e: 'Data zawarcia umowy', typ: 'date' },
      { k: 'raty', e: 'Obecna rata miesięczna (zł)', typ: 'number' }, { k: 'zal', e: 'Zaległość (zł)', typ: 'number', pomoc: 'Puste pole oznacza brak zaległości.' },
      { k: 'wezw', e: 'Dzień otrzymania wezwania do zapłaty', typ: 'date', pomoc: 'Wpisz, jeśli bank już wysłał wezwanie.' },
    ]],
    ['Budżet domowy', [
      { k: 'osob', e: 'Liczba osób w gospodarstwie', typ: 'number' }, { k: 'dochod', e: 'Dochód netto gospodarstwa miesięcznie (zł)', typ: 'number' },
      { k: 'wydatki', e: 'Wydatki na utrzymanie miesięcznie (zł)', typ: 'number' }, { k: 'inne', e: 'Raty innych kredytów (zł)', typ: 'number' },
    ]],
    ['O co prosisz', [
      { k: 'co', e: 'Zmiana', typ: 'select', opcje: [['okres', 'dłuższy okres i niższa rata'], ['zaw', 'czasowe zawieszenie całych rat'], ['kap', 'czasowa spłata samych odsetek'], ['zalegl', 'rozłożenie zaległości na raty']] },
      { k: 'mies', e: 'Na ile miesięcy?', typ: 'number', gdy: (d) => d.co !== 'okres' },
      { k: 'prop', e: 'Proponowana rata (zł)', typ: 'number', pomoc: 'Puste pole: wstawimy kwotę, która zostaje z budżetu.', gdy: (d) => d.co === 'okres' },
      { k: 'powod', e: 'Dlaczego nie możesz spłacać?', typ: 'textarea', p: 'utrata pracy dnia…, choroba, niższe dochody od…' },
      { k: 'plan', e: 'Kiedy i dzięki czemu sytuacja się poprawi?', typ: 'textarea', p: 'nowa umowa o pracę od…, koniec innego kredytu w…' },
    ]],
  ],
  tresc: (d) => {
    const hip = (d.rodzaj || 'hipoteczny') === 'hipoteczny', n = nadwyzka(d), prop = liczba(d.prop) || Math.max(0, n), m = liczba(d.mies);
    const l: Akapit[] = [miejsce(d), { t: `${v(d, 'kto')}\n${v(d, 'adres')}` }, { t: `${v(d, 'bank')}\n${v(d, 'bankadr')}`, s: 'adresat', b: true }, { t: 'Wniosek o restrukturyzację zadłużenia', s: 'tytul' }];
    l.push({ t: `Dotyczy umowy kredytu ${hip ? 'hipotecznego' : ''} nr ${v(d, 'nr')}, zawartej dnia ${jestData(d.od) ? dataSlownie(d.od) : `${KROPKI}.`}`.replace('  ', ' ') });
    l.push({ t: `Na podstawie ${hip ? 'art. 33 ustawy z dnia 23 marca 2017 r. o kredycie hipotecznym oraz o nadzorze nad pośrednikami kredytu hipotecznego i agentami' : 'art. 75c ustawy z dnia 29 sierpnia 1997 r. – Prawo bankowe'} wnoszę o restrukturyzację zadłużenia.${jestData(d.wezw) ? ` Wezwanie do zapłaty dotarło do mnie dnia ${dataSlownie(d.wezw)}` : ''}` });
    l.push({ t: 'Wniosek', s: 'sekcja' }, { t: d.co === 'zaw' ? `Proszę o zawieszenie spłaty całych rat na ${m || KROPKI} mies. oraz o wskazanie wpływu zawieszenia na wysokość rat i okres kredytu.` : d.co === 'kap' ? `Proszę o zawieszenie spłaty części kapitałowej na ${m || KROPKI} mies. W tym czasie będę płacić odsetki.` : d.co === 'zalegl' ? `Proszę o rozłożenie zaległości ${kw(liczba(d.zal))} na ${m || KROPKI} rat miesięcznych${liczba(d.zal) && m ? ` po ok. ${zl(r2(liczba(d.zal) / m))}` : ''}, płatnych razem z bieżącymi ratami.` : `Proszę o wydłużenie okresu kredytowania i obniżenie raty do kwoty ok. ${kw(prop)} miesięcznie.` });
    l.push({ t: 'Sytuacja finansowa', s: 'sekcja' }, { t: `Przyczyna trudności: ${bez(v(d, 'powod'))}.` });
    for (const [e, k] of [['osoby w gospodarstwie', 'osob']] as const) l.push({ t: `– ${e}: ${v(d, k)},`, s: 'punkt' });
    l.push({ t: `– dochód netto gospodarstwa: ${kw(liczba(d.dochod))} miesięcznie,`, s: 'punkt' }, { t: `– wydatki na utrzymanie: ${kw(liczba(d.wydatki))} miesięcznie,`, s: 'punkt' });
    if (liczba(d.inne)) l.push({ t: `– raty innych kredytów: ${zl(liczba(d.inne))} miesięcznie,`, s: 'punkt' });
    l.push({ t: `– na ratę tego kredytu zostaje: ${liczba(d.dochod) ? zl(Math.max(0, n)) : `${KROPKI} zł`}, obecna rata: ${kw(liczba(d.raty))}${liczba(d.zal) ? `, zaległość: ${zl(liczba(d.zal))}` : ''}.`, s: 'punkt' });
    if ((d.plan ?? '').trim()) l.push({ t: `Przewidywana poprawa: ${bez(v(d, 'plan'))}.` });
    l.push({ t: 'Proszę o pisemną odpowiedź, a w razie odmowy – o szczegółowe wyjaśnienie przyczyn, do czego zobowiązuje ' + (hip ? 'art. 34 ustawy o kredycie hipotecznym.' : 'art. 75c ust. 5 Prawa bankowego.') + (hip ? ' Proszę też o informację, czy mogę uzyskać wsparcie z Funduszu Wsparcia Kredytobiorców.' : '') });
    l.push({ t: 'Do czasu rozpatrzenia wniosku proszę o niepodejmowanie działań windykacyjnych i niewypowiadanie umowy.' });
    l.push({ t: 'Załączniki: potwierdzenie dochodów, zestawienie wydatków, dokumenty potwierdzające przyczynę trudności.' }, podpis('podpis kredytobiorcy'));
    return l;
  },
  uwagi: (d) => {
    const u: string[] = [], n = nadwyzka(d);
    if (jestData(d.wezw)) u.push('Wniosek złóż w 14 dni roboczych od otrzymania wezwania.');
    if (liczba(d.dochod) && liczba(d.wydatki)) u.push(n > 0 ? `Na ratę zostaje ${zl(n)} miesięcznie.` : 'Po wydatkach nic nie zostaje na ratę. Rozważ zawieszenie rat, Fundusz Wsparcia Kredytobiorców albo poradę o upadłości konsumenckiej.');
    return u;
  },
};

/** Wniosek o urlop rodzicielski: rozporządzenie z 11.03.2025 (Dz.U. 2025 poz. 322) § 15 i 16, art. 182¹d–182¹f Kodeksu pracy */
const tyg = (n: number) => `${n} ${n === 1 ? 'tydzień' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'tygodnie' : 'tygodni'}`;
const ETATY: [string, string][] = [['1/2', '1/2 etatu'], ['1/4', '1/4 etatu'], ['1/8', '1/8 etatu']];
const rodzicielski: Pismo = {
  slug: 'wniosek-o-urlop-rodzicielski', nazwa: 'Wniosek o urlop rodzicielski', plik: 'wniosek-o-urlop-rodzicielski',
  grupy: [
    ['Ty i pracodawca', [...osoba(), { k: 'prac', e: 'Nazwa pracodawcy', p: 'Firma sp. z o.o.' }, { k: 'pracadr', e: 'Adres pracodawcy', p: 'ul. Długa 5, 30-002 Kraków' }, ...GDZIE]],
    ['Dziecko i urlop', [
      { k: 'dziecko', e: 'Imię i nazwisko dziecka', p: 'Zofia Kowalska' },
      { k: 'ur', e: 'Data urodzenia dziecka', typ: 'date' },
      { k: 'wiel', e: 'Bliźnięta lub więcej dzieci z jednego porodu', typ: 'checkbox' },
      { k: 'od', e: 'Pierwszy dzień urlopu', typ: 'date' },
      { k: 'tyg', e: 'Liczba tygodni', typ: 'number', p: '9' },
    ]],
    ['Dotychczasowy urlop na to dziecko', [
      { k: 'czesci', e: 'Ile części wykorzystaliście już razem?', typ: 'select', opcje: [['0', 'żadnej'], ['1', '1'], ['2', '2'], ['3', '3'], ['4', '4']] },
      { k: 'wyk', e: 'Kto i w jakim okresie?', typ: 'textarea', p: 'matka od 1 marca do 30 maja 2027 r.', gdy: (d) => (d.czesci || '0') !== '0' },
      { k: 'drugi', e: 'Czy drugi rodzic weźmie rodzicielski w tym samym czasie?', typ: 'select', opcje: [['nie', 'nie'], ['tak', 'tak']] },
      { k: 'drugiokres', e: 'W jakim okresie?', p: 'od 1 do 28 marca 2027 r.', gdy: (d) => d.drugi === 'tak' },
    ]],
    ['Praca w czasie urlopu', [
      { k: 'praca', e: 'Chcę łączyć urlop z pracą na część etatu', typ: 'checkbox' },
      { k: 'etat', e: 'Wymiar pracy', typ: 'select', opcje: ETATY, gdy: (d) => !!d.praca },
      { k: 'dalej', e: 'Chcę pracować także w czasie, o który urlop się wydłuży', typ: 'checkbox', gdy: (d) => !!d.praca },
    ]],
  ],
  tresc: (d) => {
    const n = Math.floor(liczba(d.tyg)), jest = jestData(d.od) && n > 0;
    const okres = `od ${dataSlownie(d.od)} do ${jest ? dataSlownie(sprawdzWniosek({ data: d.od, od: d.od, tygodnie: n, urodzenie: d.od }).koniec) : KROPKI}`;
    const cz = d.czesci || '0';
    const l: Akapit[] = [miejsce(d), { t: `${v(d, 'kto')}\n${v(d, 'adres')}`, s: 'tekst' }, { t: `${v(d, 'prac')}\n${v(d, 'pracadr')}`, s: 'adresat', b: true }, { t: 'Wniosek o urlop rodzicielski', s: 'tytul' }];
    l.push({ t: `Na podstawie art. 182¹d § 1 Kodeksu pracy proszę o udzielenie mi urlopu rodzicielskiego w wymiarze ${n ? tyg(n) : `${KROPKI} tygodni`}, ${okres}`.replace(/\.$/, '') + `, na dziecko: ${v(d, 'dziecko')}, ur. ${dataSlownie(d.ur)}` });
    l.push({ t: 'Oświadczenia', s: 'sekcja' });
    l.push({ t: cz === '0' ? 'Na to dziecko nie wykorzystano dotychczas urlopu rodzicielskiego ani zasiłku macierzyńskiego za okres odpowiadający temu urlopowi.' : `Na to dziecko wykorzystano dotychczas ${cz} ${cz === '1' ? 'część' : 'części'} urlopu rodzicielskiego lub zasiłku macierzyńskiego za ten okres: ${bez(v(d, 'wyk'))}.` });
    l.push({ t: d.drugi === 'tak' ? `W okresie objętym wnioskiem drugi rodzic dziecka zamierza korzystać z urlopu rodzicielskiego lub zasiłku macierzyńskiego za okres odpowiadający temu urlopowi: ${bez(v(d, 'drugiokres'))}.` : 'W okresie objętym wnioskiem drugi rodzic dziecka nie zamierza korzystać z urlopu rodzicielskiego ani z zasiłku macierzyńskiego za okres odpowiadający temu urlopowi.' });
    if (d.praca) l.push({ t: 'Łączenie urlopu z pracą', s: 'sekcja' }, { t: `Na podstawie art. 182¹e Kodeksu pracy proszę o umożliwienie mi pracy w wymiarze ${d.etat || '1/2'} etatu w okresie ${okres}`.replace(/\.$/, '') + `. W części urlopu, o którą zostanie on proporcjonalnie wydłużony, ${d.dalej ? `zamierzam także pracować w wymiarze ${d.etat || '1/2'} etatu` : 'nie zamierzam pracować'}.` });
    l.push({ t: 'Załącznik: skrócony odpis aktu urodzenia dziecka lub jego kopia.' }, podpis('podpis pracownika'));
    l.push({ t: `Potwierdzam otrzymanie wniosku.\n\n${KROPKI}\ndata i podpis pracodawcy` });
    return l;
  },
  uwagi: (d) => {
    const u: string[] = [], n = Math.floor(liczba(d.tyg)), maks = d.wiel ? 34 : 32;
    if (n > maks) u.push(`Jeden rodzic może wziąć najwyżej ${maks} tygodnie. Kolejne 9 tygodni należy się tylko drugiemu rodzicowi. Wyjątek: dziecko z zaświadczeniem „Za życiem”.`);
    if (jestData(d.od) && n) {
      const s = sprawdzWniosek({ data: jestData(d.data) ? d.data : d.od, od: d.od, tygodnie: n, urodzenie: jestData(d.ur) ? d.ur : d.od });
      const [l, m] = (d.etat || '1/2').split('/').map(Number);
      const koniec = d.praca ? dodajDni(s.koniec, pracaNaRodzicielskim({ brutto: 0, procent: 70, tygodnie: n, etat: l / m, dalej: !!d.dalej }).wydluzenie) : s.koniec;
      u.push(`Ostatni dzień urlopu${d.praca ? ' razem z wydłużeniem za pracę' : ''}: ${dataSlownie(koniec)}`);
      if (jestData(d.data) && !s.wTerminie) u.push(`Do urlopu zostało mniej niż 21 dni. Przy tej dacie wniosku urlop może się zacząć najwcześniej ${dataSlownie(s.najwczesniej)}, chyba że pracodawca zgodzi się na wcześniejszy termin.`);
      if (jestData(d.ur) && d.od < d.ur) u.push('Urlop nie może zacząć się przed urodzeniem dziecka. Sprawdź daty.');
      else if (jestData(d.ur) && koniec > s.ostatni) u.push(`Urlop na to dziecko trzeba skończyć do ${dataSlownie(s.ostatni)}`);
    }
    if (d.praca) u.push('Pracodawca może odmówić pracy w czasie urlopu, jeśli nie pozwala na to jej organizacja lub rodzaj. Samego urlopu odmówić nie może.');
    return u;
  },
};

/** Wniosek o urlop macierzyński: art. 180 i 180² Kodeksu pracy, art. 30a ustawy zasiłkowej, rozporządzenie Dz.U. 2025 poz. 322 § 2, 14 i 15 */
const celMac = (d: Dane) => d.cel || 'calosc';
const poPorodzie = (d: Dane) => ['calosc', 'sam'].includes(celMac(d));
/** Daty urlopu z formularza: macierzyński liczy się od porodu albo od wcześniejszego startu, tydzień to 7 dni. */
export function datyMacierzynskiego(d: Dane) {
  const ile = (Number(d.ile) || 1) as 1 | 2 | 3 | 4 | 5, tygodnie = MACIERZYNSKI[ile], rodz = rodzicielskiMaks(ile);
  if (!jestData(d.ur)) return { ile, tygodnie, rodz, start: '', koniec: '', rodzOd: '', rodzDo: '' };
  const start = jestData(d.startp) && d.startp < d.ur ? d.startp : d.ur, koniec = dodajDni(start, tygodnie * 7 - 1), rodzOd = dodajDni(koniec, 1);
  return { ile, tygodnie, rodz, start, koniec, rodzOd, rodzDo: dodajDni(rodzOd, rodz * 7 - 1) };
}
const macierzynski: Pismo = {
  slug: 'wniosek-o-urlop-macierzynski', nazwa: 'Wniosek o urlop macierzyński', plik: 'wniosek-o-urlop-macierzynski',
  druki: [{ plik: 'wniosek-o-urlop-macierzynski-wzor', pola: ['imię, nazwisko i adres pracownicy', 'nazwa i adres pracodawcy'], nazwa: 'Wniosek o urlop macierzyński – wzór do wypełnienia', podpis: 'pusty druk PDF', stopka: 'Wypełnij online i policz daty urlopu:' }],
  grupy: [
    ['O co prosisz?', [
      { k: 'cel', e: 'Rodzaj wniosku', typ: 'select', opcje: [['calosc', 'cały urlop po porodzie, zasiłek 81,5%'], ['sam', 'sam macierzyński po porodzie, zasiłek 100%'], ['przed', 'część urlopu przed porodem'], ['szpital', 'dodatkowe tygodnie, bo dziecko było w szpitalu']] },
    ]],
    ['Ty i pracodawca', [...osoba(), { k: 'prac', e: 'Nazwa pracodawcy', p: 'Firma sp. z o.o.' }, { k: 'pracadr', e: 'Adres pracodawcy', p: 'ul. Długa 5, 30-002 Kraków' }, ...GDZIE]],
    ['Dziecko i daty', [
      { k: 'termin', e: 'Przewidywana data porodu', typ: 'date', pomoc: 'Z zaświadczenia od lekarza.', gdy: (d) => celMac(d) === 'przed' },
      { k: 'od', e: 'Pierwszy dzień urlopu', typ: 'date', gdy: (d) => celMac(d) === 'przed' },
      { k: 'ile', e: 'Ile dzieci się urodziło?', typ: 'select', opcje: [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4'], ['5', '5 lub więcej']], gdy: poPorodzie },
      { k: 'dziecko', e: 'Imię i nazwisko dziecka', p: 'Zofia Kowalska', pomoc: 'Przy bliźniętach wpisz oboje po przecinku.', gdy: (d) => celMac(d) !== 'przed' },
      { k: 'ur', e: 'Data porodu', typ: 'date', gdy: (d) => celMac(d) !== 'przed' },
      { k: 'startp', e: 'Początek urlopu, jeśli zaczął się przed porodem', typ: 'date', pomoc: 'Zostaw puste, jeśli urlop zaczął się w dniu porodu.', gdy: poPorodzie },
      { k: 'koniec', e: 'Ostatni dzień urlopu macierzyńskiego', typ: 'date', gdy: (d) => celMac(d) === 'szpital' },
      { k: 'dodtyg', e: 'Ile dodatkowych tygodni?', typ: 'number', pomoc: 'Tyle, ile tygodni dziecko spędziło w szpitalu, w granicach limitu z ustawy.', gdy: (d) => celMac(d) === 'szpital' },
    ]],
    ['Drugi rodzic', [
      { k: 'drugi', e: 'Czy weźmie urlop rodzicielski w tym samym czasie?', typ: 'select', opcje: [['nie', 'nie'], ['tak', 'tak']], gdy: (d) => celMac(d) === 'calosc' },
      { k: 'drugiokres', e: 'W jakim okresie?', p: 'od 1 do 28 marca 2027 r.', gdy: (d) => celMac(d) === 'calosc' && d.drugi === 'tak' },
    ]],
  ],
  tresc: (d) => {
    const cel = celMac(d), m = datyMacierzynskiego(d), wiele = m.ile > 1;
    const okres = (a: string, b: string) => `od ${dataSlownie(a)} do ${dataSlownie(b)}`;
    const tyt = { calosc: 'Wniosek o urlop macierzyński i rodzicielski', sam: 'Wniosek o urlop macierzyński', przed: 'Wniosek o część urlopu macierzyńskiego przed porodem', szpital: 'Wniosek o uzupełniający urlop macierzyński' }[cel]!;
    const l: Akapit[] = [miejsce(d), { t: `${v(d, 'kto')}\n${v(d, 'adres')}`, s: 'tekst' }, { t: `${v(d, 'prac')}\n${v(d, 'pracadr')}`, s: 'adresat', b: true }, { t: tyt, s: 'tytul' }];
    const zasilek = 'Proszę też o wypłatę zasiłku macierzyńskiego za ten okres.';
    if (cel === 'przed') {
      l.push({ t: `Na podstawie art. 180 § 2 Kodeksu pracy proszę o udzielenie mi części urlopu macierzyńskiego przed przewidywaną datą porodu, od dnia ${dataSlownie(d.od)}` });
      l.push({ t: `Przewidywana data porodu: ${dataSlownie(d.termin)}` }, { t: zasilek }, { t: 'Załącznik: kopia zaświadczenia lekarskiego z przewidywaną datą porodu.' });
    } else if (cel === 'szpital') {
      const n = Math.floor(liczba(d.dodtyg)), od = jestData(d.koniec) ? dodajDni(d.koniec, 1) : '';
      l.push({ t: `Na podstawie art. 180² Kodeksu pracy proszę o udzielenie mi uzupełniającego urlopu macierzyńskiego w wymiarze ${n ? tyg(n) : `${KROPKI} tygodni`}, ${okres(od, od && n ? dodajDni(od, n * 7 - 1) : '')}`.replace(/\.$/, '') + `, w związku z pobytem dziecka w szpitalu po porodzie. Dziecko: ${v(d, 'dziecko')}, ur. ${dataSlownie(d.ur)}` });
      l.push({ t: `Urlop macierzyński kończy się dnia ${dataSlownie(d.koniec)}` }, { t: zasilek });
      l.push({ t: 'Oświadczam, że drugi rodzic dziecka nie zamierza korzystać z uzupełniającego urlopu macierzyńskiego ani z zasiłku macierzyńskiego za ten okres.' });
      l.push({ t: 'Załącznik: zaświadczenie ze szpitala o okresie pobytu dziecka i o jego urodzeniu.' });
    } else {
      const wczesniej = m.start && m.start < d.ur;
      const dziecko = d._druk ? `dziecka (dzieci): ${KROPKI}, dnia ${KROPKI}` : `${wiele ? 'dzieci' : 'dziecka'}: ${v(d, 'dziecko')}, dnia ${dataSlownie(d.ur)}`;
      l.push({ t: `W związku z urodzeniem ${bez(dziecko)}, na podstawie art. 180 § 1 Kodeksu pracy proszę o udzielenie mi urlopu macierzyńskiego w wymiarze ${d._druk ? '…………' : m.tygodnie} tygodni, ${bez(okres(m.start, m.koniec))}.${wczesniej ? ' Część tego urlopu przypadła przed porodem.' : ''}` });
      if (cel === 'calosc') {
        l.push({ t: `Bezpośrednio po nim proszę o urlop rodzicielski w pełnym wymiarze ${d._druk ? '…………' : m.rodz} tygodni, ${bez(okres(m.rodzOd, m.rodzDo))} (art. 182¹d Kodeksu pracy).` });
        l.push({ t: 'Na podstawie art. 30a ust. 1 ustawy z dnia 25 czerwca 1999 r. o świadczeniach pieniężnych z ubezpieczenia społecznego w razie choroby i macierzyństwa proszę o wypłatę zasiłku macierzyńskiego za cały ten okres w wysokości 81,5% podstawy wymiaru.' });
        l.push({ t: 'Oświadczenia', s: 'sekcja' }, { t: `Na ${wiele ? 'te dzieci' : 'to dziecko'} nie wykorzystano dotychczas urlopu rodzicielskiego ani zasiłku macierzyńskiego za okres tego urlopu.` });
        l.push({ t: d.drugi === 'tak' ? `W okresie objętym wnioskiem drugi rodzic zamierza korzystać z urlopu rodzicielskiego lub zasiłku macierzyńskiego za okres tego urlopu: ${bez(v(d, 'drugiokres'))}.` : 'W okresie objętym wnioskiem drugi rodzic nie zamierza korzystać z urlopu rodzicielskiego ani zasiłku macierzyńskiego za okres tego urlopu.' });
      } else l.push({ t: zasilek });
      l.push({ t: `Załącznik: skrócony odpis aktu urodzenia ${wiele ? 'dzieci' : 'dziecka'} lub jego kopia.` });
    }
    l.push(podpis('podpis'), { t: `Potwierdzam otrzymanie wniosku.\n\n${KROPKI}\ndata i podpis pracodawcy` });
    return l;
  },
  uwagi: (d) => {
    const cel = celMac(d), m = datyMacierzynskiego(d), u: string[] = [], dzis = jestData(d.data) ? d.data : '';
    if (cel === 'przed') {
      if (jestData(d.termin)) {
        const najw = dodajDni(d.termin, -42);
        if (jestData(d.od) && d.od < najw) u.push(`Przed porodem można wziąć najwyżej 6 tygodni. Najwcześniejszy start: ${dataSlownie(najw)}`);
        else if (jestData(d.od) && d.od > d.termin) u.push('Ta data jest już po przewidywanym porodzie. Sprawdź daty.');
      }
      if (dzis && jestData(d.od) && dodajDni(d.od, -14) < dzis) u.push('Do startu urlopu zostało mniej niż 14 dni. ZUS prosi o wniosek z takim wyprzedzeniem, więc uzgodnij termin z pracodawcą.');
      u.push('Po porodzie złóż drugi wniosek. Na wybór zasiłku 81,5% masz 21 dni od porodu.');
      return u;
    }
    if (cel === 'szpital') {
      if (jestData(d.koniec)) {
        const ost = dodajDni(d.koniec, -21);
        u.push(`Wniosek złóż najpóźniej ${dataSlownie(ost)}`);
        if (dzis && dzis > ost) u.push('Ten termin już minął. Poproś pracodawcę, żeby mimo to przyjął wniosek.');
      }
      if (liczba(d.dodtyg) > 15) u.push('Dodatkowego urlopu może być najwyżej 15 tygodni.');
      return u;
    }
    if (!m.start) return u;
    const ost = dodajDni(d.ur, 21);
    if (jestData(d.startp) && dodajDni(d.startp, 7 * 9) < d.ur) u.push('Sprawdź początek urlopu. Przed porodem można wziąć najwyżej 6 tygodni.');
    if (cel === 'calosc') {
      u.push(dzis && dzis > ost ? `Termin na wybór 81,5% minął ${dataSlownie(ost)} Wybierz „sam macierzyński”, a o rodzicielski wystąp osobno.` : `Złóż wniosek najpóźniej ${dataSlownie(ost)} Cały urlop skończy się ${dataSlownie(m.rodzDo)}`);
    } else u.push(`Ostatni dzień macierzyńskiego: ${dataSlownie(m.koniec)} O rodzicielski poproś osobno, najpóźniej ${dataSlownie(dodajDni(m.rodzOd, -21))}`);
    return u;
  },
};

const swiadectwo: Pismo = {
  slug: 'wniosek-o-sprostowanie-swiadectwa-pracy', nazwa: 'Wniosek w sprawie świadectwa pracy', plik: 'wniosek-swiadectwo-pracy',
  grupy: [
    ['Rodzaj pisma', [
      { k: 'cel', e: 'O co wnioskujesz?', typ: 'select', opcje: [['sprost', 'o sprostowanie błędu'], ['wydanie', 'o wydanie świadectwa, którego nie ma'], ['kopia', 'o kopię zgubionego świadectwa']] },
    ]],
    ['Ty i pracodawca', [...osoba(), { k: 'prac', e: 'Nazwa pracodawcy', p: 'Firma sp. z o.o.' }, { k: 'pracadr', e: 'Adres pracodawcy', p: 'ul. Długa 5, 30-002 Kraków' }]],
    ['Daty', [
      ...GDZIE,
      { k: 'start', e: 'Początek zatrudnienia', typ: 'date' },
      { k: 'koniec', e: 'Ostatni dzień umowy', typ: 'date' },
      { k: 'otrz', e: 'Dzień otrzymania świadectwa', typ: 'date', gdy: (d) => d.cel === 'sprost' },
    ]],
    ['Co poprawić?', [
      { k: 'jest', e: 'Błędny zapis', typ: 'textarea', p: 'ust. 6 pkt 2: urlop wypoczynkowy 20 dni', gdy: (d) => d.cel === 'sprost' },
      { k: 'ma', e: 'Jak powinno być?', typ: 'textarea', p: 'urlop wypoczynkowy 12 dni', gdy: (d) => d.cel === 'sprost' },
      { k: 'dowod', e: 'Dowód (jeśli masz)', p: 'wnioski urlopowe z 2026 r.', gdy: (d) => d.cel === 'sprost' },
    ]],
  ],
  tresc: (d) => {
    const cel = d.cel || 'sprost', okres = `od ${dataSlownie(d.start)} do ${dataSlownie(d.koniec)}`;
    const tytul = { sprost: 'Wniosek o sprostowanie świadectwa pracy', wydanie: 'Wezwanie do wydania świadectwa pracy', kopia: 'Wniosek o wydanie kopii świadectwa pracy' }[cel]!;
    const l: Akapit[] = [miejsce(d), { t: `${v(d, 'kto')}\n${v(d, 'adres')}`, s: 'tekst' }, { t: `${v(d, 'prac')}\n${v(d, 'pracadr')}`, s: 'adresat', b: true }, { t: tytul, s: 'tytul' }];
    if (cel === 'sprost') {
      l.push({ t: `Na podstawie art. 97 § 2¹ Kodeksu pracy wnoszę o sprostowanie świadectwa pracy, które dotyczy zatrudnienia ${okres} i które otrzymałem(-am) dnia ${dataSlownie(d.otrz)}` });
      l.push({ t: `W świadectwie wpisano: ${bez(v(d, 'jest'))}.` }, { t: `Prawidłowa treść: ${bez(v(d, 'ma'))}.` });
      if ((d.dowod ?? '').trim()) l.push({ t: `Potwierdza to: ${bez(d.dowod)}.` });
      l.push({ t: 'Proszę o wydanie nowego świadectwa pracy albo pisemną odpowiedź w ciągu 7 dni od otrzymania tego wniosku (§ 7 ust. 1 rozporządzenia w sprawie świadectwa pracy).' });
    } else if (cel === 'wydanie') {
      l.push({ t: `Byłem(-am) zatrudniony(-a) ${okres}` }, { t: 'Świadectwa pracy do dziś nie otrzymałem(-am), mimo że art. 97 § 1 Kodeksu pracy nakazuje je wydać w dniu ustania stosunku pracy.' });
      l.push({ t: 'Wzywam do niezwłocznego wydania świadectwa pracy lub wysłania go na mój adres.' });
      l.push({ t: 'Za szkodę spowodowaną brakiem świadectwa przysługuje mi odszkodowanie (art. 99 Kodeksu pracy), a niewydanie go w terminie jest wykroczeniem (art. 282 § 1 pkt 3 Kodeksu pracy).' });
    } else {
      l.push({ t: `Byłem(-am) zatrudniony(-a) ${okres}` }, { t: 'Na podstawie art. 94¹² Kodeksu pracy proszę o wydanie kopii świadectwa pracy znajdującej się w mojej dokumentacji pracowniczej, z potwierdzeniem zgodności z dokumentacją.' });
      l.push({ t: 'Proszę o wysłanie kopii na mój adres.' });
    }
    l.push(podpis('podpis'));
    l.push({ t: `Potwierdzam otrzymanie pisma.\n\n${KROPKI}\ndata i podpis pracodawcy` });
    return l;
  },
  uwagi: (d) => {
    if (d.cel === 'wydanie') return jestData(d.koniec) ? [`Świadectwo należało się ${dataSlownie(d.koniec)} Jeśli wręczenie było obiektywnie niemożliwe, pracodawca miał czas na wysyłkę do ${dataSlownie(terminWysylki(d.koniec))}`] : [];
    if (d.cel === 'kopia') return ['Firma już nie istnieje? Skieruj wniosek do archiwum lub przechowawcy, który przejął jej akta.'];
    if (!jestData(d.otrz)) return [];
    const t = terminSprostowania(d.otrz);
    return [jestData(d.data) && d.data > t ? `Termin na wniosek minął ${dataSlownie(t)} Pracodawca może nadal poprawić błąd z własnej woli, więc wniosek warto wysłać.` : `Wniosek złóż najpóźniej ${dataSlownie(t)}`];
  },
};

/** Przywraca kropkę w „2026 r” uciętą przez bez() w środku zdania i skleja rok z „r.” twardą spacją. */
const POWODY_NAJMU: Record<string, [string, string]> = {
  zaleglosc: ['najemca nie płaci', 'art. 11 ust. 2 pkt 2'],
  niszczenie: ['niszczy lokal, zakłóca spokój lub łamie umowę', 'art. 11 ust. 2 pkt 1'],
  podnajem: ['podnajął mieszkanie bez zgody', 'art. 11 ust. 2 pkt 3'],
  'nie-mieszka': ['nie mieszka tam ponad 12 miesięcy', 'art. 11 ust. 3 pkt 1'],
  'zamieszkam-zamienny': ['właściciel chce tam zamieszkać, jest lokal zamienny', 'art. 11 ust. 4'],
  zamieszkam: ['właściciel chce tam zamieszkać, bez lokalu zamiennego', 'art. 11 ust. 5'],
};
/** Ostatni dzień najmu według danych z formularza. */
export function koniecNajmu(d: Dane): string | null {
  if (d.strona === 'wlasciciel') return jestData(d.dor) ? koniecWlasciciel(d.dor, d.powod as PowodWlasciciela) : null;
  if (d.umowaTyp === 'okreslona') return d.podstawa === 'wady' ? (jestData(d.dor) ? d.dor : null) : jestData(d.dor) ? koniecNajemca(d.dor, Math.floor(liczba(d.mies)) || 1) : null;
  return jestData(d.dor) ? koniecNajemca(d.dor, Math.floor(liczba(d.mies)) || undefined) : null;
}
const najemNajemca = (d: Dane) => d.strona !== 'wlasciciel';
const najem: Pismo = {
  slug: 'wypowiedzenie-umowy-najmu', nazwa: 'Wypowiedzenie umowy najmu', plik: 'wypowiedzenie-umowy-najmu',
  druki: [
    { plik: 'wypowiedzenie-umowy-najmu-wzor', pola: ['imię, nazwisko i adres najemcy', 'imię, nazwisko i adres właściciela'], nazwa: 'Wypowiedzenie umowy najmu przez najemcę – wzór do wypełnienia', podpis: 'pusty druk PDF dla najemcy', stopka: 'Wypełnij online i policz ostatni dzień najmu:' },
    { plik: 'wypowiedzenie-umowy-najmu-przez-wlasciciela-wzor', pola: ['imię, nazwisko i adres właściciela', 'imię, nazwisko i adres najemcy'], nazwa: 'Wypowiedzenie umowy najmu przez właściciela z powodu zaległości – wzór do wypełnienia', podpis: 'pusty druk PDF dla właściciela (zaległy czynsz)', stopka: 'Wypełnij online i policz ostatni dzień najmu:', dane: { strona: 'wlasciciel', powod: 'zaleglosc' } },
  ],
  grupy: [
    ['Kto wypowiada?', [
      { k: 'strona', e: 'Piszę jako', typ: 'select', opcje: [['najemca', 'najemca'], ['wlasciciel', 'właściciel mieszkania']] },
      { k: 'umowaTyp', e: 'Umowa', typ: 'select', opcje: [['nieokreslona', 'na czas nieokreślony'], ['okreslona', 'na czas określony']], gdy: najemNajemca },
      { k: 'podstawa', e: 'Dlaczego można ją skończyć wcześniej?', typ: 'select', opcje: [['umowa', 'pozwala na to umowa'], ['wady', 'mieszkanie zagraża zdrowiu']], gdy: (d) => najemNajemca(d) && d.umowaTyp === 'okreslona' },
      { k: 'par', e: 'Paragraf lub punkt umowy', p: '§ 8 ust. 2', gdy: (d) => najemNajemca(d) && d.umowaTyp === 'okreslona' && d.podstawa !== 'wady' },
      { k: 'wady', e: 'Na czym polega zagrożenie?', typ: 'textarea', p: 'grzyb na ścianach sypialni', gdy: (d) => najemNajemca(d) && d.umowaTyp === 'okreslona' && d.podstawa === 'wady' },
      { k: 'powod', e: 'Przyczyna', typ: 'select', opcje: Object.entries(POWODY_NAJMU).map(([k, [n]]) => [k, n] as [string, string]), gdy: (d) => !najemNajemca(d) },
      { k: 'upo', e: 'Data pisemnego upomnienia lub uprzedzenia', typ: 'date', gdy: (d) => !najemNajemca(d) && ['zaleglosc', 'niszczenie'].includes(d.powod) },
      { k: 'opis', e: 'Opisz przyczynę', typ: 'textarea', p: 'brak czynszu za październik, listopad i grudzień 2026 r., razem 7500 zł', gdy: (d) => !najemNajemca(d) },
    ]],
    ['Strony i mieszkanie', [...osoba('Twoje imię i nazwisko'), { k: 'druga', e: 'Druga strona umowy', p: 'Anna Nowak' }, { k: 'drugadr', e: 'Adres drugiej strony' }, { k: 'lokal', e: 'Adres wynajmowanego mieszkania', p: 'ul. Długa 5/12, 30-002 Kraków' }]],
    ['Daty', [
      ...GDZIE,
      { k: 'umowa', e: 'Data zawarcia umowy', typ: 'date' },
      { k: 'dor', e: 'Dzień doręczenia pisma', typ: 'date' },
      { k: 'mies', e: 'Okres wypowiedzenia z umowy (miesiące)', typ: 'number', pomoc: 'Zostaw puste, jeśli umowa go nie podaje. Wtedy przy czasie nieokreślonym obowiązują 3 miesiące.', gdy: (d) => najemNajemca(d) && !(d.umowaTyp === 'okreslona' && d.podstawa === 'wady') },
    ]],
    ['Zwrot mieszkania', [{ k: 'konto', e: 'Rachunek do zwrotu kaucji', gdy: najemNajemca }]],
  ],
  tresc: (d) => {
    const n = najemNajemca(d), k = koniecNajmu(d), wady = n && d.umowaTyp === 'okreslona' && d.podstawa === 'wady';
    const umowa = `umowę najmu mieszkania przy ${v(d, 'lokal')}, zawartą dnia ${dataSlownie(d.umowa)}`;
    const l: Akapit[] = [miejsce(d), { t: `${v(d, 'kto')}\n${v(d, 'adres')}` }, { t: `${v(d, 'druga')}\n${v(d, 'drugadr')}`, s: 'adresat', b: true }, { t: 'Wypowiedzenie umowy najmu', s: 'tytul' }];
    if (wady) l.push({ t: `Na podstawie art. 682 Kodeksu cywilnego wypowiadam bez zachowania terminu wypowiedzenia ${umowa}` }, { t: `Mieszkanie ma wady, które zagrażają zdrowiu mieszkających w nim osób: ${bez(v(d, 'wady'))}.` });
    else if (n && d._druk) l.push({ t: `Wypowiadam ${umowa}` }, { t: `Zachowuję okres wypowiedzenia wynoszący ${KROPKI}, ze skutkiem na koniec miesiąca kalendarzowego. Umowa rozwiąże się z dniem ${KROPKI}` });
    else if (n) {
      const m = Math.floor(liczba(d.mies)), okr = d.umowaTyp === 'okreslona';
      l.push({ t: `Na podstawie ${okr ? `${v(d, 'par')} umowy oraz art. 673 § 3` : m ? 'postanowień umowy oraz art. 673 § 1' : 'art. 688'} Kodeksu cywilnego wypowiadam ${umowa}` });
      l.push({ t: `Zachowuję ${m || !okr ? `${m || 3}-miesięczny ` : ''}okres wypowiedzenia ze skutkiem na koniec miesiąca kalendarzowego. Umowa rozwiąże się z dniem ${k ? dataSlownie(k) : KROPKI}` });
    } else {
      const [, art] = POWODY_NAJMU[d.powod] ?? POWODY_NAJMU.zaleglosc;
      l.push({ t: `Na podstawie ${art} ustawy z dnia 21 czerwca 2001 r. o ochronie praw lokatorów, mieszkaniowym zasobie gminy i o zmianie Kodeksu cywilnego wypowiadam ${umowa}` });
      l.push({ t: d._druk ? `Przyczyna wypowiedzenia:${LINIE}` : `Przyczyna wypowiedzenia: ${bez(v(d, 'opis'))}.` });
      if (d.powod === 'zaleglosc') l.push({ t: `Pismem z dnia ${dataSlownie(d.upo)} uprzedzono o zamiarze wypowiedzenia umowy i wyznaczono dodatkowy, miesięczny termin do zapłaty zaległych i bieżących należności. Termin ten upłynął bezskutecznie.` });
      if (d.powod === 'niszczenie') l.push({ t: `Mimo pisemnego upomnienia z dnia ${dataSlownie(d.upo)} naruszenia nie ustały.` });
      l.push({ t: `Umowa rozwiąże się z dniem ${k ? dataSlownie(k) : KROPKI}` });
    }
    l.push({ t: n ? `Proszę o ustalenie terminu przekazania mieszkania, spisania protokołu i odczytu liczników. Kaucję proszę zwrócić w ciągu miesiąca od opróżnienia lokalu na rachunek: ${v(d, 'konto')}.` : 'Wzywam do opróżnienia mieszkania i wydania kluczy najpóźniej w tym dniu. Przekazanie nastąpi na podstawie protokołu ze stanem liczników.' });
    l.push(podpis(n ? 'podpis najemcy' : 'podpis właściciela'), { t: `Potwierdzam otrzymanie pisma.\n\n${KROPKI}\ndata i podpis drugiej strony` });
    return l;
  },
  uwagi: (d) => {
    const k = koniecNajmu(d), u: string[] = [];
    if (k) u.push(`Ostatni dzień najmu: ${dataSlownie(k)}`);
    if (najemNajemca(d) && d.umowaTyp === 'okreslona' && d.podstawa !== 'wady') u.push('Umowę na czas określony wypowiesz tylko w przypadkach, które są w niej opisane. Gdy ich nie ma, zostaje porozumienie z właścicielem.');
    if (!najemNajemca(d) && d.powod === 'zaleglosc') u.push('Zaległość musi obejmować co najmniej 3 pełne okresy płatności, a przed wypowiedzeniem potrzebne jest pisemne uprzedzenie z dodatkowym miesiącem na zapłatę.');
    if (!najemNajemca(d)) u.push('Wypowiedzenie właściciela bez formy pisemnej albo bez przyczyny jest nieważne.');
    return u;
  },
};

const RELACJE: [string, string][] = [['najblizsza', 'rodzic, dziecko, małżonek, rodzeństwo, dziadkowie, wnuk'], ['grupaI', 'teść, teściowa, zięć, synowa'], ['inni', 'ktoś inny']];
const pozyczka: Pismo = {
  slug: 'umowa-pozyczki', nazwa: 'Umowa pożyczki', plik: 'umowa-pozyczki',
  grupy: [
    ['Strony', [
      { k: 'kto', e: 'Pożyczkodawca (daje pieniądze)', p: 'Jan Kowalski' }, { k: 'adres', e: 'Adres pożyczkodawcy' }, { k: 'dow', e: 'PESEL lub numer dowodu pożyczkodawcy' },
      { k: 'dl', e: 'Pożyczkobiorca (dostaje pieniądze)', p: 'Anna Nowak' }, { k: 'dladr', e: 'Adres pożyczkobiorcy' }, { k: 'dldow', e: 'PESEL lub numer dowodu pożyczkobiorcy' },
      { k: 'rel', e: 'Kim jest pożyczkodawca dla pożyczkobiorcy?', typ: 'select', opcje: RELACJE, pomoc: 'Od tego zależy podatek. Tej informacji nie wpisujemy do umowy.' },
    ]],
    ['Pożyczka', [
      ...GDZIE,
      { k: 'kwota', e: 'Kwota (zł)', typ: 'number' },
      { k: 'slownie', e: 'Kwota słownie', p: 'dziesięć tysięcy złotych' },
      { k: 'jak', e: 'Jak przekazujesz pieniądze?', typ: 'select', opcje: [['przelew', 'przelewem'], ['gotowka', 'gotówką przy podpisaniu umowy']] },
      { k: 'konto', e: 'Rachunek pożyczkobiorcy', gdy: (d) => d.jak !== 'gotowka' },
      { k: 'wyplata', e: 'Pieniądze trafią do pożyczkobiorcy do', typ: 'date', gdy: (d) => d.jak !== 'gotowka' },
    ]],
    ['Zwrot', [
      { k: 'zwrot', e: 'Sposób zwrotu', typ: 'select', opcje: [['raz', 'cała kwota jednego dnia'], ['raty', 'w miesięcznych ratach'], ['bez', 'bez ustalonego terminu']] },
      { k: 'termin', e: 'Termin zwrotu', typ: 'date', gdy: (d) => (d.zwrot || 'raz') === 'raz' },
      { k: 'n', e: 'Liczba rat', typ: 'number', wart: '12', gdy: (d) => d.zwrot === 'raty' },
      { k: 'od', e: 'Termin pierwszej raty', typ: 'date', gdy: (d) => d.zwrot === 'raty' },
      { k: 'kontoz', e: 'Rachunek do zwrotu pożyczki' },
      { k: 'ods', e: 'Oprocentowanie', typ: 'select', opcje: [['nie', 'bez odsetek'], ['tak', 'z odsetkami']] },
      { k: 'proc', e: 'Odsetki w skali roku (%)', typ: 'number', gdy: (d) => d.ods === 'tak' },
    ]],
  ],
  tresc: (d) => {
    const K = liczba(d.kwota), n = Math.min(120, Math.floor(liczba(d.n)));
    const l: Akapit[] = [{ t: 'Umowa pożyczki', s: 'tytul' }, { t: `zawarta dnia ${dataSlownie(d.data)} w miejscowości ${v(d, 'miejsc')} pomiędzy:` },
      { t: `1. ${v(d, 'kto')}, adres: ${v(d, 'adres')}, PESEL lub nr dowodu: ${v(d, 'dow')}, dalej „Pożyczkodawca”,`, s: 'punkt' }, { t: `2. ${v(d, 'dl')}, adres: ${v(d, 'dladr')}, PESEL lub nr dowodu: ${v(d, 'dldow')}, dalej „Pożyczkobiorca”.`, s: 'punkt' }];
    l.push({ t: '§ 1. Kwota pożyczki', b: true }, { t: `Pożyczkodawca udziela Pożyczkobiorcy pożyczki w kwocie ${kw(K)} (słownie: ${v(d, 'slownie')}), a Pożyczkobiorca zobowiązuje się ją zwrócić na zasadach tej umowy.` });
    l.push({ t: '§ 2. Przekazanie pieniędzy', b: true }, { t: d.jak === 'gotowka' ? 'Pieniądze zostały przekazane gotówką przy podpisaniu umowy. Pożyczkobiorca potwierdza ich otrzymanie.' : `Pożyczkodawca przeleje pieniądze do dnia ${dataSlownie(d.wyplata)} na rachunek Pożyczkobiorcy: ${v(d, 'konto')}.` });
    l.push({ t: '§ 3. Zwrot pożyczki', b: true });
    if (d.zwrot === 'raty') {
      const h = K && n >= 1 && jestData(d.od) ? harmonogram(K, n, d.od) : [];
      l.push({ t: h.length ? `Pożyczka zostanie zwrócona w miesięcznych ratach. Liczba rat: ${n}. Terminy i kwoty:` : `Pożyczka zostanie zwrócona w ${KROPKI} miesięcznych ratach, od dnia ${dataSlownie(d.od)}` });
      h.forEach((x, i) => l.push({ t: `${i + 1}. ${dataSlownie(x.data)} – ${zl(x.kwota)}`, s: 'punkt' }));
    } else l.push({ t: d.zwrot === 'bez' ? 'Pożyczkobiorca zwróci pożyczkę w ciągu 6 tygodni od otrzymania wypowiedzenia umowy (art. 723 Kodeksu cywilnego).' : `Pożyczkobiorca zwróci całą kwotę do dnia ${dataSlownie(d.termin)}` });
    l.push({ t: `Zwrot nastąpi na rachunek Pożyczkodawcy: ${v(d, 'kontoz')}. Pożyczkobiorca może zwrócić całość lub część pożyczki wcześniej, bez dodatkowych kosztów.` });
    l.push({ t: '§ 4. Odsetki', b: true }, { t: d.ods === 'tak' ? `Pożyczka jest oprocentowana. Odsetki wynoszą ${liczba(d.proc) ? String(liczba(d.proc)).replace('.', ',') : KROPKI}% w stosunku rocznym od kwoty pozostałej do zwrotu i są płatne razem z ${d.zwrot === 'raty' ? 'każdą ratą' : 'zwrotem pożyczki'}. Jeżeli przekroczą odsetki maksymalne, należą się odsetki maksymalne.` : 'Pożyczka jest nieoprocentowana.' }, { t: 'W razie opóźnienia w zwrocie Pożyczkodawcy należą się odsetki ustawowe za opóźnienie.' });
    l.push({ t: '§ 5. Postanowienia końcowe', b: true }, { t: 'Podatek od czynności cywilnoprawnych, jeżeli jest należny, płaci Pożyczkobiorca. Zmiana umowy wymaga formy pisemnej. W sprawach nieuregulowanych stosuje się Kodeks cywilny. Umowę sporządzono w dwóch jednakowych egzemplarzach, po jednym dla każdej strony.' });
    l.push(podpis('podpis Pożyczkodawcy'), podpis('podpis Pożyczkobiorcy'));
    return l;
  },
  uwagi: (d) => {
    const K = liczba(d.kwota), u: string[] = [], rel = (d.rel || 'najblizsza') as Relacja, dzis = jestData(d.data) ? d.data : '2026-12-27';
    if (K) {
      const zgl = pozyczkaPcc3({ kwota: K, relacja: rel, data: dzis });
      if (!zgl) u.push('Tej pożyczki nie trzeba zgłaszać do urzędu skarbowego, jeśli z wcześniejszymi od tej samej osoby mieści się w limicie zwolnienia.');
      else if (rel === 'najblizsza') u.push(`Bez podatku tylko wtedy, gdy pieniądze przyjdą przelewem, a PCC-3 złożysz w 14 dni${jestData(d.data) ? ` (do ${dataSlownie(dodajDni(d.data, 14))})` : ''}.${d.jak === 'gotowka' ? ' Gotówka odbiera zwolnienie.' : ''}`);
      else u.push(`Pożyczkobiorca składa PCC-3 i płaci 0,5% podatku w 14 dni od umowy${jestData(d.data) ? ` (do ${dataSlownie(dodajDni(d.data, 14))})` : ''}.`);
    }
    if (d.ods === 'tak' && liczba(d.proc) > odsetkiMaksymalne(dzis)) u.push(`Najwyższe dozwolone odsetki to teraz ${String(odsetkiMaksymalne(dzis)).replace('.', ',')}% rocznie. Nadwyżka się nie należy.`);
    if (d.ods === 'tak') u.push('Od otrzymanych odsetek pożyczkodawca płaci 19% podatku.');
    return u;
  },
};

const separacjaWniosek: Pismo = {
  slug: 'wniosek-o-separacje', nazwa: 'Wniosek o separację', plik: 'wniosek-o-separacje',
  grupy: [
    ['Małżonkowie', [
      { k: 'kto', e: 'Pierwszy małżonek', p: 'Anna Kowalska' }, { k: 'adres', e: 'Adres', p: 'ul. Polna 1, 30-001 Kraków' }, { k: 'pesel', e: 'PESEL' },
      { k: 'dl', e: 'Drugi małżonek', p: 'Jan Kowalski' }, { k: 'dladr', e: 'Adres drugiego małżonka' }, { k: 'dlpesel', e: 'PESEL drugiego małżonka' },
      { k: 'mal', e: 'Czy macie wspólne dzieci poniżej 18 lat?', typ: 'select', opcje: [['nie', 'nie'], ['tak', 'tak']], pomoc: 'Ten wzór działa tylko bez wspólnych małoletnich dzieci.' },
    ]],
    ['Sąd i daty', [...GDZIE, { k: 'sad', e: 'Sąd okręgowy', p: 'Sąd Okręgowy w Krakowie' }, { k: 'sadadr', e: 'Adres sądu' }]],
    ['Małżeństwo', [
      { k: 'slub', e: 'Data ślubu', typ: 'date' }, { k: 'usc', e: 'Urząd stanu cywilnego', p: 'USC w Krakowie' },
      { k: 'akt', e: 'Numer aktu małżeństwa', p: 'z odpisu aktu' },
      { k: 'rozklad', e: 'Od kiedy nie tworzycie związku?', p: 'od marca 2025 r.' },
      { k: 'opis', e: 'Dlaczego się rozstajecie? (2–3 zdania)', typ: 'textarea' },
      { k: 'razem', e: 'Czy nadal mieszkacie razem?', typ: 'select', opcje: [['nie', 'nie, osobno'], ['tak', 'tak, ale prowadzimy osobne gospodarstwa']] },
    ]],
  ],
  tresc: (d) => [
    miejsce(d), { t: `${v(d, 'sad')}\n${v(d, 'sadadr')}`, s: 'adresat', b: true },
    { t: `Wnioskodawcy:\n1. ${v(d, 'kto')}, ${v(d, 'adres')}, PESEL ${v(d, 'pesel')}\n2. ${v(d, 'dl')}, ${v(d, 'dladr')}, PESEL ${v(d, 'dlpesel')}` },
    { t: 'Zgodny wniosek małżonków o separację', s: 'tytul' },
    { t: `Na podstawie art. 61¹ § 3 Kodeksu rodzinnego i opiekuńczego zgodnie wnosimy o orzeczenie separacji małżeństwa zawartego dnia ${dataSlownie(d.slub)} w urzędzie: ${v(d, 'usc')}, numer aktu małżeństwa: ${v(d, 'akt')}.` },
    { t: 'Wnosimy o orzeczenie separacji bez orzekania o winie.' },
    { t: 'Uzasadnienie', b: true },
    { t: `Nie mamy wspólnych małoletnich dzieci. Więzi uczuciowa, fizyczna i gospodarcza między nami nie istnieją ${bez(v(d, 'rozklad'))}. ${d.razem === 'tak' ? 'Mieszkamy pod jednym adresem, ale prowadzimy osobne gospodarstwa domowe.' : 'Mieszkamy osobno.'}` },
    { t: `${bez(v(d, 'opis'))}${(d.opis ?? '').trim() ? '.' : ''}` },
    { t: 'Oboje zgadzamy się na separację. Nie toczy się między nami inna sprawa o rozwód lub separację.' },
    { t: 'Załączniki:', b: true }, { t: '1. odpis aktu małżeństwa,', s: 'punkt' }, { t: '2. potwierdzenie opłaty 100 zł.', s: 'punkt' },
    podpis('podpis pierwszego małżonka'), podpis('podpis drugiego małżonka'),
  ],
  uwagi: (d) => [
    ...(d.mal === 'tak' ? ['Przy wspólnych małoletnich dzieciach ten wniosek nie zadziała. Jedno z Was musi złożyć pozew o separację (600 zł).'] : []),
    'Wniosek podpisują oboje małżonkowie. Opłata wynosi 100 zł.',
    'Złóż go w sądzie okręgowym właściwym dla Waszego wspólnego miejsca zamieszkania, a gdy mieszkacie osobno – dla jednego z Was.',
  ],
};

const opiekaWniosek: Pismo = {
  slug: 'wniosek-o-opieke-nad-dzieckiem', nazwa: 'Wniosek o opiekę nad dzieckiem', plik: 'wniosek-o-opieke-nad-dzieckiem',
  grupy: [
    ['Ty i pracodawca', [...osoba(), { k: 'stan', e: 'Stanowisko' }, { k: 'prac', e: 'Nazwa pracodawcy', p: 'Firma sp. z o.o.' }, { k: 'pracadr', e: 'Adres pracodawcy' }, ...GDZIE]],
    ['Wolne', [
      { k: 'spos', e: 'Jak korzystasz w tym roku?', typ: 'select', opcje: [['dni', 'w dniach (2 dni)'], ['godz', 'w godzinach']], pomoc: 'Wybór z pierwszego wniosku obowiązuje do końca roku.' },
      { k: 'od', e: 'Dzień wolnego', typ: 'date' },
      { k: 'drugi', e: 'Drugi dzień (jeśli bierzesz oba)', typ: 'date', gdy: (d) => d.spos !== 'godz' },
      { k: 'g', e: 'Liczba godzin', typ: 'number', gdy: (d) => d.spos === 'godz' },
      { k: 'pora', e: 'O której?', p: 'od 12:00 do 16:00', gdy: (d) => d.spos === 'godz' },
    ]],
    ['Dziecko i drugi rodzic', [
      { k: 'ur', e: 'Data urodzenia dziecka', typ: 'date' },
      { k: 'rodz', e: 'Drugi rodzic lub opiekun', typ: 'select', opcje: [['nie', 'nie korzysta z tej puli w tym roku'], ['czesc', 'wykorzysta część puli'], ['brak', 'nie pracuje na etacie'], ['sam', 'wychowuję dziecko bez drugiego rodzica']] },
      { k: 'ile', e: 'Ile wykorzysta drugi rodzic?', p: '1 dzień', gdy: (d) => d.rodz === 'czesc' },
    ]],
  ],
  tresc: (d) => {
    const godz = d.spos === 'godz', dwa = !godz && jestData(d.drugi), n = liczba(d.g);
    const kiedy = godz ? `w wymiarze ${n || KROPKI} godz. w dniu ${dataSlownie(d.od)}, ${v(d, 'pora', 'w godzinach ………………')}` : dwa ? `w wymiarze 2 dni: ${dataSlownie(d.od)} i ${dataSlownie(d.drugi)}` : `w wymiarze 1 dnia: ${dataSlownie(d.od)}`;
    const osw = d.rodz === 'czesc' ? `drugi rodzic lub opiekun dziecka wykorzystuje w tym roku kalendarzowym część tego zwolnienia: ${bez(v(d, 'ile'))}. Łącznie nie przekroczymy 2 dni lub 16 godzin` : d.rodz === 'brak' ? 'drugi rodzic lub opiekun dziecka nie jest zatrudniony na podstawie stosunku pracy' : d.rodz === 'sam' ? 'wychowuję dziecko bez udziału drugiego rodzica lub opiekuna' : 'drugi rodzic lub opiekun dziecka nie korzysta i nie będzie korzystać z tego zwolnienia w tym roku kalendarzowym';
    return [
      miejsce(d), { t: `${v(d, 'kto')}\n${v(d, 'adres')}\nstanowisko: ${v(d, 'stan')}` }, { t: `${v(d, 'prac')}\n${v(d, 'pracadr')}`, s: 'adresat', b: true },
      { t: 'Wniosek o zwolnienie od pracy na opiekę nad dzieckiem', s: 'tytul' },
      { t: `Na podstawie art. 188 Kodeksu pracy proszę o udzielenie zwolnienia od pracy z zachowaniem prawa do wynagrodzenia ${kiedy}${godz ? '.' : ''}` },
      { t: `W tym roku kalendarzowym korzystam ze zwolnienia w ${godz ? 'godzinach' : 'dniach'}.` },
      { t: `Oświadczam, że wychowuję dziecko w wieku do 14 lat, urodzone ${dataSlownie(d.ur)}` },
      { t: `Oświadczam też, że ${osw}.` },
      podpis('podpis pracownika'),
    ];
  },
  uwagi: (d) => {
    const u = ['Wybór dni albo godzin obowiązuje do końca roku kalendarzowego.'];
    if (jestData(d.ur) && jestData(d.od) && dodajMiesiace(d.ur, 168) <= d.od) u.unshift('W dniu wolnego dziecko ma już 14 lat, więc to zwolnienie nie przysługuje.');
    if (d.spos === 'godz' && liczba(d.g) > 16) u.unshift('Pula godzinowa to najwyżej 16 godzin w roku.');
    return u;
  },
};

const NAJEM_KAUCJA: Record<RodzajNajmu, [string, string]> = { zwykly: ['art. 6 ust. 4', 'art. 6 ust. 3'], okazjonalny: ['art. 19a ust. 5', 'art. 6 ust. 3 w związku z art. 19e'], instytucjonalny: ['art. 19f ust. 6', 'art. 6 ust. 3 w związku z art. 19j'] };
const kaucjaZ = (d: Dane) => zwrotKaucji({ wplacona: liczba(d.wp), czynszPoczatek: liczba(d.st), czynszTeraz: liczba(d.no), potracenia: liczba(d.po), wyprowadzka: jestData(d.wy) ? d.wy : undefined, dzien: jestData(d.data) ? d.data : undefined });
const kaucjaWezwanie: Pismo = {
  slug: 'wezwanie-do-zwrotu-kaucji', nazwa: 'Wezwanie do zwrotu kaucji', plik: 'wezwanie-do-zwrotu-kaucji',
  grupy: [
    ['Kto kogo wzywa?', [...osoba('Najemca (Ty)'), { k: 'dl', e: 'Właściciel mieszkania', p: 'Anna Nowak' }, { k: 'dladr', e: 'Adres właściciela' }, ...GDZIE]],
    ['Najem', [
      { k: 'typ', e: 'Rodzaj najmu', typ: 'select', opcje: [['zwykly', 'zwykły'], ['okazjonalny', 'okazjonalny'], ['instytucjonalny', 'instytucjonalny']] },
      { k: 'lokal', e: 'Adres mieszkania' }, { k: 'umowa', e: 'Data umowy', typ: 'date' }, { k: 'wy', e: 'Dzień wyprowadzki', typ: 'date' },
    ]],
    ['Kaucja', [
      { k: 'wp', e: 'Wpłacona kaucja (zł)', typ: 'number' }, { k: 'st', e: 'Czynsz przy podpisaniu umowy (zł)', typ: 'number', pomoc: 'Bez opłat za media.' }, { k: 'no', e: 'Czynsz na koniec najmu (zł)', typ: 'number' },
      { k: 'po', e: 'Potrącenia, z którymi się zgadzasz (zł)', typ: 'number' }, { k: 'dni', e: 'Dni na zapłatę', typ: 'number', wart: '7' }, { k: 'konto', e: 'Numer Twojego rachunku' },
    ]],
  ],
  tresc: (d) => {
    const r = kaucjaZ(d), [p, w] = NAJEM_KAUCJA[(d.typ as RodzajNajmu) || 'zwykly'], wp = liczba(d.wp), po = liczba(d.po);
    const l: Akapit[] = [miejsce(d), { t: `${v(d, 'kto')}\n${v(d, 'adres')}` }, { t: `${v(d, 'dl')}\n${v(d, 'dladr')}`, s: 'adresat', b: true }, { t: 'Wezwanie do zwrotu kaucji', s: 'tytul' }];
    l.push({ t: `Wzywam do zwrotu kaucji wpłaconej na podstawie umowy najmu z dnia ${dataSlownie(d.umowa)}, dotyczącej mieszkania: ${v(d, 'lokal')}. Kwotę ${kw(r.razem)} proszę przelać w terminie ${Math.floor(liczba(d.dni)) || 7} dni od otrzymania tego pisma na rachunek: ${v(d, 'konto')}.` });
    l.push({ t: 'Wyliczenie', s: 'sekcja' }, { t: `– wpłacona kaucja: ${kw(wp)},`, s: 'punkt' });
    if (r.pelna > wp) l.push({ t: `– kaucja po waloryzacji według czynszu z końca najmu (${zl(liczba(d.st))} → ${zl(liczba(d.no))}): ${zl(r.pelna)},`, s: 'punkt' });
    if (po) l.push({ t: `– uznane potrącenia: ${zl(po)},`, s: 'punkt' });
    if (r.odsetki) l.push({ t: `– odsetki ustawowe za opóźnienie do dnia pisma: ${zl(r.odsetki)}.`, s: 'punkt' });
    l.push({ t: 'Uzasadnienie', s: 'sekcja' }, { t: `Mieszkanie zostało opróżnione dnia ${jestData(d.wy) ? dataSlownie(d.wy) : `${KROPKI}.`} Zgodnie z ${p} ustawy o ochronie praw lokatorów kaucja podlega zwrotowi w ciągu miesiąca od opróżnienia lokalu.${r.termin ? ` Termin upłynął ${dataSlownie(r.termin)}` : ''}` });
    if (r.pelna > wp) l.push({ t: `Zwrot następuje w kwocie zwaloryzowanej (${w} tej ustawy).` });
    l.push({ t: 'Jeżeli Pani lub Pana zdaniem należą się inne potrącenia, proszę podać w tym samym terminie ich kwoty i podstawę oraz przesłać dowody. Zgodnie z art. 675 § 1 Kodeksu cywilnego najemca nie odpowiada za zużycie będące następstwem prawidłowego używania.' });
    l.push({ t: 'Od następnego dnia do dnia zapłaty należą się dalsze odsetki ustawowe za opóźnienie (art. 481 Kodeksu cywilnego). Po bezskutecznym upływie terminu skieruję sprawę do sądu. Pismo jest próbą pozasądowego rozwiązania sporu (art. 187 § 1 pkt 3 Kodeksu postępowania cywilnego).' }, podpis('podpis najemcy'));
    return l;
  },
  uwagi: (d) => {
    const r = kaucjaZ(d), u: string[] = [];
    if (!r.pelna) return u;
    if (r.termin && !r.poTerminie) u.push(`Właściciel ma czas do ${dataSlownie(r.termin)} Wyślij wezwanie po tym dniu.`);
    u.push(`Do zwrotu: ${zl(r.razem)}${r.odsetki ? `, w tym odsetki ${zl(r.odsetki)}` : ''}.`);
    return u;
  },
};

const CEL_NAUKI: Record<string, [string, string, number]> = {
  studia: ['na przygotowanie pracy dyplomowej oraz przygotowanie się i przystąpienie do egzaminu dyplomowego', 'pkt 4', 21],
  matura: ['w związku z przystąpieniem do egzaminu maturalnego', 'pkt 2', 6],
  zawodowy: ['w związku z przystąpieniem do egzaminu potwierdzającego kwalifikacje w zawodzie lub egzaminu zawodowego', 'pkt 3', 6],
  ekst: ['w związku z przystąpieniem do egzaminów eksternistycznych', 'pkt 1', 6],
};
const szkoleniowy: Pismo = {
  slug: 'wniosek-o-urlop-szkoleniowy', nazwa: 'Wniosek o urlop szkoleniowy', plik: 'wniosek-o-urlop-szkoleniowy',
  grupy: [
    ['Ty i pracodawca', [...osoba(), { k: 'stan', e: 'Stanowisko' }, { k: 'prac', e: 'Nazwa pracodawcy', p: 'Firma sp. z o.o.' }, { k: 'pracadr', e: 'Adres pracodawcy' }, ...GDZIE]],
    ['Nauka', [
      { k: 'cel', e: 'Na co bierzesz wolne?', typ: 'select', opcje: [['studia', 'praca dyplomowa i obrona'], ['matura', 'matura'], ['zawodowy', 'egzamin zawodowy'], ['ekst', 'egzaminy eksternistyczne']] },
      { k: 'szkola', e: 'Uczelnia lub szkoła i kierunek' },
      { k: 'egz', e: 'Planowany dzień egzaminu', typ: 'date' },
      { k: 'zgoda', e: 'Zgoda pracodawcy na naukę', typ: 'select', opcje: [['jest', 'już ją mam'], ['prosze', 'proszę o nią w tym piśmie']] },
      { k: 'zdata', e: 'Data zgody lub umowy szkoleniowej', typ: 'date', gdy: (d) => d.zgoda !== 'prosze' },
    ]],
    ['Termin wolnego', [{ k: 'od', e: 'Od', typ: 'date' }, { k: 'do', e: 'Do', typ: 'date' }, { k: 'dni', e: 'Liczba dni pracy', typ: 'number' }]],
  ],
  tresc: (d) => {
    const [opis, pkt] = CEL_NAUKI[d.cel || 'studia'], n = Math.floor(liczba(d.dni));
    const l: Akapit[] = [miejsce(d), { t: `${v(d, 'kto')}\n${v(d, 'adres')}\nstanowisko: ${v(d, 'stan')}` }, { t: `${v(d, 'prac')}\n${v(d, 'pracadr')}`, s: 'adresat', b: true }, { t: 'Wniosek o urlop szkoleniowy', s: 'tytul' }];
    if (d.zgoda === 'prosze') l.push({ t: `Proszę o wyrażenie zgody na podnoszenie przeze mnie kwalifikacji zawodowych (art. 103¹ § 1 Kodeksu pracy): ${bez(v(d, 'szkola'))}.` });
    l.push({ t: `Na podstawie art. 103¹ § 2 pkt 1 i art. 103² § 1 ${pkt} Kodeksu pracy proszę o udzielenie płatnego urlopu szkoleniowego w wymiarze ${n || KROPKI} ${n === 1 ? 'dnia' : 'dni'} pracy, od ${dataSlownie(d.od)} do ${dataSlownie(d.do)}, ${opis}.` });
    if (d.zgoda !== 'prosze') l.push({ t: `Naukę podejmuję za zgodą pracodawcy z dnia ${dataSlownie(d.zdata)}: ${bez(v(d, 'szkola'))}.` });
    l.push({ t: `Planowany termin egzaminu: ${jestData(d.egz) ? dataSlownie(d.egz) : `${KROPKI}.`} Na prośbę pracodawcy przedstawię zaświadczenie z uczelni lub szkoły.` }, podpis('podpis pracownika'));
    return l;
  },
  uwagi: (d) => {
    const u: string[] = [], [, , max] = CEL_NAUKI[d.cel || 'studia'];
    if (liczba(d.dni) > max) u.push(`Na ten cel przysługuje najwyżej ${max} dni.`);
    if (jestData(d.do) && jestData(d.egz) && d.do > d.egz) u.push('Wolne kończy się po egzaminie. Pracodawca może nie zgodzić się na dni po nim.');
    if (d.zgoda === 'prosze') u.push('Bez zgody pracodawcy na naukę urlop szkoleniowy nie przysługuje.');
    return u;
  },
};

const zaliczkaWniosek: Pismo = {
  slug: 'wniosek-o-zaliczke-na-wynagrodzenie', nazwa: 'Wniosek o zaliczkę na wynagrodzenie', plik: 'wniosek-o-zaliczke-na-wynagrodzenie',
  grupy: [
    ['Ty i pracodawca', [...osoba(), { k: 'stan', e: 'Stanowisko' }, { k: 'prac', e: 'Nazwa pracodawcy', p: 'Firma sp. z o.o.' }, { k: 'pracadr', e: 'Adres pracodawcy' }, ...GDZIE]],
    ['Zaliczka', [
      { k: 'kwota', e: 'Kwota (zł)', typ: 'number' }, { k: 'bn', e: 'To kwota', typ: 'select', opcje: [['brutto', 'brutto'], ['netto', 'na rękę']] },
      { k: 'mies', e: 'Na poczet pensji za', p: 'styczeń 2027 r.' }, { k: 'do', e: 'Potrzebuję jej do dnia', typ: 'date' },
      { k: 'forma', e: 'Wypłata', typ: 'select', opcje: [['konto', 'na konto, na które wpływa pensja'], ['inne', 'na inne konto'], ['kasa', 'w gotówce']] },
      { k: 'nr', e: 'Numer konta', gdy: (d) => d.forma === 'inne' }, { k: 'powod', e: 'Powód (nieobowiązkowo)', p: 'pilna naprawa samochodu' },
    ]],
  ],
  tresc: (d) => {
    const f = d.forma === 'inne' ? `przelewem na rachunek: ${v(d, 'nr')}` : d.forma === 'kasa' ? 'w gotówce' : 'przelewem na rachunek, na który otrzymuję pensję';
    const l: Akapit[] = [miejsce(d), { t: `${v(d, 'kto')}\n${v(d, 'adres')}\nstanowisko: ${v(d, 'stan')}` }, { t: `${v(d, 'prac')}\n${v(d, 'pracadr')}`, s: 'adresat', b: true }, { t: 'Wniosek o zaliczkę na poczet wynagrodzenia', s: 'tytul' }];
    l.push({ t: `Proszę o wypłatę zaliczki na poczet wynagrodzenia za ${v(d, 'mies')} w kwocie ${kw(liczba(d.kwota))} ${d.bn === 'netto' ? 'netto (na rękę)' : 'brutto'}, najpóźniej ${dataSlownie(d.do)}` });
    l.push({ t: `Zaliczkę proszę wypłacić ${f}.` });
    if ((d.powod ?? '').trim()) l.push({ t: `Uzasadnienie: ${bez(v(d, 'powod'))}.` });
    l.push({ t: 'Proszę o rozliczenie zaliczki przy wypłacie wynagrodzenia za wskazany miesiąc. Otrzymam wtedy pozostałą część pensji.' }, podpis('podpis pracownika'));
    return l;
  },
  uwagi: () => ['Pracodawca nie musi się zgodzić, więc podaj realną kwotę i termin.'],
};

const typo = (t: string) => t.replace(/(\d{4}) r(?=[,\s]|$)/g, '$1 r.').replace(/(\d{4}) r\./g, '$1\u00a0r.');
const TRASA: Record<string, string> = { dopracy: 'w drodze z domu do pracy', zpracy: 'w drodze z pracy do domu', inna: 'w drodze między dwoma miejscami pracy', nauka: 'w drodze między pracą a szkołą lub uczelnią', posilek: 'w drodze na posiłek lub z posiłku' };
const DOWODY: [string, string, string][] = [['dpol', 'notatka policji lub straży miejskiej', 'notatkę policji lub straży miejskiej'], ['dmed', 'karta ze szpitala, SOR lub pogotowia', 'dokumentację medyczną z udzielonej pomocy'], ['dfot', 'zdjęcia miejsca', 'zdjęcia miejsca zdarzenia'], ['dbil', 'bilet lub historia trasy w telefonie', 'bilet lub zapis trasy']];
const wypadekDroga: Pismo = {
  slug: 'zawiadomienie-o-wypadku-w-drodze-do-pracy', nazwa: 'Zawiadomienie o wypadku w drodze do pracy', plik: 'zawiadomienie-o-wypadku-w-drodze',
  grupy: [
    ['Ty i pracodawca', [...osoba(), { k: 'stan', e: 'Stanowisko' }, { k: 'prac', e: 'Nazwa pracodawcy lub zleceniodawcy', p: 'Firma sp. z o.o.' }, { k: 'pracadr', e: 'Adres pracodawcy' }, ...GDZIE]],
    ['Wypadek', [
      { k: 'wdata', e: 'Dzień wypadku', typ: 'date' }, { k: 'wgodz', e: 'Godzina', p: '7:20' },
      { k: 'trasa', e: 'Dokąd zmierzasz?', typ: 'select', opcje: [['dopracy', 'z domu do pracy'], ['zpracy', 'z pracy do domu'], ['inna', 'do drugiej pracy lub z niej'], ['nauka', 'na uczelnię lub do szkoły, albo z niej'], ['posilek', 'na posiłek lub z posiłku']] },
      { k: 'pgodz', e: 'O której zaczynasz lub kończysz pracę?', p: '8:00' },
      { k: 'wmiejsce', e: 'Miejsce wypadku', p: 'chodnik przy ul. Długiej 5 w Radomiu' },
      { k: 'opis', e: 'Co się stało?', typ: 'textarea', p: 'Poślizgnięcie na oblodzonym chodniku i upadek na prawą rękę' },
      { k: 'uraz', e: 'Uraz', p: 'złamanie nadgarstka' },
      { k: 'przerwa', e: 'Droga z przerwą lub inna niż najkrótsza?', typ: 'select', opcje: [['nie', 'nie'], ['tak', 'tak']] },
      { k: 'pwod', e: 'Powód przerwy lub innej trasy', p: 'odprowadzenie dziecka do przedszkola, ok. 5 minut', gdy: (d) => d.przerwa === 'tak' },
    ]],
    ['Dowody', [
      { k: 'swiad', e: 'Świadkowie: imię, nazwisko, telefon lub adres', typ: 'textarea' },
      ...DOWODY.map(([k, e]): Pole => ({ k, e, typ: 'checkbox' })),
      { k: 'pozno', e: 'Dlaczego zgłaszasz później? (jeśli dotyczy)', p: 'pobyt w szpitalu do 14 stycznia' },
    ]],
  ],
  tresc: (d) => {
    const zal = DOWODY.filter(([k]) => d[k]).map(([, , t]) => t);
    const l: Akapit[] = [miejsce(d), { t: `${v(d, 'kto')}\n${v(d, 'adres')}\nstanowisko: ${v(d, 'stan')}` }, { t: `${v(d, 'prac')}\n${v(d, 'pracadr')}`, s: 'adresat', b: true }, { t: 'Zawiadomienie o wypadku w drodze do pracy lub z pracy', s: 'tytul' }];
    l.push({ t: `Zawiadamiam, że w dniu ${dataSlownie(d.wdata)} o godz. ${v(d, 'wgodz')} zdarzył się mój wypadek ${TRASA[d.trasa || 'dopracy']}. Godzina rozpoczęcia lub zakończenia pracy w tym dniu: ${v(d, 'pgodz')}.` });
    l.push({ t: `Miejsce: ${bez(v(d, 'wmiejsce'))}.` }, { t: `Okoliczności: ${bez(v(d, 'opis'))}. Uraz: ${bez(v(d, 'uraz'))}.` });
    l.push({ t: d.przerwa === 'tak' ? `Przerwa w drodze lub wybór innej trasy: ${bez(v(d, 'pwod'))}. Była to życiowo uzasadniona potrzeba albo trasa najdogodniejsza ze względów komunikacyjnych.` : 'Droga była najkrótsza i nie została przerwana.' });
    if ((d.swiad ?? '').trim()) l.push({ t: `Świadkowie: ${bez(v(d, 'swiad'))}.` });
    if ((d.pozno ?? '').trim()) l.push({ t: `Przyczyna późniejszego zgłoszenia: ${bez(v(d, 'pozno'))}.` });
    l.push({ t: 'Na podstawie art. 57b ust. 3 ustawy o emeryturach i rentach z FUS oraz § 4 rozporządzenia z dnia 24 grudnia 2002 r. (t.j. Dz.U. 2013 poz. 924) proszę o sporządzenie karty wypadku w drodze do pracy lub z pracy w ciągu 14 dni i o wydanie mi jednego egzemplarza.' });
    if (zal.length) l.push({ t: `Załączam: ${zal.join(', ')}.` });
    l.push(podpis('podpis osoby poszkodowanej'));
    return l;
  },
  uwagi: (d) => {
    const u: string[] = [];
    if (!DOWODY.some(([k]) => d[k]) && !(d.swiad ?? '').trim()) u.push('Nie masz świadków ani dokumentów? Pismo i tak złóż – oświadczenie poszkodowanego też jest dowodem.');
    if (jestData(d.wdata) && jestData(d.data) && d.wdata > d.data) u.push('Data wypadku jest późniejsza niż data pisma.');
    if (jestData(d.wdata) && jestData(d.data) && (Date.parse(d.data) - Date.parse(d.wdata)) / 864e5 > 3 && !(d.pozno ?? '').trim()) u.push('Od wypadku minęło kilka dni. Wpisz, dlaczego nie udało się zgłosić go wcześniej.');
    return u;
  },
};

const TRYB_ZC: Record<string, string> = { zwykly: 'art. 39 ust. 1 i 2', spec: 'art. 41 pkt 1', los: 'art. 40 ust. 1', kleska: 'art. 40 ust. 2' };
const ZAL_ZC: [string, string, string][] = [['zdoch', 'dokumenty o dochodach', 'dokumenty potwierdzające dochód'], ['zrach', 'rachunki, recepty lub kosztorys', 'rachunki, recepty lub kosztorys'], ['zmed', 'zaświadczenie lekarskie lub orzeczenie', 'dokumentację medyczną'], ['zszk', 'zdjęcia lub protokół szkody', 'dokumentację szkody']];
const osobSlownie = (n: number) => `${n} ${n === 1 ? 'osoba' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'osoby' : 'osób'}`;
const zasilekCelowyWniosek: Pismo = {
  slug: 'wniosek-o-zasilek-celowy', nazwa: 'Wniosek o zasiłek celowy', plik: 'wniosek-o-zasilek-celowy',
  grupy: [
    ['Kto składa wniosek', [
      ...osoba(), { k: 'tel', e: 'Telefon (ułatwi umówienie wywiadu)' },
      { k: 'wimieniu', e: 'Dla kogo jest pomoc?', typ: 'select', opcje: [['nie', 'dla mnie lub mojej rodziny'], ['tak', 'dla innej osoby, za jej zgodą']] },
      { k: 'dla', e: 'Imię, nazwisko i adres tej osoby', gdy: (d) => d.wimieniu === 'tak' },
      { k: 'ops', e: 'Ośrodek pomocy społecznej', p: 'Miejski Ośrodek Pomocy Społecznej w Radomiu' }, { k: 'opsadr', e: 'Adres ośrodka' }, ...GDZIE,
    ]],
    ['Potrzeba', [
      { k: 'tryb', e: 'Sytuacja', typ: 'select', opcje: [['zwykly', 'dochód mieści się w progu'], ['spec', 'dochód jest ponad progiem'], ['los', 'strata po pożarze, zalaniu, kradzieży itp.'], ['kleska', 'strata po powodzi lub innej klęsce żywiołowej']] },
      { k: 'cel', e: 'Na co potrzebujesz pieniędzy?', p: 'zakup 1 tony opału' }, { k: 'kwota', e: 'Kwota (zł)', typ: 'number' },
      { k: 'opis', e: 'Dlaczego nie pokryjesz tego bez pomocy?', typ: 'textarea', p: 'Od listopada jestem na zasiłku dla bezrobotnych, a leki kosztują 300 zł miesięcznie' },
      { k: 'pilne', e: 'Sprawa jest pilna', typ: 'checkbox' }, { k: 'pilneopis', e: 'Co się stanie bez szybkiej pomocy?', p: 'brak ogrzewania w mieszkaniu z małym dzieckiem', gdy: (d) => !!d.pilne },
    ]],
    ['Dochód i wypłata', [
      { k: 'osoby', e: 'Liczba osób w gospodarstwie', typ: 'number' }, { k: 'dochod', e: 'Dochód netto wszystkich osób w ostatnim miesiącu (zł)', typ: 'number' },
      { k: 'zrodlo', e: 'Z czego pochodzi?', p: 'emerytura, zasiłek pielęgnacyjny' },
      { k: 'nr', e: 'Numer konta (puste = wypłata w kasie)' }, ...ZAL_ZC.map(([k, e]): Pole => ({ k, e, typ: 'checkbox' })),
    ]],
  ],
  tresc: (d) => {
    const n = Math.floor(liczba(d.osoby)), tryb = d.tryb || 'zwykly', zal = ZAL_ZC.filter(([k]) => d[k]).map(([, , t]) => t);
    const l: Akapit[] = [miejsce(d), { t: `${v(d, 'kto')}\n${v(d, 'adres')}\ntel. ${v(d, 'tel')}` }, { t: `${v(d, 'ops')}\n${v(d, 'opsadr')}`, s: 'adresat', b: true }, { t: tryb === 'spec' ? 'Wniosek o specjalny zasiłek celowy' : 'Wniosek o zasiłek celowy', s: 'tytul' }];
    l.push({ t: `Na podstawie ${TRYB_ZC[tryb]} ustawy z dnia 12 marca 2004 r. o pomocy społecznej proszę o przyznanie ${tryb === 'spec' ? 'specjalnego zasiłku celowego' : 'zasiłku celowego'} w kwocie ${kw(liczba(d.kwota))} na: ${bez(v(d, 'cel'))}.` });
    if (d.wimieniu === 'tak') l.push({ t: `Wniosek składam dla: ${bez(v(d, 'dla'))}, za zgodą tej osoby (art. 102 ust. 1 ustawy).` });
    l.push({ t: `Uzasadnienie: ${bez(v(d, 'opis'))}.` });
    l.push({ t: `Gospodarstwo domowe: ${n ? osobSlownie(n) : KROPKI}. Łączny dochód netto z miesiąca przed złożeniem wniosku: ${kw(liczba(d.dochod))}. Źródła dochodu: ${bez(v(d, 'zrodlo'))}.` });
    if (d.pilne) l.push({ t: `Sprawa nie cierpi zwłoki: ${bez(v(d, 'pilneopis'))}. Proszę o przeprowadzenie wywiadu środowiskowego w terminie do 2 dni roboczych (§ 3 ust. 3 rozporządzenia z dnia 8 kwietnia 2021 r. w sprawie rodzinnego wywiadu środowiskowego).` });
    if (tryb === 'los' || tryb === 'kleska') l.push({ t: 'Proszę o przyznanie pomocy niezależnie od dochodu i bez obowiązku zwrotu (art. 40 ust. 3 ustawy).' });
    l.push({ t: 'Jeżeli ośrodek uzna, że w tej sytuacji właściwa jest inna forma pomocy, proszę o rozpatrzenie wniosku także w tym zakresie. Zgadzam się na przeprowadzenie wywiadu środowiskowego.' });
    l.push({ t: (d.nr ?? '').trim() ? `Zasiłek proszę wypłacić na rachunek: ${v(d, 'nr')}.` : 'Zasiłek proszę wypłacić w kasie lub w inny sposób ustalony z ośrodkiem.' });
    if (zal.length) l.push({ t: `Załączam: ${zal.join(', ')}.` });
    l.push(podpis('podpis osoby składającej wniosek'));
    return l;
  },
  uwagi: (d) => {
    const u: string[] = [], n = Math.floor(liczba(d.osoby)), doch = liczba(d.dochod), tryb = d.tryb || 'zwykly';
    if (n && (d.dochod ?? '').trim()) {
      const r = zasilekCelowy(n, doch);
      if (tryb === 'zwykly' && doch > r.prog) u.push(`Dochód przekracza próg ${zl(r.prog)}. Wybierz „dochód jest ponad progiem”, a powstanie wniosek o specjalny zasiłek celowy.${r.sciezka === 'zywnosc' ? ` Na samą żywność obowiązuje wyższy próg: ${zl(r.progZywnosc)}.` : ''}`);
      if (tryb === 'spec' && doch <= r.prog) u.push(`Dochód mieści się w progu ${zl(r.prog)}. Wystarczy zwykły zasiłek celowy.`);
      if (tryb === 'spec' && liczba(d.kwota) > r.specjalnyMax) u.push(`Specjalny zasiłek celowy może wynieść najwyżej ${zl(r.specjalnyMax)}.`);
      if (tryb === 'zwykly' && r.okresowy) u.push('Przy takim dochodzie poproś też o zasiłek okresowy. Należy się po spełnieniu warunków, a celowy zależy od decyzji ośrodka.');
    }
    if (d.wimieniu === 'tak') u.push('Dołącz pisemną zgodę osoby, dla której prosisz o pomoc.');
    return u;
  },
};

/** Wniosek o urlop wypoczynkowy: Kodeks pracy art. 154², 161–163, 167², 168, 174, 182¹g */
const rodzUrl = (d: Dane) => d.rodz || 'wyp';
const URLOPY: Record<string, [string, string, string]> = {
  wyp: ['urlop wypoczynkowy', 'urlopu wypoczynkowego', 'Wniosek o urlop wypoczynkowy'],
  zalegly: ['zaległy urlop z poprzedniego roku', 'zaległego urlopu wypoczynkowego', 'Wniosek o zaległy urlop wypoczynkowy'],
  zadanie: ['urlop na żądanie', 'urlopu na żądanie', 'Wniosek o urlop na żądanie'],
  mac: ['urlop od razu po macierzyńskim lub rodzicielskim', 'urlopu wypoczynkowego', 'Wniosek o urlop wypoczynkowy'],
  bezp: ['urlop bezpłatny', 'urlopu bezpłatnego', 'Wniosek o urlop bezpłatny'],
};
const PO_URLOPIE: [string, string][] = [['macierzyńskiego', 'macierzyńskim'], ['rodzicielskiego', 'rodzicielskim'], ['ojcowskiego', 'ojcowskim']];
/** Dni pracy w zakresie (poniedziałek–piątek bez świąt); własna liczba z formularza ma pierwszeństwo. */
export function dniUrlopu(d: Dane) {
  const z = jestData(d.od) && jestData(d.do) && d.do >= d.od ? zakres(d.od, d.do) : null;
  return { dni: Math.floor(liczba(d.dni)) || z?.dniRobocze || 0, kalendarzowe: z?.dniKalendarzowe ?? 0, swieta: z?.swieta.filter((s) => ![0, 6].includes(dzienTygodnia(s.data))) ?? [] };
}
const slDni = (n: number) => `${n} ${n === 1 ? 'dzień' : 'dni'}`;
const urlopWniosek: Pismo = {
  slug: 'wniosek-o-urlop', nazwa: 'Wniosek o urlop wypoczynkowy', plik: 'wniosek-o-urlop',
  druki: [{ plik: 'wniosek-o-urlop-wzor', pola: ['imię, nazwisko i stanowisko', 'nazwa i adres pracodawcy'], nazwa: 'Wniosek o urlop wypoczynkowy – wzór do wypełnienia', podpis: 'pusty druk PDF', stopka: 'Wypełnij online i policz dni urlopu:' }],
  grupy: [
    ['Jaki urlop?', [
      { k: 'rodz', e: 'Rodzaj urlopu', typ: 'select', opcje: Object.entries(URLOPY).map(([k, [n]]) => [k, n] as [string, string]) },
      { k: 'po', e: 'Po jakim urlopie?', typ: 'select', opcje: PO_URLOPIE.map(([a, b]) => [a, `po ${b}`] as [string, string]), gdy: (d) => rodzUrl(d) === 'mac' },
      { k: 'od', e: 'Pierwszy dzień urlopu', typ: 'date' },
      { k: 'do', e: 'Ostatni dzień urlopu', typ: 'date' },
      { k: 'dni', e: 'Liczba dni pracy (nieobowiązkowo)', typ: 'number', pomoc: 'Puste pole policzymy sami: od poniedziałku do piątku, bez świąt. Przy innym grafiku wpisz własną liczbę.', gdy: (d) => rodzUrl(d) !== 'bezp' },
      { k: 'rok', e: 'Za jaki rok jest zaległy urlop?', typ: 'number', p: '2026', gdy: (d) => rodzUrl(d) === 'zalegly' },
      { k: 'powod', e: 'Powód (nieobowiązkowo)', p: 'wyjazd zagraniczny', gdy: (d) => rodzUrl(d) === 'bezp' },
      { k: 'powrot', e: 'Poproś o możliwość wcześniejszego powrotu', typ: 'checkbox', gdy: (d) => rodzUrl(d) === 'bezp' },
    ]],
    ['Ty i pracodawca', [{ k: 'kto', e: 'Imię i nazwisko', p: 'Jan Kowalski' }, { k: 'adres', e: 'Stanowisko lub dział', p: 'magazynier, dział wysyłki' }, { k: 'prac', e: 'Nazwa pracodawcy', p: 'Firma sp. z o.o.' }, { k: 'pracadr', e: 'Adres pracodawcy', p: 'ul. Długa 5, 30-002 Kraków' }, ...GDZIE]],
    ['Dodatki', [
      { k: 'zast', e: 'Kto zastąpi cię w tym czasie? (nieobowiązkowo)', p: 'Anna Nowak' },
      { k: 'decyzja', e: 'Dodaj miejsce na decyzję pracodawcy', typ: 'checkbox', gdy: (d) => !['zadanie', 'mac'].includes(rodzUrl(d)) },
    ]],
  ],
  tresc: (d) => {
    const r = rodzUrl(d), { dni } = dniUrlopu(d), jeden = jestData(d.od) && d.od === d.do;
    const l: Akapit[] = [miejsce(d), { t: `${v(d, 'kto')}\n${v(d, 'adres')}`, s: 'tekst' }, { t: `${v(d, 'prac')}\n${v(d, 'pracadr')}`, s: 'adresat', b: true }, { t: d._druk ? 'Wniosek o urlop' : URLOPY[r][2], s: 'tytul' }];
    const okres = jeden ? `w dniu ${bez(dataSlownie(d.od))}` : `od ${dataSlownie(d.od)} do ${bez(dataSlownie(d.do))}`;
    if (d._druk) l.push({ t: `Proszę o udzielenie mi urlopu wypoczynkowego / zaległego za rok ………… / na żądanie / bezpłatnego* od ${KROPKI} do ${KROPKI}, w liczbie ………… dni pracy.` });
    else {
      const ile = r === 'bezp' ? '' : `, w liczbie ${dni ? `${dni} dni pracy` : '………… dni pracy'}`.replace(/ 1 dni pracy/, ' 1 dnia pracy');
      const podst = { wyp: 'Proszę o udzielenie mi', zalegly: 'Proszę o udzielenie mi', zadanie: 'Na podstawie art. 167² Kodeksu pracy żądam udzielenia mi', mac: `Na podstawie art. ${d.po === 'rodzicielskiego' ? '182¹g w związku z art. 163 § 3' : d.po === 'ojcowskiego' ? '182³ § 3 w związku z art. 163 § 3' : '163 § 3'} Kodeksu pracy proszę o udzielenie mi`, bezp: 'Na podstawie art. 174 § 1 Kodeksu pracy proszę o udzielenie mi' }[r]!;
      const nazwa = r === 'zadanie' ? 'urlopu' : r === 'zalegly' ? `zaległego urlopu wypoczynkowego za rok ${v(d, 'rok', '…………')}` : r === 'mac' ? `urlopu wypoczynkowego bezpośrednio po zakończeniu urlopu ${d.po || PO_URLOPIE[0][0]},` : URLOPY[r][1];
      l.push({ t: `${podst} ${nazwa} ${okres}${ile}.` });
      if (r === 'bezp' && d.powod?.trim()) l.push({ t: `Powód: ${bez(d.powod)}.` });
      if (r === 'bezp' && d.powrot) l.push({ t: 'Proszę też o możliwość wcześniejszego powrotu do pracy, w dniu uzgodnionym z pracodawcą.' });
    }
    if (d.zast?.trim()) l.push({ t: `W czasie urlopu zastąpi mnie: ${bez(d.zast)}.` });
    l.push(podpis('podpis pracownika'));
    if (d._druk || (d.decyzja && !['zadanie', 'mac'].includes(r))) l.push({ t: `Decyzja pracodawcy: wyrażam zgodę / nie wyrażam zgody*\n\n${KROPKI}\ndata i podpis pracodawcy` }, { t: '* niepotrzebne skreślić', s: 'maly' });
    return l;
  },
  uwagi: (d) => {
    const r = rodzUrl(d), { dni, kalendarzowe, swieta } = dniUrlopu(d), u: string[] = [];
    if (jestData(d.od) && jestData(d.do) && d.do < d.od) return ['Ostatni dzień urlopu jest wcześniejszy niż pierwszy. Sprawdź daty.'];
    if (r !== 'bezp' && dni) u.push(`Zużyjesz ${slDni(dni)} urlopu${kalendarzowe > dni ? `, a wolnego będzie ${slDni(kalendarzowe)}` : ''}.`);
    if (r !== 'bezp' && swieta.length && !liczba(d.dni)) u.push(`Urlopu nie zabiera: ${swieta.map((s) => `${s.nazwa} (${bez(dataSlownie(s.data)).replace(/ \d{4} r$/, '')})`).join(', ')}.`);
    if (r === 'zadanie') {
      if (dni > 4) u.push('Na żądanie można wziąć najwyżej 4 dni w roku. Na resztę złóż zwykły wniosek.');
      if (jestData(d.data) && jestData(d.od) && d.data > d.od) u.push('Żądanie trzeba zgłosić najpóźniej w dniu rozpoczęcia urlopu.');
    }
    if (r === 'zalegly' && liczba(d.rok) && jestData(d.do) && d.do > `${liczba(d.rok) + 1}-09-30`) u.push(`Zaległy urlop za ${liczba(d.rok)} r. pracodawca powinien udzielić do 30 września ${liczba(d.rok) + 1} r. Po tym dniu urlop nie przepada, ale firmie grozi kara.`);
    if (r === 'mac') u.push('Pracodawca musi uwzględnić ten wniosek, jeśli urlop zaczyna się od razu po poprzednim.');
    if (r === 'bezp') {
      u.push('Urlop bezpłatny zależy od zgody pracodawcy. Nie dostaniesz za ten czas pensji.');
      if (kalendarzowe > 30) u.push('Po 30 dniach kończy się ubezpieczenie zdrowotne z tej pracy.');
    }
    return u;
  },
};

/** Okres wypowiedzenia słownie: 1 dzień, 2 tygodnie, 3 miesiące. */
const slOkres = (n: number, j?: string) => (j === 'tyg' ? tyg(n) : j === 'mies' ? `${n} ${n === 1 ? 'miesiąc' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'miesiące' : 'miesięcy'}` : slDni(n));
/** Wypowiedzenie umowy zlecenia: Kodeks cywilny art. 746, 750, 77 § 2, 111 i 112 */
const stronaZl = (d: Dane) => d.strona || 'wykonawca';
const JEDN: [string, string][] = [['dni', 'dni'], ['tyg', 'tygodnie'], ['mies', 'miesiące']];
/** Ostatni dzień zlecenia: dzień doręczenia albo koniec okresu z umowy (art. 111 i 112 KC). */
export function koniecZlecenia(d: Dane): string {
  if (stronaZl(d) === 'porozumienie') return jestData(d.rozw) ? d.rozw : '';
  if (!jestData(d.dor)) return '';
  const n = Math.floor(liczba(d.ile));
  if (d.okres !== 'umowa') return d.dor;
  if (!n) return '';
  const k = d.jedn === 'mies' ? dodajMiesiace(d.dor, n) : dodajDni(d.dor, d.jedn === 'tyg' ? n * 7 : n);
  return d.koniecmies ? dodajDni(dodajMiesiace(`${k.slice(0, 7)}-01`, 1), -1) : k;
}
const zlecenieWyp: Pismo = {
  slug: 'wypowiedzenie-umowy-zlecenia', nazwa: 'Wypowiedzenie umowy zlecenia', plik: 'wypowiedzenie-umowy-zlecenia',
  druki: [
    { plik: 'wypowiedzenie-umowy-zlecenia-wzor', pola: ['imię, nazwisko (nazwa) i adres wypowiadającego', 'imię, nazwisko (nazwa) i adres drugiej strony'], nazwa: 'Wypowiedzenie umowy zlecenia – wzór do wypełnienia', podpis: 'pusty druk PDF', stopka: 'Wypełnij online i policz ostatni dzień umowy:' },
    { plik: 'rozwiazanie-umowy-zlecenia-za-porozumieniem-stron-wzor', pola: ['imię, nazwisko (nazwa) i adres', 'imię, nazwisko (nazwa) i adres drugiej strony'], nazwa: 'Rozwiązanie umowy zlecenia za porozumieniem stron – wzór do wypełnienia', podpis: 'pusty druk porozumienia stron PDF', stopka: 'Wypełnij online:', dane: { strona: 'porozumienie' } },
  ],
  grupy: [
    ['Kto i jak kończy umowę?', [
      { k: 'strona', e: 'Rodzaj pisma', typ: 'select', opcje: [['wykonawca', 'wypowiadam jako zleceniobiorca'], ['zlecajacy', 'wypowiadam jako zleceniodawca'], ['porozumienie', 'proponuję porozumienie stron']] },
      { k: 'okres', e: 'Czy umowa podaje okres wypowiedzenia?', typ: 'select', opcje: [['nie', 'nie, kończę od razu'], ['umowa', 'tak, z umowy'], ['wazny', 'tak, ale mam ważny powód, żeby skończyć od razu']], gdy: (d) => stronaZl(d) !== 'porozumienie' },
      { k: 'ile', e: 'Długość okresu wypowiedzenia', typ: 'number', p: '14', gdy: (d) => stronaZl(d) !== 'porozumienie' && d.okres === 'umowa' },
      { k: 'jedn', e: 'Jednostka', typ: 'select', opcje: JEDN, gdy: (d) => stronaZl(d) !== 'porozumienie' && d.okres === 'umowa' },
      { k: 'koniecmies', e: 'Umowa mówi: „ze skutkiem na koniec miesiąca”', typ: 'checkbox', gdy: (d) => stronaZl(d) !== 'porozumienie' && d.okres === 'umowa' },
      { k: 'powod', e: 'Ważny powód', typ: 'textarea', p: 'brak zapłaty za październik i listopad 2026 r.', pomoc: 'Bez okresu z umowy pole możesz zostawić puste.', gdy: (d) => stronaZl(d) !== 'porozumienie' && d.okres !== 'umowa' },
    ]],
    ['Strony', [...osoba('Twoje imię i nazwisko lub nazwa firmy'), { k: 'druga', e: 'Druga strona umowy', p: 'Firma sp. z o.o.' }, { k: 'drugadr', e: 'Adres drugiej strony', p: 'ul. Długa 5, 30-002 Kraków' }]],
    ['Umowa i daty', [
      { k: 'umowa', e: 'Data zawarcia umowy', typ: 'date' },
      { k: 'nr', e: 'Numer umowy (jeśli jest)', p: '12/2026' },
      { k: 'przedm', e: 'Czego dotyczyło zlecenie?', p: 'obsługa klienta w sklepie' },
      ...GDZIE,
      { k: 'dor', e: 'Dzień doręczenia pisma', typ: 'date', pomoc: 'Od niego liczymy koniec umowy.', gdy: (d) => stronaZl(d) !== 'porozumienie' },
      { k: 'rozw', e: 'Ostatni dzień umowy', typ: 'date', gdy: (d) => stronaZl(d) === 'porozumienie' },
    ]],
    ['Rozliczenie', [
      { k: 'godz', e: 'Nierozliczone godziny (nieobowiązkowo)', typ: 'number', gdy: (d) => stronaZl(d) === 'wykonawca' },
      { k: 'konto', e: 'Rachunek do wypłaty (nieobowiązkowo)', gdy: (d) => stronaZl(d) === 'wykonawca' },
      { k: 'zwrot', e: 'Co druga strona ma oddać? (nieobowiązkowo)', p: 'laptop, identyfikator i klucze', gdy: (d) => stronaZl(d) === 'zlecajacy' },
    ]],
  ],
  tresc: (d) => {
    const st = stronaZl(d), k = koniecZlecenia(d), por = st === 'porozumienie', n = Math.floor(liczba(d.ile));
    const umowa = `umowę zlecenia${d.nr?.trim() ? ` nr ${d.nr.trim()}` : ''} zawartą dnia ${bez(dataSlownie(d.umowa)).replace(/ r$/, ' r.')} (przedmiot: ${bez(v(d, 'przedm'))})`;
    const l: Akapit[] = [miejsce(d), { t: `${v(d, 'kto')}\n${v(d, 'adres')}` }, { t: `${v(d, 'druga')}\n${v(d, 'drugadr')}`, s: 'adresat', b: true }, { t: por ? 'Rozwiązanie umowy zlecenia za porozumieniem stron' : 'Wypowiedzenie umowy zlecenia', s: 'tytul' }];
    if (por) {
      l.push({ t: `Proponuję rozwiązać za porozumieniem stron ${umowa}. Umowa rozwiąże się z dniem ${dataSlownie(k)}` });
      l.push({ t: 'Wynagrodzenie za czynności wykonane do tego dnia zostanie wypłacone na zasadach określonych w umowie. Strony nie mają wobec siebie innych roszczeń z powodu wcześniejszego zakończenia umowy.' });
    } else {
      l.push({ t: `Na podstawie art. 746 ${d._druk ? '' : st === 'zlecajacy' ? '§ 1 ' : '§ 2 '}Kodeksu cywilnego wypowiadam ${umowa}.` });
      if (d._druk) l.push({ t: `Wypowiedzenie następuje ze skutkiem natychmiastowym / z zachowaniem okresu wypowiedzenia wynoszącego ${KROPKI}*. Umowa rozwiąże się z dniem ${KROPKI}` }, { t: `Powód (jeśli jest potrzebny):${LINIE}` });
      else if (d.okres === 'umowa') l.push({ t: `Zachowuję okres wypowiedzenia z umowy, który wynosi ${n ? slOkres(n, d.jedn) : KROPKI}${d.koniecmies ? ', ze skutkiem na koniec miesiąca' : ''}. Umowa rozwiąże się z dniem ${dataSlownie(k)}` });
      else {
        l.push({ t: `Wypowiedzenie następuje ze skutkiem natychmiastowym. Umowa rozwiąże się z dniem doręczenia tego pisma${k ? `, czyli ${dataSlownie(k)}` : '.'}` });
        if (d.okres === 'wazny' || d.powod?.trim()) l.push({ t: `Wypowiadam umowę z ważnego powodu: ${bez(v(d, 'powod'))}.` });
      }
      if (d._druk) l.push({ t: 'Proszę o rozliczenie czynności wykonanych do dnia rozwiązania umowy.' });
      else if (st === 'wykonawca') l.push({ t: `Proszę o wypłatę wynagrodzenia za czynności wykonane do dnia rozwiązania umowy${liczba(d.godz) ? `, w tym za nierozliczone godziny (${String(liczba(d.godz)).replace('.', ',')} h)` : ''}${d.konto?.trim() ? `, na rachunek: ${bez(d.konto)}` : ''}.` });
      else l.push({ t: `Wynagrodzenie za czynności wykonane do dnia rozwiązania umowy zostanie wypłacone na podstawie zestawienia godzin lub rachunku.${d.zwrot?.trim() ? ` Proszę o zwrot: ${bez(d.zwrot)}.` : ''}` });
    }
    l.push(podpis(por ? 'podpis' : d._druk ? 'podpis wypowiadającego' : st === 'zlecajacy' ? 'podpis zleceniodawcy' : 'podpis zleceniobiorcy'));
    l.push({ t: `${por ? 'Wyrażam zgodę na rozwiązanie umowy na tych warunkach.' : 'Potwierdzam otrzymanie pisma.'}\n\n${KROPKI}\ndata i podpis drugiej strony` });
    if (d._druk && !por) l.push({ t: '* niepotrzebne skreślić', s: 'maly' });
    return l;
  },
  uwagi: (d) => {
    const st = stronaZl(d), k = koniecZlecenia(d), u: string[] = [];
    if (k) u.push(`Ostatni dzień umowy: ${dataSlownie(k)}`);
    if (st === 'porozumienie') { u.push('Porozumienie działa dopiero po podpisie obu stron.'); return u; }
    if (d.okres === 'wazny' && !d.powod?.trim()) u.push('Opisz ważny powód. Bez niego obowiązuje okres z umowy.');
    if (d.okres !== 'umowa' && d.okres !== 'wazny') u.push(d.powod?.trim() ? 'Zachowaj dowody na ten powód.' : 'Przy płatnym zleceniu bez ważnego powodu druga strona może żądać naprawienia szkody.');
    return u;
  },
};

export const PISMA: Record<string, Pismo> = Object.fromEntries([wypowiedzenie, ppk, zal, raty, wezwanie, prowizja, restr, macierzynski, rodzicielski, swiadectwo, najem, pozyczka, separacjaWniosek, opiekaWniosek, kaucjaWezwanie, szkoleniowy, zaliczkaWniosek, wypadekDroga, zasilekCelowyWniosek, urlopWniosek, zlecenieWyp].map((p) => [p.slug, { ...p, tresc: (d: Dane) => p.tresc(d).map((a) => ({ ...a, t: typo(a.t) })) }]));
export const domyslne = (p: Pismo): Dane => Object.fromEntries(p.grupy.flatMap(([, x]) => x).map((f) => [f.k, f.wart ?? (f.typ === 'select' ? f.opcje![0][0] : '')]));
/** Pusty druk do wypełnienia długopisem: neutralne warianty, dłuższe wykropkowane pola i opisy pod nimi. */
export function pustyDruk(p: Pismo, druk: Druk | undefined = p.druki?.[0]): Akapit[] {
  const l = p.tresc({ ...domyslne(p), ...druk?.dane, _druk: '1' }).map((a) => ({
    ...a, t: a.t.split('\n').map((w) => (w === KROPKI ? '…'.repeat(a.s === 'podpis' ? 16 : 19) : /^…+$/.test(w) ? w : w.replaceAll(KROPKI, '…'.repeat(13)))).join('\n'),
  }));
  if (!druk) return l;
  const opisy: Akapit[] = [{ t: 'miejscowość i data', s: 'opisP' }, { t: druk.pola[0], s: 'opisL' }, { t: druk.pola[1], s: 'opisA' }];
  return l.flatMap((a, i) => (opisy[i] ? [{ ...a, b: false }, opisy[i]] : [a]));
}
