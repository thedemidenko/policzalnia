// Konfiguracja strony głównej, menu i stopki. Adresy sprawdza test tests/glowna.test.ts (każdy link musi istnieć).

/** Krótkie nazwy działów do menu. */
export const KROTKIE: Record<string, string> = { praca: 'Praca', firma: 'Firma', kredyty: 'Kredyty', oszczedzanie: 'Oszczędzanie' };

/** Najczęściej liczone – kafle na głównej (pierwszy jest duży). */
export const POPULARNE = [
  'praca/kalkulator-wynagrodzen', 'firma/kalkulator-b2b', 'praca/zwolnienie-lekarskie', 'kredyty/kredyt-hipoteczny',
  'praca/kalkulator-urlopu', 'praca/umowa-zlecenie', 'firma/kalkulator-vat', 'oszczedzanie/lokaty', 'firma/skladki-zus',
];

/** Skróty pod wyszukiwarką. */
export const SKROTY: [string, string][] = [
  ['Brutto-netto', '/praca/kalkulator-wynagrodzen/'], ['B2B czy etat', '/firma/kalkulator-b2b/'], ['L4', '/praca/zwolnienie-lekarskie/'],
  ['Urlop', '/praca/kalkulator-urlopu/'], ['Rata kredytu', '/kredyty/kredyt-hipoteczny/'], ['VAT', '/firma/kalkulator-vat/'],
];

/** „Liczenie na co dzień” na głównej – proste liczenie na co dzień, spoza czterech głównych tematów. */
export const NARZEDZIA: { t: string; h: string; o: string }[] = [
  { t: 'Procenty', h: '/oszczedzanie/kalkulator-procentowy/', o: 'procent z liczby, zmiana o %, VAT' },
  { t: 'Ile dni między datami', h: '/praca/kalkulator-dat/', o: 'terminy, wiek, numer tygodnia' },
  { t: 'Dni robocze', h: '/praca/dni-robocze/', o: 'między datami i wymiar godzin' },
  { t: 'Kursy walut NBP', h: '/firma/kursy-walut-nbp/', o: 'przeliczenie z dnia poprzedniego' },
  { t: 'Marża i narzut', h: '/firma/marza-i-narzut/', o: 'cena, zysk, próg rentowności' },
  { t: 'Koszt paliwa', h: '/oszczedzanie/koszt-paliwa/', o: 'trasa, spalanie, podział kosztów' },
  { t: 'Rachunek za prąd', h: '/oszczedzanie/rachunek-za-prad/', o: 'taryfy G11 i G12, urządzenia' },
  { t: 'Inflacja', h: '/oszczedzanie/inflacja/', o: 'ile warte są pieniądze dziś' },
];

/** Wzory pism na głównej i w działach (reszta pod „Wszystkie wzory”) – najpierw te, po które ludzie przychodzą najczęściej. */
export const WZORY_GLOWNA = ['wypowiedzenie-umowy-o-prace', 'wniosek-o-urlop', 'wypowiedzenie-umowy-najmu', 'wezwanie-do-zaplaty', 'umowa-pozyczki'];
export const WZORY_DZIALU: Record<string, string[]> = {
  praca: ['wypowiedzenie-umowy-o-prace', 'wypowiedzenie-umowy-zlecenia', 'wniosek-o-urlop', 'wniosek-o-opieke-nad-dzieckiem', 'wniosek-o-sprostowanie-swiadectwa-pracy', 'wniosek-o-zaliczke-na-wynagrodzenie'],
};

/** Najważniejsze kalkulatory działu – menu i stopka. */
export const TOP_DZIALU: Record<string, string[]> = {
  praca: ['kalkulator-wynagrodzen', 'umowa-zlecenie', 'zwolnienie-lekarskie', 'kalkulator-urlopu', 'emerytura', 'nadgodziny'],
  firma: ['kalkulator-b2b', 'skladki-zus', 'ryczalt', 'kalkulator-vat', 'skladka-zdrowotna', 'maly-zus-plus'],
  kredyty: ['kredyt-hipoteczny', 'zdolnosc-kredytowa', 'nadplata-kredytu', 'kredyt-gotowkowy', 'leasing', 'koszty-zakupu-mieszkania'],
  oszczedzanie: ['lokaty', 'obligacje', 'ikze', 'ike', 'podatek-belki', 'inflacja'],
};

