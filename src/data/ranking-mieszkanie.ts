// Ranking „Ile lat pracy na mieszkanie” – dane wspólne dla strony, listy wskaźników, wyszukiwarki i sitemapy.
export const RANKING_MIESZKANIE = {
  url: '/wskazniki/ile-lat-pracy-na-mieszkanie/',
  csv: '/wskazniki/ile-lat-pracy-na-mieszkanie.csv',
  png: '/media/mapa-lat-pracy-na-mieszkanie-2025.png',
  og: '/media/og-lat-pracy-na-mieszkanie.png',
  nazwa: 'Lata pracy na mieszkanie',
  meta_title: 'Ile lat pracy na mieszkanie? Ranking powiatów | Policzalnia',
  updated: '2026-12-28',
  zrodla: [
    { nazwa: 'GUS, Bank Danych Lokalnych – mediana cen za 1 m² lokali mieszkalnych i liczba sprzedanych lokali w powiatach w 2025 r.', url: 'https://bdl.stat.gov.pl/bdl/dane/podgrup/temat' },
    { nazwa: 'Zestawienie cen w powiatach 2017–2025 z danymi GUS – obrotomierz.pl, licencja CC BY 4.0', url: 'https://obrotomierz.pl/dane/ceny-transakcyjne-mieszkan/' },
    { nazwa: 'GUS – rozkład wynagrodzeń w gospodarce narodowej, mediana w powiatach według miejsca zamieszkania, styczeń–grudzień 2025 r.', url: 'https://stat.gov.pl/obszary-tematyczne/rynek-pracy/pracujacy-zatrudnieni-wynagrodzenia-koszty-pracy/' },
    { nazwa: 'Granice powiatów: Państwowy Rejestr Granic (GUGiK), wersja uproszczona polska-geojson', url: 'https://github.com/ppatrzyk/polska-geojson' },
  ],
};
