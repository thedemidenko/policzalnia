---
slug: kursy-walut-nbp
sekcja: firma
title: Kurs walut NBP - przelicznik z dnia poprzedzającego i różnice kursowe
nazwa_krotka: Kursy walut NBP
meta_title: "Kurs walut NBP - przelicznik i różnice kursowe | Policzalnia"
meta_description: "Przelicz kwotę po kursie średnim NBP z dnia roboczego przed datą faktury. Różnice kursowe z płatnościami częściowymi, lista transakcji do PIT-38, tabele A i B."
kalkulator: kursy-walut
lead: Wybierz walutę, wpisz kwotę i datę faktury, przychodu lub kosztu – kalkulator pobierze z NBP kurs średni z ostatniego dnia roboczego przed tą datą, czyli taki, jakiego wymagają przepisy o PIT, CIT i VAT. Policzy też różnice kursowe przy zapłacie (także w kilku ratach), przeliczy całą listę transakcji wklejoną z arkusza lub raportu brokera i pokaże tabelę kursów z wybranego dnia.
faq:
  - pytanie: Jaki kurs NBP stosuje się do faktury w walucie obcej?
    odpowiedz: Kurs średni NBP (tabela A, dla rzadszych walut – tabela B) z ostatniego dnia roboczego przed dniem powstania obowiązku podatkowego w VAT. Jeśli faktura została wystawiona przed tym dniem – z dnia roboczego przed wystawieniem faktury (art. 31a ustawy o VAT). Zamiast kursu NBP można stosować kurs Europejskiego Banku Centralnego.
  - pytanie: Po jakim kursie przelicza się przychód w walucie w PIT?
    odpowiedz: Po kursie średnim NBP z ostatniego dnia roboczego poprzedzającego dzień uzyskania przychodu (art. 11a ust. 1 ustawy o PIT). Koszty – z dnia roboczego przed dniem poniesienia kosztu, a podatek zapłacony za granicą – przed dniem jego zapłaty.
  - pytanie: Co jeśli dzień przed fakturą to sobota, niedziela albo święto?
    odpowiedz: Bierze się kurs z ostatniego dnia, w którym NBP ogłosił tabelę. Do faktury z poniedziałku stosuje się zwykle kurs z piątku, a do faktury z 7 stycznia 2027 r. (czwartek po święcie Trzech Króli) – kurs z 5 stycznia. Kalkulator wybiera tę datę automatycznie.
  - pytanie: Kiedy powstają różnice kursowe?
    odpowiedz: Gdy kurs z dnia zapłaty różni się od kursu, po którym zaksięgowano przychód lub koszt. Jeśli za fakturę sprzedażową na 1000 euro w dniu przychodu przypisano 4300 zł, a przy wymianie w banku klient zapłacił równowartość 4350 zł, powstaje 50 zł dodatniej różnicy kursowej – dodatkowego przychodu.
  - pytanie: Czym różnią się tabele kursów NBP A, B i C?
    odpowiedz: Tabela A to kursy średnie 32 najważniejszych walut, ogłaszane w każdy dzień roboczy. Tabela B to kursy średnie rzadszych walut (ponad 100), ogłaszane raz w tygodniu, zwykle w środę. Tabela C to kursy kupna i sprzedaży kilkunastu walut, po których NBP rozlicza się z bankami. Do podatków stosuje się kursy średnie z tabel A i B.
  - pytanie: Jak przeliczyć transakcje z zagranicznego brokera do PIT-38?
    odpowiedz: Każdą transakcję osobno – przychód ze sprzedaży po kursie z dnia roboczego przed dniem sprzedaży, a koszt zakupu po kursie z dnia roboczego przed dniem zakupu, tak samo prowizje. Wystarczy wkleić listę transakcji z raportu brokera w trybie „lista transakcji”.
powiazane:
  - kalkulator-vat
  - podatek-belki
  - kalkulator-pit-38
  - ryczalt
  - kalkulator-b2b
  - marza-i-narzut
  - dieta-zagraniczna
poradniki:
  - pit-38
  - dochody-z-zagranicy
  - zwrot-podatku-z-holandii
  - kindergeld
  - ksef-2027
  - vinted-olx-podatek
zrodla:
  - nazwa: Ustawa o podatku dochodowym od osób fizycznych – art. 11a, art. 14 ust. 1c, art. 14b, art. 22 ust. 5d i 6b, art. 24c (tekst jednolity Dz.U. 2026 poz. 592)
    url: https://eli.gov.pl/eli/DU/2026/592/ogl
  - nazwa: Ustawa o podatku od towarów i usług – art. 31a (tekst jednolity Dz.U. 2026 poz. 1263)
    url: https://eli.gov.pl/eli/DU/2026/1263/ogl
  - nazwa: Ustawa o zryczałtowanym podatku dochodowym – art. 6 ust. 1c (tekst jednolity Dz.U. 2025 poz. 843)
    url: https://eli.gov.pl/eli/DU/2025/843/ogl
  - nazwa: NBP Web API – kursy średnie (tabele A i B) oraz kupna i sprzedaży (tabela C)
    url: https://api.nbp.pl/
