---
slug: przecietne-wynagrodzenie
title: Ile wynosi przeciętne wynagrodzenie w Polsce?
nazwa_krotka: Przeciętne wynagrodzenie
meta_title: "Przeciętne wynagrodzenie - średnia krajowa brutto | Policzalnia"
meta_description: "Przeciętne wynagrodzenie w {{kw_okres}} to {{kw}} brutto. Kwartały, sektor przedsiębiorstw, historia od 1950 r. i pensje po uwzględnieniu inflacji."
sekcja: praca
kolejnosc: 1
wartosc: "{{kw}}"
opis: "brutto w {{kw_okres}}, +{{kw_rr}} rok do roku"
odpowiedz: "Przeciętne wynagrodzenie w gospodarce narodowej w {{kw_okres}} wyniosło <b>{{kw}} brutto</b>, czyli ok. {{kw_netto}} na rękę. To o {{kw_rr}} więcej niż rok wcześniej."
kafle:
  - "{{kw}} | przeciętne brutto w {{kw_okres}}"
  - "{{roczne}} | przeciętne brutto w całym {{rok_sr}} r. (do emerytur)"
  - "{{sektor}} | w firmach w {{sektor_okres}}"
  - "{{prog27}} | prognoza na 2027 r., od której liczy się ZUS"
kalkulatory: [kalkulator-wynagrodzen, inflacja, skladki-zus]
poradniki: [placa-minimalna, praca-na-emeryturze, koszt-pracownika]
faq:
  - pytanie: "Ile wynosi średnia krajowa?"
    odpowiedz: "Najnowsze przeciętne wynagrodzenie w gospodarce narodowej to {{kw}} brutto (w {{kw_okres}}). Rok wcześniej było to {{kw_rok_temu}}. W całym {{rok_sr}} r. średnia wyniosła {{roczne}}."
  - pytanie: "Ile to jest średnia krajowa na rękę?"
    odpowiedz: "{{kw}} brutto to ok. {{kw_netto}} na rękę przy umowie o pracę, podstawowych kosztach, złożonym PIT-2 i bez PPK. Po przekroczeniu progu podatkowego w trakcie roku wypłata będzie niższa."
  - pytanie: "Czym różni się przeciętne wynagrodzenie w gospodarce narodowej od sektora przedsiębiorstw?"
    odpowiedz: "Gospodarka narodowa obejmuje wszystkich pracodawców i jest ogłaszana co kwartał. Sektor przedsiębiorstw to firmy z co najmniej 10 pracującymi, bez m.in. szkół, szpitali publicznych i urzędów – GUS podaje go co miesiąc."
  - pytanie: "Dlaczego GUS podaje dwie kwoty za 2025 rok?"
    odpowiedz: "Kwota 8903,56 zł to komunikat z lutego 2026 r. wydany na potrzeby emerytur i rent z FUS – ona obowiązuje w ZUS. Dane ostateczne, ogłoszone w październiku 2026 r., wynoszą {{roczne_ostateczne}}."
  - pytanie: "Kiedy GUS ogłosi następne przeciętne wynagrodzenie?"
    odpowiedz: "Komunikaty kwartalne ukazują się około 9. dnia lutego, maja, sierpnia i listopada. Dane o płacach w firmach pojawiają się co miesiąc, zwykle około 20. dnia."
  - pytanie: "Ile można dorobić do wcześniejszej emerytury?"
    odpowiedz: "Od {{dor_od}} do {{dor_do}} do {{dor_dolny}} brutto miesięcznie bez zmniejszenia świadczenia. Po przekroczeniu {{dor_gorny}} ZUS je zawiesza. Te kwoty to 70% i 130% przeciętnego wynagrodzenia."
zrodla:
  - nazwa: "GUS – komunikat o przeciętnym wynagrodzeniu w III kwartale 2026 r."
    url: https://stat.gov.pl/sygnalne/komunikaty-i-obwieszczenia/lista-komunikatow-i-obwieszczen/komunikat-w-sprawie-przecietnego-wynagrodzenia-w-trzecim-kwartale-2026-r-,271,54.html
  - nazwa: "GUS – przeciętne miesięczne wynagrodzenie w latach 1950–2025"
    url: https://stat.gov.pl/obszary-tematyczne/rynek-pracy/pracujacy-zatrudnieni-wynagrodzenia-koszty-pracy/przecietne-miesieczne-wynagrodzenie-w-gospodarce-narodowej-w-latach-1950-2025,2,1.html
  - nazwa: "GUS – wynagrodzenia w sektorze przedsiębiorstw w listopadzie 2026 r. (21.12.2026)"
    url: https://stat.gov.pl/obszary-tematyczne/rynek-pracy/pracujacy-zatrudnieni-wynagrodzenia-koszty-pracy/przecietne-zatrudnienie-i-wynagrodzenie-w-sektorze-przedsiebiorstw-w-listopadzie-2026-r-,3,180.html
  - nazwa: "ZUS – przeciętne wynagrodzenie od 1950 r."
    url: https://www.zus.pl/baza-wiedzy/skladki-wskazniki-odsetki/wskazniki/przecietne-wynagrodzenie-w-latach
