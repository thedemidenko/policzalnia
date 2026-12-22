---
slug: kalkulator-dat
sekcja: praca
title: Kalkulator dat - ile dni między datami, data za X dni, wiek i terminy wg Kodeksu cywilnego
nazwa_krotka: Kalkulator dat
meta_title: "Kalkulator dat - ile dni między datami, wiek | Policzalnia"
meta_description: "Policz dni między datami, datę za 30 dni lub 6 miesięcy, koniec terminu wg Kodeksu cywilnego (z przesunięciem z soboty), wiek i numer tygodnia."
kalkulator: daty
lead: Sprawdź, ile dni dzieli dwie daty, jaka data wypada za 30 dni albo pół roku, kiedy kończy się termin liczony według Kodeksu cywilnego, ile ktoś ma lat i w którym dniu skończy 18 lub 26 lat. Kalkulator pokazuje też dzień tygodnia, numer tygodnia i dni robocze w zakresie.
faq:
  - pytanie: Czy do terminu wlicza się dzień doręczenia?
    odpowiedz: Nie. Przy terminie w dniach dnia, w którym nastąpiło zdarzenie (doręczenie, zawarcie umowy, wydanie towaru), nie liczy się (art. 111 § 2 KC). Termin 14 dni od doręczenia w poniedziałek kończy się w poniedziałek za dwa tygodnie, o północy.
  - pytanie: Co jeśli koniec terminu wypada w sobotę, niedzielę lub święto?
    odpowiedz: Termin kończy się w najbliższym dniu, który nie jest sobotą ani dniem ustawowo wolnym od pracy (art. 115 KC). Dniami ustawowo wolnymi są niedziele i święta z ustawy o dniach wolnych od pracy, w tym Wigilia od 2025 r. Przy terminach w dniach roboczych użyj kalkulatora dni roboczych.
  - pytanie: Czy miesiąc to 30 dni?
    odpowiedz: Tylko wtedy, gdy termin nie musi biec w sposób ciągły – wtedy miesiąc liczy się jako 30 dni, a rok jako 365 dni (art. 114 KC). Zwykle termin miesięczny kończy się w dniu o tej samej dacie, np. od 15 marca do 15 kwietnia, a od 31 stycznia – w ostatnim dniu lutego.
  - pytanie: Od kiedy ma się 18 lat?
    odpowiedz: Od początku dnia 18. urodzin, czyli od pierwszej minuty tego dnia (art. 112 KC). Osoba urodzona 29 lutego w roku nieprzestępnym kończy kolejny rok życia 28 lutego.
  - pytanie: Ile tygodni ma rok?
    odpowiedz: 52 albo 53 tygodnie według ISO 8601. 2026 r. ma 53 tygodnie, bo zaczyna się w czwartek – 1 stycznia 2027 r. to jeszcze 53. tydzień 2026 r. 2027 r. ma 52 tygodnie.
  - pytanie: Ile dni ma rok?
    odpowiedz: 365 dni, a rok przestępny 366. Przestępny jest rok podzielny przez 4, z wyjątkiem lat podzielnych przez 100, ale niepodzielnych przez 400 – dlatego 2000 r. był przestępny, a 2100 r. nie będzie. Najbliższy rok przestępny to 2028.
  - pytanie: Jak policzyć wiek dziecka w miesiącach i tygodniach?
    odpowiedz: Wybierz tryb „wiek” i wpisz datę urodzenia. U dzieci do 3 lat kalkulator pokaże wiek w miesiącach z resztą dni, a u wszystkich – w tygodniach i dniach. Dziecko urodzone 10 maja 2026 r. ma 7 grudnia 2026 r. 6 miesięcy i 27 dni.
powiazane:
  - dni-robocze
  - przedawnienie
  - okres-wypowiedzenia
  - kalkulator-urlopu
  - kalkulator-odsetek
  - staz-pracy
poradniki:
  - dni-wolne-2027
  - ulga-dla-mlodych
  - zwolnienie-z-pracy
  - zaswiadczenie-o-dochodach