export interface Link { t: string; h: string; typ?: 'kalkulator' | 'poradnik' | 'wzor' | 'terminarz' }

/** Sytuacje życiowe – ścieżki łączące kalkulatory, poradniki i wzory. */
export const SYTUACJE: { tytul: string; opis: string; ikona: string; sekcja: string; linki: Link[] }[] = [
  { tytul: 'Zmieniam pracę', opis: 'Nowa pensja, wypowiedzenie, urlop do wykorzystania.', ikona: 'teczka', sekcja: 'praca', linki: [
    { t: 'Ile dostanę na rękę', h: '/praca/kalkulator-wynagrodzen/' },
    { t: 'Okres wypowiedzenia', h: '/praca/okres-wypowiedzenia/' },
    { t: 'Urlop czy ekwiwalent', h: '/poradniki/urlop-czy-ekwiwalent/', typ: 'poradnik' },
    { t: 'Wzór wypowiedzenia', h: '/wzory/wypowiedzenie-umowy-o-prace/', typ: 'wzor' },
    { t: 'Świadectwo pracy', h: '/poradniki/swiadectwo-pracy/', typ: 'poradnik' },
  ] },
  { tytul: 'Rozliczam PIT', opis: 'Zwrot, ulgi, wspólne rozliczenie – do 30 kwietnia.', ikona: 'dokument', sekcja: 'praca', linki: [
    { t: 'Kalkulator zwrotu podatku', h: '/praca/kalkulator-zwrotu-podatku/' },
    { t: 'Jak rozliczyć PIT', h: '/poradniki/jak-rozliczyc-pit/', typ: 'poradnik' },
    { t: 'Ulgi podatkowe', h: '/poradniki/ulgi-podatkowe/', typ: 'poradnik' },
    { t: 'Wspólne rozliczenie', h: '/firma/wspolne-rozliczenie/' },
  ] },
  { tytul: 'Przechodzę na B2B', opis: 'Faktura, ZUS, podatek – i czy to się opłaca.', ikona: 'laptop', sekcja: 'firma', linki: [
    { t: 'B2B czy umowa o pracę', h: '/firma/kalkulator-b2b/' },
    { t: 'Ryczałt czy liniowy', h: '/poradniki/ryczalt-czy-liniowy/', typ: 'poradnik' },
    { t: 'Składki ZUS w firmie', h: '/firma/skladki-zus/' },
    { t: 'Z etatu na B2B', h: '/poradniki/z-etatu-na-b2b/', typ: 'poradnik' },
  ] },
  { tytul: 'Kupuję mieszkanie', opis: 'Zdolność, rata, wkład własny i koszty u notariusza.', ikona: 'dom', sekcja: 'kredyty', linki: [
    { t: 'Zdolność kredytowa', h: '/kredyty/zdolnosc-kredytowa/' },
    { t: 'Rata kredytu hipotecznego', h: '/kredyty/kredyt-hipoteczny/' },
    { t: 'Koszty zakupu mieszkania', h: '/kredyty/koszty-zakupu-mieszkania/' },
    { t: 'Zakup krok po kroku', h: '/poradniki/zakup-mieszkania-krok-po-kroku/', typ: 'poradnik' },
  ] },
  { tytul: 'Wynajmuję mieszkanie', opis: 'Umowa, kaucja, podatek od najmu, czynsz.', ikona: 'budynek', sekcja: 'kredyty', linki: [
    { t: 'Podatek od najmu', h: '/firma/podatek-od-najmu/' },
    { t: 'Najem okazjonalny', h: '/poradniki/najem-okazjonalny/', typ: 'poradnik' },
    { t: 'Waloryzacja czynszu', h: '/kredyty/waloryzacja-czynszu/' },
    { t: 'Zadatek a zaliczka', h: '/poradniki/zadatek-a-zaliczka/', typ: 'poradnik' },
  ] },
  { tytul: 'Będzie dziecko', opis: 'Macierzyński, 800 plus, ulgi i zasiłki.', ikona: 'wozek', sekcja: 'praca', linki: [
    { t: 'Urlop macierzyński i rodzicielski', h: '/praca/urlop-macierzynski/' },
    { t: '800 plus', h: '/poradniki/800-plus/', typ: 'poradnik' },
    { t: 'Becikowe', h: '/poradniki/becikowe/', typ: 'poradnik' },
    { t: 'Ulga na dzieci', h: '/poradniki/ulga-na-dzieci/', typ: 'poradnik' },
  ] },
  { tytul: 'Rozwodzę się', opis: 'Koszty sprawy, alimenty, podział majątku.', ikona: 'rozstaje', sekcja: 'praca', linki: [
    { t: 'Koszty rozwodu', h: '/praca/koszty-rozwodu/' },
    { t: 'Rozwód krok po kroku', h: '/poradniki/rozwod-krok-po-kroku/', typ: 'poradnik' },
    { t: 'Kalkulator alimentów', h: '/praca/kalkulator-alimentow/' },
    { t: 'Podział majątku', h: '/poradniki/podzial-majatku-po-rozwodzie/', typ: 'poradnik' },
  ] },
  { tytul: 'Tracę pracę', opis: 'Odprawa, zasiłek, urząd pracy – po kolei.', ikona: 'drzwi', sekcja: 'praca', linki: [
    { t: 'Zasiłek dla bezrobotnych', h: '/praca/zasilek-dla-bezrobotnych/' },
    { t: 'Odprawa', h: '/praca/odprawa/' },
    { t: 'Co zrobić w urzędzie pracy', h: '/poradniki/utrata-pracy-urzad-pracy/', typ: 'poradnik' },
    { t: 'Zwolnienie z pracy – prawa', h: '/poradniki/zwolnienie-z-pracy/', typ: 'poradnik' },
  ] },
  { tytul: 'Mam problem ze spłatą', opis: 'Komornik, raty, wakacje kredytowe, przedawnienie.', ikona: 'kotwica', sekcja: 'kredyty', linki: [
    { t: 'Nie mam z czego spłacać', h: '/poradniki/nie-mam-z-czego-splacac-kredytu/', typ: 'poradnik' },
    { t: 'Komornik zajął konto', h: '/poradniki/komornik-zajal-konto/', typ: 'poradnik' },
    { t: 'Przedawnienie długu', h: '/firma/przedawnienie/' },
    { t: 'Wniosek o restrukturyzację', h: '/wzory/wniosek-o-restrukturyzacje-kredytu/', typ: 'wzor' },
  ] },
  { tytul: 'Spadek w rodzinie', opis: 'Podatek, zachowek, dział mieszkania, odrzucenie.', ikona: 'klucz', sekcja: 'firma', linki: [
    { t: 'Podatek od spadku', h: '/firma/podatek-od-spadku-i-darowizny/' },
    { t: 'Zachowek', h: '/firma/zachowek/' },
    { t: 'Dział spadku – mieszkanie', h: '/poradniki/dzial-spadku-mieszkanie/', typ: 'poradnik' },
    { t: 'Odrzucenie spadku', h: '/poradniki/odrzucenie-spadku/', typ: 'poradnik' },
  ] },
  { tytul: 'Myślę o emeryturze', opis: 'Kiedy przejść, ile wyniesie i jak dorobić.', ikona: 'lezak', sekcja: 'oszczedzanie', linki: [
    { t: 'Kalkulator emerytury', h: '/praca/emerytura/' },
    { t: 'Kiedy przejść na emeryturę', h: '/poradniki/kiedy-przejsc-na-emeryture/', typ: 'poradnik' },
    { t: 'IKE czy IKZE', h: '/poradniki/ike-czy-ikze/', typ: 'poradnik' },
    { t: 'Praca na emeryturze', h: '/poradniki/praca-na-emeryturze/', typ: 'poradnik' },
  ] },
  { tytul: 'Kupuję samochód', opis: 'Kredyt czy leasing, akcyza, PCC i koszt jazdy.', ikona: 'auto', sekcja: 'kredyty', linki: [
    { t: 'Kredyt samochodowy', h: '/kredyty/kredyt-samochodowy/' },
    { t: 'Leasing czy kredyt', h: '/poradniki/leasing-czy-kredyt/', typ: 'poradnik' },
    { t: 'Akcyza na samochód', h: '/kredyty/akcyza-samochodu/' },
    { t: 'PCC przy kupnie auta', h: '/poradniki/pcc-kupno-samochodu/', typ: 'poradnik' },
  ] },
  { tytul: 'Choruję', opis: 'L4, dłuższe leczenie, orzeczenie i renta.', ikona: 'apteczka', sekcja: 'praca', linki: [
    { t: 'Ile dostanę na L4', h: '/praca/zwolnienie-lekarskie/' },
    { t: 'Kontrola L4', h: '/poradniki/kontrola-l4/', typ: 'poradnik' },
    { t: 'Świadczenie rehabilitacyjne', h: '/poradniki/swiadczenie-rehabilitacyjne/', typ: 'poradnik' },
    { t: 'Orzeczenie o niepełnosprawności', h: '/poradniki/orzeczenie-o-niepelnosprawnosci/', typ: 'poradnik' },
  ] },
  { tytul: 'Mam kłopot w pracy', opis: 'Mobbing, zaległy urlop, nadgodziny, zwolnienie.', ikona: 'tarcza', sekcja: 'praca', linki: [
    { t: 'Mobbing', h: '/poradniki/mobbing/', typ: 'poradnik' },
    { t: 'Zaległy urlop', h: '/poradniki/zalegly-urlop/', typ: 'poradnik' },
    { t: 'Kalkulator nadgodzin', h: '/praca/nadgodziny/' },
    { t: 'Zwolnienie dyscyplinarne', h: '/poradniki/zwolnienie-dyscyplinarne/', typ: 'poradnik' },
  ] },
  { tytul: 'Umarł ktoś bliski', opis: 'Zasiłek pogrzebowy, konto w banku, renta i odprawa.', ikona: 'serce', sekcja: 'praca', linki: [
    { t: 'Zasiłek pogrzebowy', h: '/poradniki/zasilek-pogrzebowy/', typ: 'poradnik' },
    { t: 'Konto bankowe po śmierci', h: '/poradniki/konto-bankowe-po-smierci/', typ: 'poradnik' },
    { t: 'Kalkulator renty rodzinnej', h: '/praca/kalkulator-renty-rodzinnej/' },
    { t: 'Odprawa pośmiertna', h: '/poradniki/odprawa-posmiertna/', typ: 'poradnik' },
  ] },
  { tytul: 'Zakładam firmę', opis: 'Ulga na start, składki, forma podatku i VAT.', ikona: 'budynek', sekcja: 'firma', linki: [
    { t: 'Działalność bez rejestracji', h: '/poradniki/dzialalnosc-nierejestrowana/', typ: 'poradnik' },
    { t: 'Ulga na start', h: '/poradniki/ulga-na-start/', typ: 'poradnik' },
    { t: 'Kalkulator ryczałtu', h: '/firma/ryczalt/' },
    { t: 'Zwolnienie z VAT', h: '/poradniki/zwolnienie-z-vat/', typ: 'poradnik' },
  ] },
  { tytul: 'Jadę w delegację', opis: 'Diety, noclegi, kilometrówka – kraj i zagranica.', ikona: 'walizka', sekcja: 'praca', linki: [
    { t: 'Delegacja krajowa', h: '/praca/delegacja/' },
    { t: 'Dieta zagraniczna', h: '/praca/dieta-zagraniczna/' },
    { t: 'Kilometrówka', h: '/praca/kilometrowka/' },
    { t: 'Delegacja zagraniczna', h: '/poradniki/delegacja-zagraniczna/', typ: 'poradnik' },
  ] },
  { tytul: 'Pracuję za granicą', opis: 'Zwrot podatku, Kindergeld i PIT w Polsce.', ikona: 'globus', sekcja: 'praca', linki: [
    { t: 'Podatek z Niemiec', h: '/poradniki/rozliczenie-podatku-z-niemiec/', typ: 'poradnik' },
    { t: 'Kindergeld a 800 plus', h: '/poradniki/kindergeld/', typ: 'poradnik' },
    { t: 'Zwrot podatku z Holandii', h: '/poradniki/zwrot-podatku-z-holandii/', typ: 'poradnik' },
    { t: 'Dochody z zagranicy w PIT', h: '/poradniki/dochody-z-zagranicy/', typ: 'poradnik' },
  ] },
  { tytul: 'Liczę domowe rachunki', opis: 'Prąd, paliwo, ocieplenie domu i inflacja.', ikona: 'zarowka', sekcja: 'oszczedzanie', linki: [
    { t: 'Rachunek za prąd', h: '/oszczedzanie/rachunek-za-prad/' },
    { t: 'Koszt paliwa', h: '/oszczedzanie/koszt-paliwa/' },
    { t: 'Ulga na ocieplenie domu', h: '/poradniki/ulga-termomodernizacyjna/', typ: 'poradnik' },
    { t: 'Kalkulator inflacji', h: '/oszczedzanie/inflacja/' },
  ] },
  { tytul: 'Sprzedaję w firmie', opis: 'Cena z marżą, VAT, kursy walut i zaległe faktury.', ikona: 'metka', sekcja: 'firma', linki: [
    { t: 'Marża i narzut', h: '/firma/marza-i-narzut/' },
    { t: 'Kalkulator VAT', h: '/firma/kalkulator-vat/' },
    { t: 'Kursy walut NBP', h: '/firma/kursy-walut-nbp/' },
    { t: 'Wezwanie do zapłaty', h: '/wzory/wezwanie-do-zaplaty/', typ: 'wzor' },
  ] },
];

