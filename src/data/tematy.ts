// Tematy poradników – druga warstwa nawigacji pod działami. Każdy poradnik należy do dokładnie jednego tematu
// (pilnuje tego tests/tematy.test.ts). Strony: /poradniki/temat/<slug>/. Kolejność poradników = kolejność na liście
// (najważniejsze na początku). Kolor tematu bierzemy z działu (sekcja).

export interface Temat {
  slug: string;
  nazwa: string;
  /** krótki opis do kart i menu */
  opis: string;
  /** wstęp na stronie tematu (1–3 zdania) */
  lead: string;
  meta_title: string;
  meta_description: string;
  sekcja: 'praca' | 'firma' | 'kredyty' | 'oszczedzanie';
  poradniki: string[];
}

export const TEMATY: Temat[] = [
  {
    slug: 'podatki-pit',
    nazwa: 'Podatki PIT i ulgi',
    opis: 'Rozliczenie roczne, PIT-y, ulgi i zwrot podatku.',
    lead: 'Jak rozliczyć PIT, które ulgi Ci przysługują i kiedy przyjdzie zwrot. Przy każdym poradniku jest kalkulator, w którym sprawdzisz to na swoich liczbach.',
    meta_title: 'Podatki PIT i ulgi - poradniki | Policzalnia',
    meta_description: 'Poradniki o PIT: rozliczenie roczne krok po kroku, PIT-37, PIT-11, PIT-2, ulgi na dzieci, dla młodych i seniorów, zwrot i dopłata podatku.',
    sekcja: 'praca',
    poradniki: [
      'jak-rozliczyc-pit', 'ulgi-podatkowe', 'zwrot-podatku', 'pit-37', 'pit-11', 'pit-2', 'ulga-na-dzieci', 'samotny-rodzic-pit', 'pit-za-zmarlego', 'co-jest-zwolnione-z-pit', 'vinted-olx-podatek', 'ulga-dla-mlodych',
      'ulga-dla-seniora', 'ulga-dla-rodzin-4plus', 'ulga-na-powrot', 'wspolne-rozliczenie-z-malzonkiem', 'drugi-prog-podatkowy', 'kwota-wolna-od-podatku',
      'koszty-uzyskania-przychodu', 'podatek-przed-koncem-roku', 'doplata-podatku', 'korekta-pit', 'zaswiadczenie-o-dochodach', 'dochody-z-zagranicy', 'rozliczenie-podatku-z-niemiec', 'zwrot-podatku-z-holandii',
      'ulga-rehabilitacyjna', 'ulga-internetowa', 'darowizny-w-pit', '1-5-procent-podatku', 'zmiany-od-1-stycznia-2027',
    ],
  },
  {
    slug: 'praca-i-umowy',
    nazwa: 'Praca, umowy i urlopy',
    opis: 'Umowy, czas pracy, urlopy, L4 i dodatki od pracodawcy.',
    lead: 'Prawa pracownika i zleceniobiorcy: umowy, czas pracy, urlopy, chorobowe, odejście z pracy oraz dodatki i świadczenia od pracodawcy.',
    meta_title: 'Praca, umowy i urlopy - poradniki | Policzalnia',
    meta_description: 'Poradniki dla pracowników: umowa zlecenie i o dzieło, czas pracy, urlop na żądanie, L4, wypowiedzenie, zwolnienie z pracy, płaca minimalna.',
    sekcja: 'praca',
    poradniki: [
      'pierwsza-praca', 'placa-minimalna', 'podwyzki-w-budzetowce', 'wynagrodzenie-nauczycieli', 'umowa-zlecenie-prawa', 'umowa-o-dzielo-kiedy-mozna', 'umowa-na-czas-okreslony', 'czas-pracy',
      'dni-wolne-2027', 'praca-w-swieta', 'praca-w-niedziele', 'praca-zdalna', 'urlop-na-zadanie', 'urlop-okolicznosciowy', 'urlop-bezplatny', 'urlop-szkoleniowy', 'zalegly-urlop', 'urlop-czy-ekwiwalent', 'l4-80-czy-100', 'l4-w-ciazy', 'kontrola-l4',
      'zasilek-chorobowy-po-ustaniu-zatrudnienia', 'swiadczenie-rehabilitacyjne', 'wypadek-przy-pracy', 'odprawa-posmiertna', 'wypowiedzenie-czy-porozumienie', 'zwolnienie-z-pracy', 'zwolnienie-dyscyplinarne', 'mobbing', 'swiadectwo-pracy', 'badania-lekarskie-do-pracy', 'utrata-pracy-urzad-pracy', 'zasilek-dla-bezrobotnych-komu-przysluguje', 'dobrowolna-skladka-zdrowotna',
      'delegacja-zagraniczna', 'karta-ekuz', 'premia-swiateczna', 'zaliczka-na-wynagrodzenie', 'swiadczenie-urlopowe', 'wczasy-pod-grusza', 'nagroda-jubileuszowa',
      'trzynastka', 'koszt-pracownika',
    ],
  },
  {
    slug: 'rodzina-i-swiadczenia',
    nazwa: 'Rodzina i świadczenia',
    opis: '800 plus, zasiłki, urlopy rodzicielskie i dodatki.',
    lead: 'Świadczenia dla rodzin i opiekunów: kto je dostanie, ile wynoszą, jakie są kryteria dochodowe i gdzie złożyć wniosek.',
    meta_title: 'Rodzina i świadczenia - poradniki | Policzalnia',
    meta_description: 'Poradniki o świadczeniach: 800 plus, babciowe, becikowe, zasiłek rodzinny, fundusz alimentacyjny, świadczenie pielęgnacyjne, urlop ojcowski.',
    sekcja: 'praca',
    poradniki: [
      '800-plus', 'dobry-start-300-plus', 'karta-duzej-rodziny', 'kindergeld', 'elterngeld', 'aktywny-rodzic', 'becikowe', 'zasilek-rodzinny', 'urlop-macierzynski', 'urlop-rodzicielski', 'urlop-ojcowski', 'urlop-wychowawczy', 'opieka-nad-dzieckiem-2-dni', 'fundusz-alimentacyjny', 'podwyzszenie-alimentow', 'obnizenie-alimentow', 'alimenty-na-pelnoletnie-dziecko', 'podzial-majatku-po-rozwodzie', 'rozwod-krok-po-kroku', 'separacja', 'intercyza', 'kosiniakowe', 'alimenty-w-pit',
      'orzeczenie-o-niepelnosprawnosci', 'swiadczenie-pielegnacyjne', 'zasilek-pielegnacyjny', 'swiadczenie-wspierajace-wniosek', 'zasilek-celowy', 'dodatek-mieszkaniowy', 'bon-cieplowniczy', 'zasilek-pogrzebowy',
    ],
  },
  {
    slug: 'emerytura-i-renta',
    nazwa: 'Emerytura i renta',
    opis: 'Kiedy przejść na emeryturę, dorabianie, renty i dodatki.',
    lead: 'Emerytura krok po kroku: kiedy złożyć wniosek, ile można dorobić, jak rozliczyć PIT oraz jakie renty i dodatki przysługują seniorom.',
    meta_title: 'Emerytura i renta - poradniki | Policzalnia',
    meta_description: 'Poradniki dla seniorów: kiedy przejść na emeryturę, wcześniejsza emerytura, praca na emeryturze, 13. emerytura, renta rodzinna i socjalna.',
    sekcja: 'praca',
    poradniki: [
      'kiedy-przejsc-na-emeryture', 'wczesniejsza-emerytura', 'swiadczenie-przedemerytalne', 'praca-na-emeryturze', 'legitymacja-emeryta', '13-emerytura', 'odprawa-emerytalna',
      'pit-dla-emeryta', 'emerytura-krus', 'emerytura-z-niemiec', 'renta-rodzinna', 'renta-socjalna', 'mama-4-plus', 'bon-senioralny', 'dodatek-pielegnacyjny',
    ],
  },
  {
    slug: 'wlasna-firma',
    nazwa: 'Własna firma i B2B',
    opis: 'Forma opodatkowania, ZUS, VAT, KSeF i rozliczenia firmy.',
    lead: 'Dla jednoosobowej działalności i spółek: wybór formy opodatkowania, ulgi w ZUS, VAT, kasa fiskalna, KSeF i roczne zeznania.',
    meta_title: 'Własna firma i B2B - poradniki | Policzalnia',
    meta_description: 'Poradniki dla firm: z etatu na B2B, ryczałt czy liniowy, ulga na start, wakacje składkowe, zwolnienie z VAT, KSeF, PIT-28 i PIT-36.',
    sekcja: 'firma',
    poradniki: [
      'z-etatu-na-b2b', 'ryczalt-czy-liniowy', 'karta-podatkowa', 'dzialalnosc-nierejestrowana', 'ulga-na-start', 'wakacje-skladkowe', 'zawieszenie-dzialalnosci', 'zwolnienie-z-vat',
      'ksef-2027', 'kasa-fiskalna', 'pit-28', 'pit-36', 'pit-36l', 'zaleglosci-w-zus', 'ip-box-korekta-wstecz', 'wyplata-ze-spolki-estonski-cit',
    ],
  },
  {
    slug: 'mieszkanie-i-najem',
    nazwa: 'Mieszkanie i najem',
    opis: 'Zakup, sprzedaż, wynajem i podatki od nieruchomości.',
    lead: 'Kupno i sprzedaż mieszkania, wynajem długo- i krótkoterminowy oraz podatki i ulgi związane z nieruchomościami.',
    meta_title: 'Mieszkanie i najem - poradniki | Policzalnia',
    meta_description: 'Poradniki o mieszkaniu: zakup krok po kroku, wkład własny, kupić czy wynajmować, ryczałt od najmu, podwyżka czynszu, sprzedaż przed 5 latami.',
    sekcja: 'kredyty',
    poradniki: [
      'zakup-mieszkania-krok-po-kroku', 'umowa-przedwstepna', 'zadatek-a-zaliczka', 'wklad-wlasny', 'kupic-czy-wynajmowac-mieszkanie', 'ryczalt-od-najmu', 'najem-okazjonalny', 'wypowiedzenie-umowy-najmu', 'kaucja-za-mieszkanie', 'najem-krotkoterminowy',
      'podwyzka-czynszu', 'sprzedaz-mieszkania-przed-5-latami', 'ulga-mieszkaniowa', 'podatek-od-nieruchomosci', 'ulga-termomodernizacyjna',
    ],
  },
  {
    slug: 'kredyty-i-dlugi',
    nazwa: 'Kredyty i długi',
    opis: 'Raty, nadpłata, refinansowanie, problemy ze spłatą.',
    lead: 'Jak wybrać i spłacać kredyt taniej, kiedy nadpłacać i refinansować, a co zrobić, gdy brakuje na raty albo wkracza komornik.',
    meta_title: 'Kredyty i długi - poradniki | Policzalnia',
    meta_description: 'Poradniki o kredytach: raty równe czy malejące, nadpłata, refinansowanie, zdolność kredytowa, konsolidacja, komornik i odzyskiwanie długów.',
    sekcja: 'kredyty',
    poradniki: [
      'jak-zwiekszyc-zdolnosc-kredytowa', 'raty-rowne-czy-malejace', 'stala-czy-zmienna-stopa', 'skrocic-okres-czy-obnizyc-rate',
      'nadplacac-kredyt-czy-inwestowac', 'refinansowanie-kredytu-hipotecznego', 'konsolidacja-kredytow', 'jak-splacic-kredyt-odnawialny', 'raport-bik', 'upadlosc-konsumencka', 'zwrot-prowizji',
      'wakacje-kredytowe', 'raty-zero-procent', 'nie-mam-z-czego-splacac-kredytu', 'komornik-zajal-konto', 'umowa-pozyczki', 'umorzenie-kredytu-podatek', 'jak-odzyskac-dlug',
    ],
  },
  {
    slug: 'samochod',
    nazwa: 'Samochód',
    opis: 'Kupno, sprzedaż, mandaty, leasing i auto w firmie.',
    lead: 'Formalności i podatki przy kupnie i sprzedaży auta, mandaty i raty oraz porównania: leasing czy kredyt, auto prywatne czy służbowe.',
    meta_title: 'Samochód - poradniki o kupnie, sprzedaży i leasingu | Policzalnia',
    meta_description: 'Poradniki o samochodzie: sprzedaż krok po kroku, PCC przy kupnie, leasing czy kredyt, samochód w firmie, auto prywatne czy służbowe.',
    sekcja: 'firma',
    poradniki: ['sprzedaz-samochodu', 'mandat', 'pcc-kupno-samochodu', 'leasing-czy-kredyt', 'samochod-w-firmie', 'auto-prywatne-czy-sluzbowe'],
  },
  {
    slug: 'spadki-i-darowizny',
    nazwa: 'Spadki i darowizny',
    opis: 'Testament, nabycie i dział spadku, darowizny w rodzinie.',
    lead: 'Co zrobić po śmierci bliskiej osoby i jak przekazać majątek w rodzinie bez podatku: testament, stwierdzenie nabycia, odrzucenie i dział spadku.',
    meta_title: 'Spadki i darowizny - poradniki | Policzalnia',
    meta_description: 'Poradniki o spadkach: testament i wydziedziczenie, stwierdzenie nabycia spadku, odrzucenie spadku, dział mieszkania, darowizna od rodziców.',
    sekcja: 'oszczedzanie',
    poradniki: ['konto-bankowe-po-smierci', 'stwierdzenie-nabycia-spadku', 'odrzucenie-spadku', 'dzial-spadku-mieszkanie', 'testament-i-wydziedziczenie', 'darowizna-od-rodzicow', 'darowizna-mieszkania', 'dozywocie-czy-darowizna'],
  },
  {
    slug: 'oszczedzanie',
    nazwa: 'Oszczędzanie i codzienne finanse',
    opis: 'Lokaty, obligacje, IKE, PPK i opłaty na co dzień.',
    lead: 'Gdzie trzymać oszczędności, jak rozliczyć inwestycje i ile kosztują codzienne opłaty, od abonamentu RTV po zwrot prezentu.',
    meta_title: 'Oszczędzanie i inwestycje - poradniki | Policzalnia',
    meta_description: 'Poradniki o oszczędzaniu: obligacje czy lokata, IKE czy IKZE, rezygnacja z PPK, PIT-38 z akcji i ETF, abonament RTV, zwrot prezentu.',
    sekcja: 'oszczedzanie',
    poradniki: ['konto-oki', 'obligacje-czy-lokata', 'ike-czy-ikze', 'rezygnacja-z-ppk-czy-warto', 'pit-38', 'abonament-rtv', 'zwrot-prezentu', 'odszkodowanie-za-opozniony-lot'],
  },
];

const wgPoradnika = new Map(TEMATY.flatMap((t) => t.poradniki.map((p) => [p, t] as const)));
/** Temat poradnika (undefined, jeśli nieprzypisany – test to wyłapie). */
export const tematPoradnika = (slug: string) => wgPoradnika.get(slug);
export const urlTematu = (t: Temat) => `/poradniki/temat/${t.slug}/`;