zrodla:
  - nazwa: Kodeks cywilny, art. 110–116 (t.j. Dz.U. 2026 poz. 795)
    url: https://api.sejm.gov.pl/eli/acts/DU/2026/795/text.pdf
  - nazwa: Ustawa o dniach wolnych od pracy (ISAP)
    url: https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU19510040028
autor: redakcja
updated: 2026-12-07
draft: false
---

## Jak działa kalkulator dat?

Kalkulator ma cztery tryby:

- **Ile dni między datami** – wpisz dwie daty, a dostaniesz liczbę dni, tygodni oraz odstęp w latach, miesiącach i dniach. Do tego dni robocze, soboty, niedziele i święta w zakresie. Zaznacz „licz oba dni”, jeśli liczysz np. długość urlopu – wtedy dochodzi dzień początkowy.
- **Data za X dni, tygodni, miesięcy lub lat** – wpisz datę i liczbę, a kalkulator poda datę końcową. Domyślnie liczy ją jak termin prawny: przesuwa koniec z soboty, niedzieli i święta na następny dzień roboczy. Liczba ujemna cofa w czasie.
- **Wiek** – wpisz datę urodzenia, żeby zobaczyć wiek w latach, miesiącach, tygodniach i dniach, datę następnych urodzin i dzień, w którym ktoś skończy 18, 26 czy 65 lat.
- **Dzień tygodnia i tydzień** – dla dowolnej daty: dzień tygodnia, numer tygodnia ISO, dzień roku, kwartał i czy to święto.

Wynik możesz skopiować jako link – w adresie zapiszą się wpisane daty.

## Jak policzyć, ile dni jest między datami?

Odejmij datę wcześniejszą od późniejszej. Od 7 do 31 grudnia 2026 r. jest **24 dni** – tak samo liczy Excel, gdy odejmiesz komórki (`=B1-A1`), i tak liczy się terminy w dniach, bo dnia początkowego się nie wlicza.

Gdy liczysz okres, w którym oba dni się liczą – urlop, zwolnienie lekarskie, czas trwania umowy – dodaj 1 dzień. Od poniedziałku 30 marca do piątku 3 kwietnia 2026 r. różnica dat to 4 dni, ale urlop trwa 5 dni.

| Zakres | Różnica dat | Oba dni | Dni robocze |
| --- | --- | --- | --- |
| 7–31 grudnia 2026 | 24 | 25 | 17 |
| 1 stycznia – 25 czerwca 2027 | 175 | 176 | 121 |
| cały 2027 r. | 364 | 365 | 253 |

Dni robocze w tabeli to dni od poniedziałku do piątku bez świąt, z oboma dniami zakresu. W 2027 r. jest ich 253, ale wymiar czasu pracy wynosi 251 dni, bo dwa święta wypadają w sobotę – szczegóły w [kalkulatorze dni roboczych](/praca/dni-robocze/).

## Jak liczyć terminy według Kodeksu cywilnego?

Zasady liczenia terminów są w art. 110–116 Kodeksu cywilnego. Stosuje się je zawsze, gdy ustawa, orzeczenie sądu, decyzja urzędu albo umowa określa termin, ale nie mówi, jak go liczyć (art. 110 KC):

- **Termin w dniach** kończy się z upływem ostatniego dnia, a dnia zdarzenia, od którego liczy się termin, nie wlicza się (art. 111 KC).
- **Termin w tygodniach, miesiącach lub latach** kończy się w dniu, który nazwą lub datą odpowiada dniowi początkowemu. Gdy takiego dnia w ostatnim miesiącu nie ma – w ostatnim dniu tego miesiąca (art. 112 KC).
- **Początek, środek i koniec miesiąca** to 1., 15. i ostatni dzień miesiąca, a pół miesiąca to 15 dni (art. 113 KC).
- **Gdy termin nie musi biec bez przerwy**, miesiąc liczy się jako 30 dni, a rok jako 365 dni (art. 114 KC).
- **Koniec w sobotę lub dzień ustawowo wolny** przesuwa się na następny dzień, który nie jest sobotą ani dniem wolnym (art. 115 KC).