/** rok kalendarzowy z dnia budowania – grudniowy blok sam przechodzi na kolejny rok */
const ROK_KAL = new Date().getFullYear();

/** „Na czasie” – zestaw na każdy miesiąc (1–12). Strona przebudowuje się przy każdym wdrożeniu, a skrypt na stronie
 *  podmienia zestaw, jeśli od budowy zmienił się miesiąc. */
export const SEZON: Record<number, { tytul: string; linki: Link[] }> = {
  1: { tytul: 'Styczeń – nowe stawki i PIT-y w drodze', linki: [
    { t: 'Zmiany od 1 stycznia 2027', h: '/poradniki/zmiany-od-1-stycznia-2027/', typ: 'poradnik' },
    { t: 'Płaca minimalna 2027', h: '/poradniki/placa-minimalna/', typ: 'poradnik' },
    { t: 'Ryczałt czy liniowy – wybór do 20 lutego', h: '/poradniki/ryczalt-czy-liniowy/', typ: 'poradnik' },
    { t: 'Terminy wypłat ZUS i 800 plus', h: '/terminarz/wyplaty-swiadczen/', typ: 'terminarz' },
    { t: 'Rachunek za prąd w 2027', h: '/oszczedzanie/rachunek-za-prad/' },
    { t: 'Wymiar czasu pracy 2027', h: '/praca/dni-robocze/' },
  ] },
  2: { tytul: 'Luty – PIT-11 w skrzynce, czas na zwrot', linki: [
    { t: 'Kalkulator zwrotu podatku', h: '/praca/kalkulator-zwrotu-podatku/' },
    { t: 'PIT-11 – co z nim zrobić', h: '/poradniki/pit-11/', typ: 'poradnik' },
    { t: 'Jak rozliczyć PIT', h: '/poradniki/jak-rozliczyc-pit/', typ: 'poradnik' },
    { t: 'Rozliczenie zdrowotnej', h: '/firma/skladka-zdrowotna/' },
    { t: 'Kwota wolna od podatku', h: '/poradniki/kwota-wolna-od-podatku/', typ: 'poradnik' },
    { t: 'Zwrot podatku z Niemiec', h: '/poradniki/rozliczenie-podatku-z-niemiec/', typ: 'poradnik' },
  ] },
  3: { tytul: 'Marzec – waloryzacja i PIT-y', linki: [
    { t: 'Waloryzacja emerytur', h: '/praca/waloryzacja-emerytur/' },
    { t: 'Wspólne rozliczenie z małżonkiem', h: '/firma/wspolne-rozliczenie/' },
    { t: 'Ulgi podatkowe', h: '/poradniki/ulgi-podatkowe/', typ: 'poradnik' },
    { t: 'PIT-37 pole po polu', h: '/poradniki/pit-37/', typ: 'poradnik' },
    { t: 'Zwrot podatku z Holandii', h: '/poradniki/zwrot-podatku-z-holandii/', typ: 'poradnik' },
  ] },
  4: { tytul: 'Kwiecień – ostatnia prosta z PIT', linki: [
    { t: 'Kalkulator zwrotu podatku', h: '/praca/kalkulator-zwrotu-podatku/' },
    { t: 'Dopłata podatku', h: '/poradniki/doplata-podatku/', typ: 'poradnik' },
    { t: 'PIT-38 z giełdy i krypto', h: '/poradniki/pit-38/', typ: 'poradnik' },
    { t: '13. emerytura', h: '/poradniki/13-emerytura/', typ: 'poradnik' },
  ] },
  5: { tytul: 'Maj – korekty i rozliczenie zdrowotnej', linki: [
    { t: 'Korekta PIT', h: '/poradniki/korekta-pit/', typ: 'poradnik' },
    { t: 'Rozliczenie zdrowotnej', h: '/firma/skladka-zdrowotna/' },
    { t: 'Dni wolne 2027', h: '/poradniki/dni-wolne-2027/', typ: 'poradnik' },
    { t: 'Kalkulator urlopu', h: '/praca/kalkulator-urlopu/' },
  ] },
  6: { tytul: 'Czerwiec – urlop i wakacje', linki: [
    { t: 'Kalkulator urlopu', h: '/praca/kalkulator-urlopu/' },
    { t: 'Świadczenie urlopowe', h: '/poradniki/swiadczenie-urlopowe/', typ: 'poradnik' },
    { t: 'Dieta zagraniczna', h: '/praca/dieta-zagraniczna/' },
    { t: 'Wakacje składkowe', h: '/poradniki/wakacje-skladkowe/', typ: 'poradnik' },
  ] },
  7: { tytul: 'Lipiec – oszczędności na lato', linki: [
    { t: 'Kalkulator lokat', h: '/oszczedzanie/lokaty/' },
    { t: 'Obligacje czy lokata', h: '/poradniki/obligacje-czy-lokata/', typ: 'poradnik' },
    { t: 'Kalkulator inflacji', h: '/oszczedzanie/inflacja/' },
    { t: 'Podatek Belki', h: '/oszczedzanie/podatek-belki/' },
  ] },
  8: { tytul: 'Sierpień – przed nowym rokiem szkolnym', linki: [
    { t: 'Dobry start (300 plus)', h: '/poradniki/dobry-start-300-plus/', typ: 'poradnik' },
    { t: 'Zasiłek rodzinny', h: '/poradniki/zasilek-rodzinny/', typ: 'poradnik' },
    { t: '800 plus', h: '/poradniki/800-plus/', typ: 'poradnik' },
    { t: 'Kredyt gotówkowy', h: '/kredyty/kredyt-gotowkowy/' },
    { t: 'Raty 0%', h: '/poradniki/raty-zero-procent/', typ: 'poradnik' },
  ] },
  9: { tytul: 'Wrzesień – płaca minimalna na przyszły rok', linki: [
    { t: 'Płaca minimalna', h: '/poradniki/placa-minimalna/', typ: 'poradnik' },
    { t: 'Kalkulator wynagrodzeń', h: '/praca/kalkulator-wynagrodzen/' },
    { t: 'B2B czy etat', h: '/firma/kalkulator-b2b/' },
    { t: 'Drugi próg podatkowy', h: '/poradniki/drugi-prog-podatkowy/', typ: 'poradnik' },
  ] },
  10: { tytul: 'Październik – kredyty i stopy', linki: [
    { t: 'Nadpłata kredytu', h: '/kredyty/nadplata-kredytu/' },
    { t: 'Stała czy zmienna stopa', h: '/poradniki/stala-czy-zmienna-stopa/', typ: 'poradnik' },
    { t: 'Refinansowanie kredytu', h: '/poradniki/refinansowanie-kredytu-hipotecznego/', typ: 'poradnik' },
    { t: 'Zdolność kredytowa', h: '/kredyty/zdolnosc-kredytowa/' },
  ] },
  11: { tytul: 'Listopad – planowanie przed końcem roku', linki: [
    { t: 'IKZE – wpłata do 31 grudnia', h: '/oszczedzanie/ikze/' },
    { t: 'Zmiany od 1 stycznia 2027', h: '/poradniki/zmiany-od-1-stycznia-2027/', typ: 'poradnik' },
    { t: 'Premia świąteczna', h: '/poradniki/premia-swiateczna/', typ: 'poradnik' },
    { t: 'Waloryzacja emerytur 2027', h: '/praca/waloryzacja-emerytur/' },
  ] },
  12: { tytul: `Grudzień – ostatnia chwila na ${ROK_KAL}`, linki: [
    { t: 'Podatek przed końcem roku', h: '/poradniki/podatek-przed-koncem-roku/', typ: 'poradnik' },
    { t: 'IKZE – wpłata do 31 grudnia', h: '/oszczedzanie/ikze/' },
    { t: `IP Box za ${ROK_KAL - 6} – tylko do 31.12`, h: '/poradniki/ip-box-korekta-wstecz/', typ: 'poradnik' },
    { t: 'Płaca minimalna 2027', h: '/poradniki/placa-minimalna/', typ: 'poradnik' },
    { t: 'Praca w święta', h: '/poradniki/praca-w-swieta/', typ: 'poradnik' },
    { t: 'Terminy wypłat ZUS i 800 plus', h: '/terminarz/wyplaty-swiadczen/', typ: 'terminarz' },
  ] },
};

