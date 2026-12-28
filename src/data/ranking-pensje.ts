// Ranking „Gdzie pensje rosną najszybciej” – dane wspólne dla strony, listy wskaźników, wyszukiwarki i sitemapy.
const GUS = 'https://stat.gov.pl/obszary-tematyczne/rynek-pracy/pracujacy-zatrudnieni-wynagrodzenia-koszty-pracy/';
export const RANKING_PENSJE = {
  url: '/wskazniki/gdzie-rosna-pensje/',
  csv: '/wskazniki/gdzie-rosna-pensje.csv',
  png: '/media/mapa-wzrost-pensji-2026.png',
  og: '/media/og-wzrost-pensji.png',
  nazwa: 'Wzrost pensji w powiatach',
  meta_title: 'Gdzie pensje rosną najszybciej? Ranking powiatów | Policzalnia',
  updated: '2026-12-28',
  zrodla: [
    { nazwa: 'GUS – rozkład wynagrodzeń w gospodarce narodowej w czerwcu 2026 r. (tablice: mediana w powiatach według miejsca zamieszkania)', url: `${GUS}rozklad-wynagrodzen-w-gospodarce-narodowej-w-czerwcu-2026-r-,32,30.html` },
    { nazwa: 'GUS – te same tablice za styczeń–maj 2026 r. oraz styczeń–czerwiec 2025 i 2024 r.', url: GUS },
    { nazwa: 'GUS – miesięczne wskaźniki cen towarów i usług konsumpcyjnych', url: 'https://stat.gov.pl/obszary-tematyczne/ceny-handel/wskazniki-cen/wskazniki-cen-towarow-i-uslug-konsumpcyjnych-pot-inflacja-/miesieczne-wskazniki-cen-towarow-i-uslug-konsumpcyjnych-od-1982-roku/' },
    { nazwa: 'Granice powiatów: Państwowy Rejestr Granic (GUGiK), wersja uproszczona polska-geojson', url: 'https://github.com/ppatrzyk/polska-geojson' },
  ],
};
