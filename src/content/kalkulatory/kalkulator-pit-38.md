---
slug: kalkulator-pit-38
sekcja: oszczedzanie
title: Kalkulator PIT-38 - FIFO i kursy NBP dla akcji, ETF i kryptowalut z listy transakcji
nazwa_krotka: PIT-38 z transakcji
meta_title: "Kalkulator PIT-38 - FIFO i kursy NBP | Policzalnia"
meta_description: "Wklej transakcje od brokera, a kalkulator PIT-38 dopasuje kupna metodą FIFO, przeliczy waluty po kursach NBP i policzy przychód, koszty i 19% podatku."
kalkulator: transakcje
lead: Wklej historię transakcji od brokera albo wpisz kupna i sprzedaże ręcznie. Kalkulator dopasuje sprzedaże do najstarszych kupn (FIFO), sam pobierze kursy średnie NBP z dnia roboczego przed każdą transakcją i policzy przychód, koszty, dochód i 19% podatku do PIT-38 – osobno dla akcji i ETF, osobno dla kryptowalut. Plik zostaje w Twojej przeglądarce.
faq:
  - pytanie: Co to jest metoda FIFO w PIT-38?
    odpowiedz: FIFO (pierwsze weszło, pierwsze wyszło) oznacza, że sprzedajesz zawsze najstarsze kupione akcje danej spółki. Gdy kupisz 10 akcji po 200 USD, potem 10 po 180 USD i sprzedasz 15, kosztem jest 10 akcji z pierwszego kupna i 5 z drugiego. Przy papierach wartościowych to obowiązek z ustawy, a kolejkę prowadzi się osobno dla każdego rachunku maklerskiego.
  - pytanie: Jaki kurs NBP przyjąć do PIT-38?
    odpowiedz: Kurs średni NBP z ostatniego dnia roboczego przed dniem uzyskania przychodu albo poniesienia kosztu – osobno dla każdego kupna i sprzedaży. Nie ma jednej odpowiedzi, czy tym dniem jest data zawarcia transakcji, czy rozliczenia (u brokerów zwykle 1–2 dni robocze później). Kalkulator liczy od dat, które wpiszesz – trzymaj się jednej konwencji przez cały rok.
  - pytanie: Czy prowizja brokera jest kosztem w PIT-38?
    odpowiedz: Tak. Prowizja od kupna powiększa koszt nabycia akcji i rozlicza się ją dopiero przy ich sprzedaży, proporcjonalnie do sprzedanej liczby. Prowizja od sprzedaży jest kosztem w roku sprzedaży. Prowizje w walucie przelicza się po kursie NBP z dnia roboczego przed transakcją.
  - pytanie: Jak rozliczyć Revolut, Trading 212, XTB czy Interactive Brokers?
    odpowiedz: Zagraniczni brokerzy, np. Revolut, Trading 212 czy Interactive Brokers, nie wystawiają PIT-8C, więc przychód i koszty liczysz sam. Pobierz z aplikacji historię transakcji w CSV i wklej ją albo wczytaj plik. Kalkulator rozpoznaje typowe nagłówki kolumn (data, typ, symbol, ilość, cena, waluta, prowizja); gdy ich nie rozpozna, zostaw w pliku tylko te kolumny albo wpisz transakcje w liniach. Polskie biura maklerskie, np. XTB, wystawiają PIT-8C – wtedy wystarczy przepisać z niego kwoty.
  - pytanie: Jak policzyć kryptowaluty w PIT-38?
    odpowiedz: Inaczej niż akcje – bez FIFO. Przychodem jest sprzedaż kryptowaluty za złote, walutę albo towary i usługi, a kosztem wszystkie kupna w danym roku (z prowizjami) plus nadwyżka kosztów z lat ubiegłych. Wymiana jednej kryptowaluty na inną nie jest przychodem. Gdy koszty przekroczą przychody, różnica przechodzi na następny rok.
  - pytanie: Co jeśli sprzedaję więcej akcji, niż widać na liście?
    odpowiedz: Brakuje wtedy kupna z poprzednich lat. Kalkulator pokaże ostrzeżenie i nie policzy kosztu tej części. Dopisz brakujące kupna z wcześniejszych lat – w FIFO liczą się wszystkie, także sprzed roku podatkowego.