/** Nazwy w menu i stopce (krótsze niż nazwy kalkulatorów). */
export const NAZWY_MENU: Record<string, string> = {
  'kalkulator-wynagrodzen': 'Brutto-netto', 'umowa-zlecenie': 'Umowa zlecenie', 'zwolnienie-lekarskie': 'L4 – chorobowe',
  'kalkulator-urlopu': 'Urlop wypoczynkowy', emerytura: 'Emerytura', nadgodziny: 'Nadgodziny',
  'kalkulator-b2b': 'B2B czy etat', 'skladki-zus': 'Składki ZUS', ryczalt: 'Ryczałt', 'kalkulator-vat': 'VAT',
  'skladka-zdrowotna': 'Składka zdrowotna', 'maly-zus-plus': 'Mały ZUS Plus',
  'kredyt-hipoteczny': 'Kredyt hipoteczny', 'zdolnosc-kredytowa': 'Zdolność kredytowa', 'nadplata-kredytu': 'Nadpłata kredytu',
  'kredyt-gotowkowy': 'Kredyt gotówkowy', leasing: 'Leasing', 'koszty-zakupu-mieszkania': 'Koszty zakupu mieszkania',
  lokaty: 'Lokaty', obligacje: 'Obligacje skarbowe', ikze: 'IKZE', ike: 'IKE', 'podatek-belki': 'Podatek Belki', inflacja: 'Inflacja',
};

