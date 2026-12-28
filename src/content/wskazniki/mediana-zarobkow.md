---
slug: mediana-zarobkow
title: Ile wynosi mediana zarobków w Polsce?
nazwa_krotka: Mediana zarobków
meta_title: "Mediana zarobków w Polsce - ile wynosi w powiatach? | Policzalnia"
meta_description: "Mediana zarobków w {{med_okres}} to {{med}} brutto. Sprawdź, gdzie jest Twoja pensja – według wieku, województwa i {{pow_ile}} miast oraz powiatów."
sekcja: praca
kolejnosc: 2
wartosc: "{{med}}"
opis: "brutto w {{med_okres}}, +{{med_rr}} rok do roku"
odpowiedz: "Mediana wynagrodzeń w {{med_okres}} wyniosła <b>{{med}} brutto</b>, czyli ok. {{med_netto}} na rękę. Połowa zatrudnionych zarabia mniej, a połowa więcej. To najnowsze dane GUS, opublikowane {{med_pub}}"
kafle:
  - "{{med}} | mediana brutto w {{med_okres}}"
  - "{{med_sr}} | średnia w tym samym miesiącu"
  - "{{dec1}} | 10% zarabia nie więcej niż tyle"
  - "{{dec9}} | 10% zarabia co najmniej tyle"
kalkulatory: [kalkulator-wynagrodzen, stawka-godzinowa, inflacja]
poradniki: [placa-minimalna, z-etatu-na-b2b, drugi-prog-podatkowy]
faq:
  - pytanie: "Ile wynosi mediana zarobków w Polsce?"
    odpowiedz: "W {{med_okres}} mediana wyniosła {{med}} brutto, o {{med_rr}} więcej niż rok wcześniej ({{med_rok_temu}}). To ok. {{med_netto}} na rękę przy umowie o pracę z PIT-2 i bez PPK."
  - pytanie: "Czym różni się mediana od średniej?"
    odpowiedz: "Mediana to pensja osoby dokładnie w środku stawki, a średnia – suma wszystkich pensji podzielona przez liczbę osób. Kilka bardzo wysokich zarobków podnosi średnią, ale nie zmienia mediany. W {{med_okres}} różnica wyniosła {{med_roznica}}."
  - pytanie: "Ile trzeba zarabiać, żeby być w 10% najlepiej zarabiających?"
    odpowiedz: "Co najmniej {{dec9}} brutto miesięcznie – to dziewiąty decyl w {{med_okres}} Próg 20% najlepiej zarabiających to {{dec8}}."
  - pytanie: "Ile wynosi mediana zarobków w Warszawie?"
    odpowiedz: "{{waw}} brutto w {{med_okres}} dla osób mieszkających w Warszawie. W Krakowie to {{krk}}, we Wrocławiu {{wro}}, w Poznaniu {{poz}}, w Gdańsku {{gda}}, a w Łodzi {{lodz}}."
  - pytanie: "Ile zarabiają kobiety, a ile mężczyźni?"
    odpowiedz: "Mediana dla mężczyzn wyniosła {{med_m}}, a dla kobiet {{med_k}} – różnica to {{med_luka}}. To porównanie wszystkich zatrudnionych, bez uwzględnienia zawodu, stażu i branży."
  - pytanie: "Dlaczego mediana jest publikowana z opóźnieniem?"
    odpowiedz: "GUS liczy ją z danych o składkach z ZUS, które trzeba zebrać i oczyścić. Dane za dany miesiąc pojawiają się po około pięciu miesiącach, ale obejmują także najmniejsze firmy."
zrodla:
  - nazwa: "GUS – rozkład wynagrodzeń w gospodarce narodowej w czerwcu 2026 r. (2.12.2026)"
    url: https://stat.gov.pl/obszary-tematyczne/rynek-pracy/pracujacy-zatrudnieni-wynagrodzenia-koszty-pracy/rozklad-wynagrodzen-w-gospodarce-narodowej-w-czerwcu-2026-r-,32,30.html
autor: redakcja
updated: 2026-12-03
draft: false
---

## Gdzie jest twoja pensja?

```widzet
nazwa: pensja-na-tle
```

Wynik opiera się na decylach GUS, czyli progach, które dzielą zatrudnionych na dziesięć równych grup. Między progami szacujemy położenie proporcjonalnie.

## Ile zarabia 10%, 50% i 90% zatrudnionych?

{{blok:decyle}}

Każdy próg oznacza, że podana część zatrudnionych zarabia nie więcej niż wskazana kwota. Pierwszy decyl jest równy płacy minimalnej, która w {{med_okres}} wynosiła 4806 zł. Nie więcej dostawało 11,8% zatrudnionych. Kwoty na rękę są orientacyjne: umowa o pracę, PIT-2, pierwszy próg, bez PPK.

## Jak mediana zmienia się z miesiąca na miesiąc?

{{blok:mediana_miesiace}}

W grudniu i w pierwszych miesiącach roku mediana rośnie przez premie i nagrody, dlatego najlepiej porównywać ten sam miesiąc rok do roku. Mediana to dziś {{med_udzial}} średniej.

## Ile wynosi mediana w twoim mieście lub powiecie?

Dane dotyczą miejsca **zamieszkania**, a nie siedziby firmy. Najwyższa mediana: {{pow_max}} ({{pow_max_kw}}), najniższa: {{pow_min}} ({{pow_min_kw}}). O ile wzrosły przez rok, sprawdzisz na mapie [gdzie pensje rosną najszybciej](/wskazniki/gdzie-rosna-pensje/). Jak te pensje mają się do cen mieszkań, pokazuje ranking [ile lat pracy na mieszkanie w powiatach](/wskazniki/ile-lat-pracy-na-mieszkanie/).

{{blok:powiaty}}

## W którym województwie zarabia się najwięcej?

{{blok:wojewodztwa}}

Najwyższa mediana jest w województwie {{woj_max}} ({{woj_max_kw}}), najniższa – w województwie {{woj_min}} ({{woj_min_kw}}). Średnia różni się mocniej niż mediana, bo w dużych miastach pracuje więcej osób z bardzo wysokimi pensjami.

## Ile zarabiają osoby w różnym wieku?

{{blok:wiek}}

## Czy w dużej firmie zarabia się więcej?

{{blok:wielkosc}}

W firmach do 9 osób mediana równa się płacy minimalnej – tyle oficjalnie dostaje tam 46,3% zatrudnionych. W firmach od 1000 osób to tylko 1,6%.

## Czym różni się mediana od średniej krajowej?

Wyobraź sobie pięć pensji: 5000, 6000, 7000, 8000 i 24 000 zł. Średnia to 10 000 zł, choć cztery z pięciu osób zarabiają mniej. Mediana to 7000 zł – pensja osoby w środku. Dlatego do negocjacji wynagrodzenia lepsza jest mediana, a do przepisów (ZUS, emerytury) używa się [przeciętnego wynagrodzenia](/wskazniki/przecietne-wynagrodzenie/).

Dane obejmują pensje z umów o pracę i stosunku służbowego, także z premiami. Nie uwzględniają samozatrudnionych ani osób pracujących wyłącznie na zleceniu. Ile z twojej pensji zostaje na rękę, policzysz w [kalkulatorze wynagrodzeń](/praca/kalkulator-wynagrodzen/).