autor: redakcja
updated: 2026-12-28
draft: false
---

## Ile wynosiło przeciętne wynagrodzenie w kolejnych kwartałach?

{{blok:kwartaly}}

Pierwszy kwartał bywa najwyższy, bo wypłacane są wtedy premie roczne i trzynastki. Dlatego kwartał porównuje się z tym samym kwartałem rok wcześniej: w {{kw_okres}} pensja wzrosła o {{kw_rr_zl}}, czyli o {{kw_rr}}.

## Ile zarabia się średnio w firmach?

Co miesiąc GUS podaje przeciętne wynagrodzenie w sektorze przedsiębiorstw – w firmach z co najmniej 10 pracującymi. W {{sektor_okres}} było to **{{sektor}} brutto**, o {{sektor_rr}} więcej niż rok wcześniej.

{{blok:sektor}}

Ta kwota nie obejmuje m.in. małych firm oraz większości szkół, szpitali publicznych i urzędów, więc nie zastępuje średniej dla całej gospodarki.

## Czy średnia pensja pokazuje, ile zarabia typowa osoba?

Nie. Średnią podnoszą najwyższe zarobki, dlatego większość zatrudnionych dostaje mniej. Typową pensję lepiej pokazuje [mediana zarobków](/wskazniki/mediana-zarobkow/): w {{med_okres}} wyniosła {{med}}, podczas gdy średnia w tym samym miesiącu – {{med_sr}}. Mediana nie rośnie wszędzie tak samo – [wzrost pensji w powiatach](/wskazniki/gdzie-rosna-pensje/) pokazujemy na mapie.

```widzet
nazwa: pensja-na-tle
```

## Do czego służy przeciętne wynagrodzenie?

| Co od niego zależy | Które wynagrodzenie się liczy |
| --- | --- |
| Limity dorabiania do wcześniejszej emerytury i renty | kwartalne: 70% i 130% – teraz {{dor_dolny}} i {{dor_gorny}} |
| Podstawa „dużego” ZUS i [limit 30-krotności](/wskazniki/limity-zus/) | prognozowane na dany rok – {{prog26}} w 2026 r. i {{prog27}} w 2027 r. |
| Limity wpłat na [IKE](/oszczedzanie/ike/) i [IKZE](/oszczedzanie/ikze/) | prognozowane: trzykrotność dla IKE, 1,2-krotność dla IKZE |
| Składka zdrowotna na [ryczałcie](/firma/ryczalt/) | sektor przedsiębiorstw w IV kwartale poprzedniego roku |
| Kwota bazowa i waloryzacja [emerytur](/praca/waloryzacja-emerytur/) | roczne – {{roczne}} za {{rok_sr}} r. |

Dla wcześniejszych emerytów i rencistów limity zmieniają się co trzy miesiące – zasady opisujemy w poradniku [praca na emeryturze](/poradniki/praca-na-emeryturze/).

## Jak zmieniało się przeciętne wynagrodzenie od 1950 roku?

Ostatnia kolumna pokazuje, ile ta pensja byłaby warta dzisiaj. Kwoty sprzed 1995 r. podajemy w starych złotych, a w ostatniej kolumnie – po denominacji i z uwzględnieniem inflacji.

{{blok:roczne}}

> Od 1999 r. pensja brutto obejmuje składki pracownika, wcześniej ich nie zawierała. Skok w 1999 r. wynika więc w dużej części ze zmiany zasad, a nie z podwyżek.

Własną pensję z dowolnego roku przeliczysz w [kalkulatorze inflacji](/oszczedzanie/inflacja/).

## Ile wynosi płaca minimalna wobec średniej?

Obecna płaca minimalna ({{min}}) to {{min_do_kw}} przeciętnego wynagrodzenia, licząc od kwoty {{kw}}. Historię najniższej pensji i kwoty na rękę znajdziesz w poradniku [płaca minimalna](/poradniki/placa-minimalna/).