/** Nazwy w katalogu na głównej – mianownik zamiast „Kalkulator …”. */
export const NAZWY_KATALOG: Record<string, string> = {
  ...NAZWY_MENU,
  'dieta-zagraniczna': 'Dieta zagraniczna', delegacja: 'Delegacja krajowa', 'dni-robocze': 'Dni robocze', 'ekwiwalent-za-urlop': 'Ekwiwalent za urlop',
  'kalkulator-wynagrodzen': 'Wynagrodzenie brutto-netto', 'kalkulator-zwrotu-podatku': 'Zwrot podatku', 'kalkulator-urlopu': 'Urlop wypoczynkowy',
  'zwolnienie-lekarskie': 'L4 – zwolnienie lekarskie', 'kalkulator-b2b': 'B2B czy umowa o pracę', 'kalkulator-odsetek': 'Odsetki ustawowe',
  inwestycje: 'Inwestycje', 'odsetki-podatkowe': 'Odsetki podatkowe', 'odsetki-zus': 'Odsetki ZUS', pcc: 'PCC', ppk: 'PPK',
  'procent-skladany': 'Procent składany', 'staz-pracy': 'Staż pracy', 'umowa-o-dzielo': 'Umowa o dzieło', 'umowa-zlecenie': 'Umowa zlecenie',
  'umowy-na-czas-okreslony': 'Umowy na czas określony', 'wspolne-rozliczenie': 'Wspólne rozliczenie z małżonkiem', odprawa: 'Odprawy',
  'skladka-zdrowotna': 'Rozliczenie składki zdrowotnej', obligacje: 'Obligacje skarbowe',
  'kalkulator-dat': 'Daty – ile dni, terminy, wiek', 'kalkulator-procentowy': 'Procenty', rrso: 'RRSO',
};