autor: redakcja
updated: 2026-12-07
draft: false
---

## Jak działa kalkulator kursów walut NBP?

Kalkulator pobiera kursy prosto z serwisu NBP – nic nie trzeba przepisywać z tabel. Ma cztery tryby:

- **Przelicz kwotę** – wybierz walutę i datę zdarzenia (faktury, przychodu, kosztu). Dostaniesz kurs średni z ostatniego dnia roboczego przed tą datą, numer tabeli i kwotę w złotych. Można też przeliczyć złote na walutę albo wziąć kurs ogłoszony w wybranym dniu.
- **Różnice kursowe** – wpisz fakturę i jedną, dwie lub trzy zapłaty. Przy wymianie w banku podaj kurs z potwierdzenia, a przy zapłacie z rachunku walutowego zostaw pole puste – kalkulator weźmie kurs NBP z dnia przed zapłatą.
- **Lista transakcji** – wklej z arkusza, wyciągu albo raportu brokera dowolnie wiele linii z datą i kwotą. Każda zostanie przeliczona po kursie z dnia roboczego przed jej datą, a wynik skopiujesz jako CSV.
- **Tabela kursów** – pełna tabela A z wybranego dnia ze zmianą względem poprzedniej tabeli.

Walut z tabeli B, ogłaszanej raz w tygodniu, jest ponad sto – od dirhama ZEA po dong wietnamski. Kalkulator sam wybiera właściwą tabelę.

```liczby
32 | waluty w tabeli A, ogłaszanej w każdy dzień roboczy
ponad 100 | walut w tabeli B (kursy raz w tygodniu)
1 dzień | wcześniej – kurs do podatków z dnia roboczego przed zdarzeniem
5% | odchylenie od kursu NBP, przy którym urząd może pytać o kurs banku
```

## Jaki kurs NBP do faktury w walucie obcej?

W VAT kwoty z faktury w walucie przelicza się po **kursie średnim NBP z ostatniego dnia roboczego przed dniem powstania obowiązku podatkowego** (art. 31a ust. 1 ustawy o VAT). Obowiązek podatkowy powstaje co do zasady z chwilą dostawy towaru lub wykonania usługi. Gdy faktura zostanie wystawiona wcześniej, liczy się kurs z dnia roboczego **przed jej wystawieniem** (ust. 2).

Ustawa daje dwie alternatywy:

- kurs **Europejskiego Banku Centralnego** z ostatniego dnia przed obowiązkiem podatkowym – waluty inne niż euro przelicza się wtedy przez ich kurs do euro,
- zasady z **podatku dochodowego** (art. 31a ust. 2a) – trzeba ich trzymać się przez co najmniej 12 miesięcy.

| Faktura | Kurs z dnia | Dlaczego |
| --- | --- | --- |
| środa, usługa wykonana tego dnia | wtorek | ostatni dzień roboczy przed obowiązkiem |
| poniedziałek | piątek | sobota i niedziela to nie dni robocze |
| czwartek 7 stycznia 2027 r. | wtorek 5 stycznia | 6 stycznia – święto Trzech Króli |
| wystawiona przed wykonaniem usługi | dzień przed wystawieniem | art. 31a ust. 2 |

Faktury w Krajowym Systemie e-Faktur przelicza się tak samo – KSeF nie zmienił zasad kursu. Kto musi wystawiać faktury w KSeF od 2027 r., wyjaśniamy w poradniku o [KSeF](/poradniki/ksef-2027/). Kwoty netto, VAT i brutto przy fakturze z kilkoma stawkami policzysz w [kalkulatorze VAT](/firma/kalkulator-vat/).

## Po jakim kursie przeliczyć przychody i koszty w PIT?

Ustawa o PIT ma jedną zasadę dla wszystkich kwot w walutach – **kurs średni NBP z ostatniego dnia roboczego przed zdarzeniem** (art. 11a):

- **przychód** – przed dniem uzyskania przychodu. W firmie to dzień wydania towaru lub wykonania usługi, ale nie później niż dzień wystawienia faktury albo zapłaty (art. 14 ust. 1c),
- **koszt** – przed dniem poniesienia kosztu. Przy księdze przychodów i rozchodów to dzień wystawienia faktury (art. 22 ust. 6b), przy księgach rachunkowych – dzień zaksięgowania kosztu na podstawie faktury (ust. 5d),
- **odliczenia, wydatki i podatek zapłacony za granicą** – przed dniem wydatku lub zapłaty podatku.

Tak samo przelicza się wynagrodzenie z pracy za granicą, dywidendy i odsetki od zagranicznych papierów. Kurs z dnia zapłaty czy przelewu nie ma znaczenia dla przychodu – może za to stworzyć różnicę kursową. Zagraniczne dochody w zeznaniu opisujemy w poradniku o [dochodach z zagranicy](/poradniki/dochody-z-zagranicy/).