| Termin | Od | Koniec | Dlaczego? |
| --- | --- | --- | --- |
| 14 dni | 11.12.2026 | 28.12.2026 | 25.12 to święto, 26.12 sobota, 27.12 niedziela |
| 30 dni | 7.12.2026 | 7.01.2027 | 6.01 to Trzech Króli |
| 2 tygodnie | środa 2.12.2026 | środa 16.12.2026 | ten sam dzień tygodnia |
| 1 miesiąc | 31.01.2027 | 1.03.2027 | brak 31 lutego → 28.02, niedziela |
| 6 miesięcy | 7.12.2026 | 7.06.2027 | ta sama data |
| 6 miesięcy (art. 114) | 7.12.2026 | 7.06.2027 | 180 dni → sobota 5.06 |

Kodeks pracy i procedury mają czasem własne zasady – np. okres wypowiedzenia liczony w tygodniach lub miesiącach kończy się w sobotę albo ostatniego dnia miesiąca (art. 30 § 2¹ KP). Dlatego wypowiedzenie liczy osobny [kalkulator okresu wypowiedzenia](/praca/okres-wypowiedzenia/), a terminy przedawnienia długów – [kalkulator przedawnienia](/firma/przedawnienie/).

## Kiedy kończy się termin, który wypada w weekend lub święto?

W najbliższy dzień, który nie jest sobotą ani dniem ustawowo wolnym od pracy. Dniami wolnymi są niedziele i święta z ustawy o dniach wolnych od pracy: Nowy Rok, Trzech Króli, Wielkanoc z poniedziałkiem, 1 i 3 maja, Zielone Świątki, Boże Ciało, 15 sierpnia, 1 i 11 listopada, Wigilia oraz oba dni Bożego Narodzenia.

Przesunięcie dotyczy tylko końca terminu. Gdy termin zaczyna się w sobotę, liczysz go normalnie, od następnego dnia. Przy liczeniu wstecz (np. „najpóźniej 7 dni przed zebraniem”) kalkulator nie przesuwa daty – art. 115 KC mówi o końcu terminu, a przesunięcie na następny dzień skróciłoby czas na reakcję. W takich sprawach sprawdź przepis, z którego wynika termin.

Jeśli umowa lub przepis mówi o **dniach roboczych**, nie liczysz dni kalendarzowych z przesunięciem, tylko same dni robocze, pomijając weekendy i święta. Do tego służy [kalkulator dni roboczych](/praca/dni-robocze/).

## Jak obliczyć wiek i kiedy ktoś kończy 18 lub 26 lat?

Wiek to pełne lata od daty urodzenia, a reszta to pełne miesiące i dni. Osoba urodzona 10 maja 1990 r. ma 7 grudnia 2026 r. **36 lat, 6 miesięcy i 27 dni** – to 13 360 dni życia.

Kolejny rok życia kończy się **z początkiem dnia urodzin** (art. 112 KC). Kto urodził się 15 marca 2001 r., kończy 26 lat 15 marca 2027 r., od pierwszej minuty tego dnia. Przy urodzinach 29 lutego w roku nieprzestępnym liczy się 28 lutego – osoba urodzona 29 lutego 2008 r. skończyła 18 lat 28 lutego 2026 r.

Przepisy podatkowe mają tu jeden wyjątek: [ulga dla młodych](/poradniki/ulga-dla-mlodych/) obejmuje przychody do dnia 26. urodzin włącznie – tak wynika z objaśnień Ministra Finansów. Przychód wypłacony w dniu urodzin jest więc jeszcze zwolniony z PIT.

## Jaki jest numer tygodnia?

W Polsce tygodnie numeruje się według normy ISO 8601. Tydzień zaczyna się w poniedziałek, a 1. tydzień roku to ten, w którym jest pierwszy czwartek stycznia (czyli ten, w którym jest 4 stycznia).

Przez to kilka pierwszych dni stycznia może należeć do ostatniego tygodnia poprzedniego roku, a ostatnie dni grudnia – do 1. tygodnia następnego. 1 stycznia 2027 r. (piątek) to 53. tydzień 2026 r., a 7 grudnia 2026 r. – 50. tydzień. W trybie „dzień tygodnia i tydzień” kalkulator pokazuje przy numerze rok tygodnia, gdy różni się od roku daty.