/** Grupy tematyczne na stronach działów. Kalkulator spoza grup trafia do „Pozostałe” (test pilnuje, by takich nie było). */
export const GRUPY: Record<string, { nazwa: string; slugi: string[] }[]> = {
  praca: [
    { nazwa: 'Wynagrodzenie i umowy', slugi: ['kalkulator-wynagrodzen', 'umowa-zlecenie', 'umowa-o-dzielo', 'stawka-godzinowa', 'nadgodziny', 'dodatek-nocny', 'dodatek-stazowy', 'potracenia-z-wynagrodzenia', 'kalkulator-zwrotu-podatku', 'kalkulator-ulgi-na-dzieci', 'dzien-wolnosci-podatkowej'] },
    { nazwa: 'Urlop i czas pracy', slugi: ['kalkulator-urlopu', 'wynagrodzenie-urlopowe', 'ekwiwalent-za-urlop', 'dni-robocze', 'kalkulator-dat', 'staz-pracy', 'urlop-macierzynski'] },
    { nazwa: 'Zasiłki i świadczenia', slugi: ['zwolnienie-lekarskie', 'zasilek-opiekunczy', 'swiadczenie-wspierajace', 'renta-z-tytulu-niezdolnosci', 'kalkulator-alimentow', 'koszty-rozwodu'] },
    { nazwa: 'Zmiana i utrata pracy', slugi: ['okres-wypowiedzenia', 'umowy-na-czas-okreslony', 'odprawa', 'zasilek-dla-bezrobotnych'] },
    { nazwa: 'Podróże służbowe', slugi: ['delegacja', 'dieta-zagraniczna', 'kilometrowka'] },
    { nazwa: 'Emerytura i renta', slugi: ['emerytura', 'emerytura-pomostowa', 'waloryzacja-emerytur', 'renta-wdowia', 'kalkulator-renty-rodzinnej', 'limit-dorabiania'] },
  ],
  firma: [
    { nazwa: 'Własna firma i ZUS', slugi: ['kalkulator-b2b', 'skladki-zus', 'maly-zus-plus', 'skladka-zdrowotna', 'ryczalt', 'marza-i-narzut'] },
    { nazwa: 'Podatki w firmie', slugi: ['kalkulator-vat', 'kursy-walut-nbp', 'dywidenda', 'amortyzacja', 'estonski-cit', 'ip-box', 'odsetki-podatkowe', 'odsetki-zus'] },
    { nazwa: 'Podatki w życiu prywatnym', slugi: ['wspolne-rozliczenie', 'podatek-od-najmu', 'pcc', 'podatek-od-sprzedazy-mieszkania', 'podatek-od-spadku-i-darowizny', 'zachowek', 'podatek-od-sprzedazy-samochodu'] },
    { nazwa: 'Długi, sąd i notariusz', slugi: ['przedawnienie', 'koszty-komornicze', 'oplata-sadowa', 'taksa-notarialna'] },
  ],
  kredyty: [
    { nazwa: 'Kredyty', slugi: ['kredyt-hipoteczny', 'zdolnosc-kredytowa', 'nadplata-kredytu', 'kredyt-gotowkowy', 'rrso', 'karta-kredytowa'] },
    { nazwa: 'Mieszkanie i samochód', slugi: ['koszty-zakupu-mieszkania', 'podatek-od-nieruchomosci', 'leasing', 'kredyt-samochodowy', 'akcyza-samochodu', 'waloryzacja-czynszu'] },
  ],
  oszczedzanie: [
    { nazwa: 'Oszczędności i inwestycje', slugi: ['lokaty', 'obligacje', 'inwestycje', 'procent-skladany', 'inflacja', 'kalkulator-odsetek'] },
    { nazwa: 'Emerytura na własną rękę', slugi: ['ike', 'ikze', 'ppk'] },
    { nazwa: 'Podatki od zysków', slugi: ['podatek-belki', 'kalkulator-pit-38', 'podatek-od-wygranej'] },
    { nazwa: 'Przydatne narzędzia', slugi: ['kalkulator-procentowy', 'koszt-paliwa', 'rachunek-za-prad'] },
  ],
};