Podatek pobrany przez zagranicznego pracodawcę odzyskuje się osobno, w tamtejszym urzędzie. Na czym to polega, pokazujemy na przykładzie [zwrotu podatku z Holandii](/poradniki/zwrot-podatku-z-holandii/).

## Kiedy powstają różnice kursowe i jak je policzyć?

Różnica kursowa powstaje, gdy faktura w walucie zostanie zapłacona po innym kursie niż ten, po którym zaksięgowano przychód lub koszt (art. 24c ustawy o PIT). Dotyczy firm i działów specjalnych produkcji rolnej, także na ryczałcie.

| Faktura | Kurs przy zapłacie | Różnica |
| --- | --- | --- |
| sprzedażowa (przychód) | wyższy niż w dniu przychodu | dodatnia – przychód |
| sprzedażowa (przychód) | niższy | ujemna – koszt |
| zakupowa (koszt) | niższy niż w dniu kosztu | dodatnia – przychód |
| zakupowa (koszt) | wyższy | ujemna – koszt |

Przykład: faktura sprzedażowa na 1000 euro, kurs NBP z dnia przed przychodem 4,30 zł, czyli przychód 4300 zł. Klient płaci w dwóch ratach: 600 euro, które bank wymienia po 4,35 zł (2610 zł), i 400 euro na rachunek walutowy, gdy kurs NBP z dnia przed wpływem wynosi 4,25 zł (1700 zł). Pierwsza rata daje +30 zł, druga −20 zł, razem **+10 zł dodatniej różnicy kursowej**.

Jaki kurs przy zapłacie?

- przy **wymianie w banku lub kantorze** – kurs faktycznie zastosowany, z potwierdzenia transakcji,
- przy zapłacie **z rachunku walutowego lub na rachunek walutowy** waluty się nie wymienia, więc stosuje się kurs średni NBP z dnia roboczego przed zapłatą (art. 24c ust. 4).

Gdy kurs banku odbiega od kursu NBP o **więcej niż 5%**, urząd skarbowy może poprosić o wyjaśnienie, a bez niego sam ustalić kurs (ust. 5). Kalkulator ostrzega przed takim odchyleniem.

Na [ryczałcie](/firma/ryczalt/) dodatnie różnice zwiększają przychód, a ujemne – zmniejszają przychód w roku, w którym powstały (art. 6 ust. 1c ustawy o ryczałcie). Różnice kursowe nie zmieniają VAT – ten liczy się po kursie z dnia obowiązku podatkowego. Firmy z księgami rachunkowymi badanymi przez biegłego mogą liczyć różnice według przepisów o rachunkowości (art. 14b).

## Jak przeliczyć transakcje z zagranicznego brokera do PIT-38?

Każdą transakcję osobno, po kursie z dnia roboczego przed jej datą:

- **sprzedaż akcji lub ETF** – przychód po kursie z dnia przed dniem sprzedaży,
- **zakup** – koszt po kursie z dnia przed dniem zakupu,
- **prowizje i opłaty** – tak jak koszty, po kursie z dnia przed ich pobraniem,
- **dywidenda** – przychód po kursie z dnia przed wypłatą, a podatek pobrany za granicą po kursie z dnia przed jego zapłatą.

Przy kilkudziesięciu transakcjach ręczne szukanie kursów zajmuje godziny. W trybie „lista transakcji” wystarczy wkleić kolumny z raportu: datę, kwotę i walutę, w dowolnej kolejności. Kalkulator rozpozna daty w formatach RRRR-MM-DD i DD.MM.RRRR oraz kwoty z przecinkiem lub kropką, a wynik pozwoli skopiować do arkusza.

Podatek od zysku z inwestycji i dywidend policzysz w kalkulatorze [podatku Belki](/oszczedzanie/podatek-belki/). Jak wypełnić zeznanie, opisujemy w poradniku o [PIT-38](/poradniki/pit-38/).

## Czym różnią się tabele kursów NBP A, B i C?

| Tabela | Co zawiera | Jak często | Do czego |
| --- | --- | --- | --- |
| A | kursy średnie 32 walut (euro, dolar, funt, frank i inne) | każdy dzień roboczy | podatki, faktury, księgowość |
| B | kursy średnie ponad 100 rzadszych walut | raz w tygodniu, zwykle w środę | podatki przy walutach spoza tabeli A |
| C | kursy kupna i sprzedaży 13 walut | każdy dzień roboczy | rozliczenia NBP z bankami, niektóre umowy |

Przy walucie z tabeli B przyjmuje się ostatnią tabelę ogłoszoną przed dniem zdarzenia – nawet jeśli ma kilka dni. Kursy NBP to kursy urzędowe, nie kantorowe. Przy wymianie waluty w banku lub kantorze kurs jest inny, zwykle mniej korzystny o marżę – spread.

Kurs średni przydaje się też na co dzień, na przykład by sprawdzić, ile złotych to 250, 400 albo 600 euro [odszkodowania za opóźniony lot](/poradniki/odszkodowanie-za-opozniony-lot/).
