// Menu w nagłówku (komputer) i w szufladzie (telefon). Każdy adres sprawdza tests/menu.test.ts.
export type Pozycja = [nazwa: string, adres: string];
export interface Kolumna { nazwa: string; policz: Pozycja[]; czytaj: Pozycja[] }

export const MENU: Record<string, Kolumna[]> = {
  praca: [
    { nazwa: 'Pensja i umowy',
      policz: [['Brutto-netto', '/praca/kalkulator-wynagrodzen/'], ['Umowa zlecenie', '/praca/umowa-zlecenie/'], ['Stawka godzinowa', '/praca/stawka-godzinowa/'], ['Nadgodziny', '/praca/nadgodziny/']],
      czytaj: [['Płaca minimalna 2027', '/poradniki/placa-minimalna/'], ['Pierwsza praca', '/poradniki/pierwsza-praca/']] },
    { nazwa: 'Urlop i czas pracy',
      policz: [['Urlop wypoczynkowy', '/praca/kalkulator-urlopu/'], ['Ekwiwalent za urlop', '/praca/ekwiwalent-za-urlop/'], ['Dni robocze', '/praca/dni-robocze/'], ['Delegacja', '/praca/delegacja/']],
      czytaj: [['Zaległy urlop', '/poradniki/zalegly-urlop/'], ['Dni wolne 2027', '/poradniki/dni-wolne-2027/']] },
    { nazwa: 'Choroba i rodzina',
      policz: [['L4 – chorobowe', '/praca/zwolnienie-lekarskie/'], ['Urlop macierzyński', '/praca/urlop-macierzynski/'], ['Ulga na dzieci', '/praca/kalkulator-ulgi-na-dzieci/'], ['Alimenty', '/praca/kalkulator-alimentow/']],
      czytaj: [['800 plus', '/poradniki/800-plus/'], ['Becikowe', '/poradniki/becikowe/']] },
    { nazwa: 'Zmiana pracy i emerytura',
      policz: [['Okres wypowiedzenia', '/praca/okres-wypowiedzenia/'], ['Odprawa', '/praca/odprawa/'], ['Zasiłek dla bezrobotnych', '/praca/zasilek-dla-bezrobotnych/'], ['Emerytura', '/praca/emerytura/']],
      czytaj: [['Zwolnienie z pracy', '/poradniki/zwolnienie-z-pracy/'], ['Renta socjalna', '/poradniki/renta-socjalna/']] },
  ],
  firma: [
    { nazwa: 'B2B i podatek',
      policz: [['B2B czy etat', '/firma/kalkulator-b2b/'], ['Ryczałt', '/firma/ryczalt/'], ['Składka zdrowotna', '/firma/skladka-zdrowotna/'], ['IP Box', '/firma/ip-box/']],
      czytaj: [['Ryczałt czy liniowy', '/poradniki/ryczalt-czy-liniowy/'], ['Z etatu na B2B', '/poradniki/z-etatu-na-b2b/']] },
    { nazwa: 'ZUS w firmie',
      policz: [['Składki ZUS', '/firma/skladki-zus/'], ['Mały ZUS Plus', '/firma/maly-zus-plus/'], ['Odsetki ZUS', '/firma/odsetki-zus/']],
      czytaj: [['Wakacje składkowe', '/poradniki/wakacje-skladkowe/'], ['Ulga na start', '/poradniki/ulga-na-start/']] },
    { nazwa: 'VAT i rozliczenia',
      policz: [['VAT', '/firma/kalkulator-vat/'], ['Marża i narzut', '/firma/marza-i-narzut/'], ['Kursy walut NBP', '/firma/kursy-walut-nbp/'], ['Amortyzacja', '/firma/amortyzacja/']],
      czytaj: [['KSeF 2027', '/poradniki/ksef-2027/'], ['PIT-36L', '/poradniki/pit-36l/']] },
    { nazwa: 'Majątek i sąd',
      policz: [['Podatek od najmu', '/firma/podatek-od-najmu/'], ['Spadek i darowizna', '/firma/podatek-od-spadku-i-darowizny/'], ['Sprzedaż mieszkania', '/firma/podatek-od-sprzedazy-mieszkania/'], ['Opłata sądowa', '/firma/oplata-sadowa/']],
      czytaj: [['Darowizna od rodziców', '/poradniki/darowizna-od-rodzicow/'], ['Jak odzyskać dług', '/poradniki/jak-odzyskac-dlug/']] },
  ],
  kredyty: [
    { nazwa: 'Kredyt na mieszkanie',
      policz: [['Rata kredytu', '/kredyty/kredyt-hipoteczny/'], ['Zdolność kredytowa', '/kredyty/zdolnosc-kredytowa/'], ['Nadpłata kredytu', '/kredyty/nadplata-kredytu/'], ['Koszty zakupu', '/kredyty/koszty-zakupu-mieszkania/']],
      czytaj: [['Refinansowanie', '/poradniki/refinansowanie-kredytu-hipotecznego/'], ['Umowa przedwstępna', '/poradniki/umowa-przedwstepna/']] },
    { nazwa: 'Inne kredyty',
      policz: [['Kredyt gotówkowy', '/kredyty/kredyt-gotowkowy/'], ['Karta kredytowa', '/kredyty/karta-kredytowa/'], ['RRSO', '/kredyty/rrso/']],
      czytaj: [['Konsolidacja', '/poradniki/konsolidacja-kredytow/'], ['Raport BIK', '/poradniki/raport-bik/']] },
    { nazwa: 'Samochód',
      policz: [['Leasing', '/kredyty/leasing/'], ['Kredyt samochodowy', '/kredyty/kredyt-samochodowy/'], ['Akcyza', '/kredyty/akcyza-samochodu/']],
      czytaj: [['Leasing czy kredyt', '/poradniki/leasing-czy-kredyt/'], ['Sprzedaż samochodu', '/poradniki/sprzedaz-samochodu/']] },
    { nazwa: 'Kłopoty z długiem',
      policz: [['Koszty komornicze', '/firma/koszty-komornicze/'], ['Przedawnienie długu', '/firma/przedawnienie/']],
      czytaj: [['Nie mam na ratę', '/poradniki/nie-mam-z-czego-splacac-kredytu/'], ['Upadłość konsumencka', '/poradniki/upadlosc-konsumencka/'], ['Umorzenie a podatek', '/poradniki/umorzenie-kredytu-podatek/']] },
  ],
  oszczedzanie: [
    { nazwa: 'Lokaty i obligacje',
      policz: [['Lokaty', '/oszczedzanie/lokaty/'], ['Obligacje skarbowe', '/oszczedzanie/obligacje/'], ['Podatek Belki', '/oszczedzanie/podatek-belki/']],
      czytaj: [['Obligacje czy lokata', '/poradniki/obligacje-czy-lokata/'], ['Konto OKI', '/poradniki/konto-oki/']] },
    { nazwa: 'Na emeryturę',
      policz: [['IKZE', '/oszczedzanie/ikze/'], ['IKE', '/oszczedzanie/ike/'], ['PPK', '/oszczedzanie/ppk/']],
      czytaj: [['IKE czy IKZE', '/poradniki/ike-czy-ikze/'], ['Rezygnacja z PPK', '/poradniki/rezygnacja-z-ppk-czy-warto/']] },
    { nazwa: 'Inwestowanie',
      policz: [['Procent składany', '/oszczedzanie/procent-skladany/'], ['Inwestycje', '/oszczedzanie/inwestycje/'], ['PIT-38 od zysków', '/oszczedzanie/kalkulator-pit-38/']],
      czytaj: [['Jak rozliczyć PIT-38', '/poradniki/pit-38/']] },
    { nazwa: 'Na co dzień',
      policz: [['Procenty', '/oszczedzanie/kalkulator-procentowy/'], ['Rachunek za prąd', '/oszczedzanie/rachunek-za-prad/'], ['Koszt paliwa', '/oszczedzanie/koszt-paliwa/'], ['Inflacja', '/oszczedzanie/inflacja/']],
      czytaj: [['Opóźniony lot', '/poradniki/odszkodowanie-za-opozniony-lot/'], ['Zwrot prezentu', '/poradniki/zwrot-prezentu/']] },
  ],
};

/** Stawki i terminy – osobna pozycja w menu i kafle w szufladzie. */
export const STAWKI: { t: string; o: string; h: string }[] = [
  { t: 'Stawki 2027', o: 'składki, limity, płaca minimalna', h: '/wskazniki/' },
  { t: 'Terminarz 2027', o: 'ZUS, VAT i PIT dzień po dniu', h: '/terminarz/' },
  { t: 'Wypłaty ZUS', o: 'emerytury, renty i 800 plus', h: '/terminarz/wyplaty-swiadczen/' },
];