powiazane:
  - podatek-belki
  - kursy-walut-nbp
  - dywidenda
  - inwestycje
  - ike
  - ikze
poradniki:
  - pit-38
  - dochody-z-zagranicy
  - ike-czy-ikze
zrodla:
  - nazwa: Ustawa o podatku dochodowym od osób fizycznych – art. 11a ust. 1–2 (kurs NBP), art. 17 ust. 1f i art. 22 ust. 14–16 (kryptowaluty), art. 24 ust. 10 i art. 30b ust. 7–7a (FIFO), art. 30b ust. 1 i 1a (19%) (tekst jednolity Dz.U. 2026 poz. 592)
    url: https://eli.gov.pl/eli/DU/2026/592/ogl
  - nazwa: Ordynacja podatkowa – art. 63 § 1 (zaokrąglenia), tekst jednolity Dz.U. 2026 poz. 622
    url: https://eli.gov.pl/eli/DU/2026/622/ogl
  - nazwa: NBP – kursy średnie walut obcych (tabela A), API
    url: https://api.nbp.pl/
autor: redakcja
updated: 2026-12-07
draft: false
---

## Jak działa kalkulator PIT-38?

1. Wybierz, co rozliczasz: **akcje, ETF i inne papiery** albo **kryptowaluty**.
2. Wklej listę transakcji lub wczytaj plik CSV z historią od brokera. Możesz też wpisać transakcje ręcznie – każda w osobnej linii: data, K (kupno) lub S (sprzedaż), symbol, ilość, cena, waluta i prowizja, np. `2026-03-10 K AAPL 10 180 USD 1`.
3. Wybierz rok podatkowy. Kalkulator pobierze z NBP kursy średnie z dnia roboczego przed każdą transakcją w walucie, dopasuje sprzedaże do kupn metodą FIFO i policzy wynik każdej sprzedaży.
4. Jeśli odliczasz stratę z lat ubiegłych, wpisz kwotę odliczaną w tym roku – kalkulator obniży o nią dochód.

Pod wynikiem zobaczysz tabelę sprzedaży z przychodem, kosztem i zyskiem w złotych oraz pozycje, które zostały otwarte na koniec roku. Gotowe kwoty przepiszesz do PIT-38 albo do kalkulatora [podatku Belki](/oszczedzanie/podatek-belki/), gdzie dodasz też dywidendy z zagranicy. Cały plik przetwarzamy w Twojej przeglądarce – do NBP trafiają tylko zapytania o kursy walut.

```liczby
19% | podatku od dochodu
FIFO | najstarsze akcje sprzedajesz pierwsze
D-1 | kurs NBP z dnia roboczego przed transakcją
30 kwietnia | termin PIT-38
```

## Jak policzyć podatek od akcji z zagranicznego brokera?

Przykład z listy, która wczytuje się na start. Kupujesz akcje Apple za dolary, płacąc 1 USD prowizji od każdej transakcji:

| Transakcja | W USD | Kurs NBP | W złotych |
| --- | --- | --- | --- |
| 5.01 kupno 10 szt. po 200 USD | 2001 | 3,5963 (2.01) | 7196,20 |
| 10.03 kupno 10 szt. po 180 USD | 1801 | 3,7075 (9.03) | 6677,21 |
| 15.06 sprzedaż 15 szt. po 220 USD | 3300 | 3,6697 (12.06) | 12&nbsp;110,01 |
| prowizja od sprzedaży | 1 | 3,6697 | 3,67 |

Według FIFO kosztem sprzedanych 15 akcji jest całe pierwsze kupno (7196,20 zł) i połowa drugiego (3338,60 zł) plus prowizja od sprzedaży – razem 10&nbsp;538,47 zł. Zysk to 1571,54 zł. Pozostałe 5 akcji z kosztem 3338,60 zł czeka na sprzedaż w kolejnych latach.

W tym samym roku sprzedajesz ze stratą akcje polskiej spółki: kupno 20 szt. po 250 zł i sprzedaż po 230 zł, z prowizją 5 zł za każdym razem – strata 410 zł. W PIT-38 zyski i straty z papierów wartościowych sumuje się w jednym roku:

| Pozycja | Kwota |
| --- | --- |
| przychód | 16&nbsp;710,01&nbsp;zł |
| koszty | 15&nbsp;548,47&nbsp;zł |
| dochód (po zaokrągleniu) | 1162&nbsp;zł |
| podatek 19% | 221&nbsp;zł |

## Jak działa metoda FIFO?

Przy sprzedaży papierów wartościowych kupionych po różnych cenach ustawa każe przyjąć, że sprzedajesz te kupione najwcześniej. Zasady, które stosuje kalkulator:

- **kolejka dla każdej spółki osobno** – sprzedaż akcji Apple zdejmuje tylko kupna Apple,
- **osobno dla każdego rachunku** – akcje tej samej spółki na dwóch rachunkach to dwie kolejki. Rachunek wskażesz kolumną „rachunek” w pliku,
- **częściowe partie** – gdy sprzedajesz część partii, koszt dzieli się proporcjonalnie do liczby akcji,
- **kupna z poprzednich lat się liczą** – jeśli sprzedajesz w 2026 r. akcje kupione w 2024 r., wklej też tamte kupna. Kalkulator weźmie do PIT-38 tylko sprzedaże z wybranego roku.

Każde kupno przelicza się na złote po kursie z dnia roboczego przed jego datą, a nie po kursie z dnia sprzedaży. Dlatego zysk w złotych może się różnić od zysku w dolarach – na tym samym kursie akcji możesz zarobić albo stracić na samej walucie.

## Od której daty liczyć kurs NBP?

Ustawa mówi o kursie z ostatniego dnia roboczego przed dniem uzyskania przychodu lub poniesienia kosztu, ale nie rozstrzyga wprost, czy przy akcjach tym dniem jest zawarcie transakcji, czy jej rozliczenie. W praktyce:

- część podatników i doradców przyjmuje **datę zawarcia transakcji** – tak też wyglądają raporty wielu brokerów,
- inni wskazują **datę rozliczenia** (zwykle 1–2 dni robocze później), bo dopiero wtedy przychód jest „należny” w pieniądzu na rachunku.

Kalkulator liczy od dat, które podasz. Jeśli plik ma obie kolumny, zostaw tę, którą stosujesz, i trzymaj się jej w całym zeznaniu. Gdy chcesz mieć pewność, możesz złożyć wniosek o interpretację indywidualną do KIS.

## Jak policzyć kryptowaluty?

W trybie **kryptowaluty** kalkulator nie dopasowuje partii, bo przepisy o kryptowalutach liczą inaczej:

- przychód to sprzedaż kryptowaluty za walutę tradycyjną (złote, dolary) albo zapłata nią za towary i usługi,
- koszt to wszystkie kupna w danym roku z prowizjami, niezależnie od tego, czy kupione monety zostały sprzedane,
- nadwyżka kosztów z poprzedniego roku (z PIT-38 za ten rok) powiększa koszty – wpisz ją w polu „Nadwyżka kosztów z poprzedniego roku”,
- wymiany jednej kryptowaluty na inną nie wpisuj – nie są przychodem ani kosztem.

Kryptowalut nie łączy się z akcjami: stratą na akcjach nie obniżysz zysku z kryptowalut i odwrotnie.

## Co zrobić, gdy pliku nie da się wczytać?

Każdy broker eksportuje historię inaczej, a część dodaje do pliku wpłaty, wypłaty, dywidendy czy przewalutowania. Kalkulator pomija wiersze, które nie są kupnem ani sprzedażą, i pokazuje, ile ich było. Jeśli nie rozpozna kolumn:

- zostaw w arkuszu tylko kolumny z datą, typem (kupno, sprzedaż), symbolem, ilością, ceną, walutą i prowizją i zapisz go jako CSV,
- daty zapisz jako RRRR-MM-DD albo DD.MM.RRRR – zapis 03/02/2026 jest niejednoznaczny, więc kalkulator go odrzuci,
- albo wpisz transakcje ręcznie, po jednej w linii.

Kalkulator nie obsługuje splitów, transferów akcji między brokerami, krótkiej sprzedaży ani instrumentów pochodnych (CFD, kontrakty) – takie pozycje policz osobno. Wynik jest pomocą w rozliczeniu, a nie gotowym zeznaniem: przed złożeniem PIT-38 porównaj go z raportem od brokera.
