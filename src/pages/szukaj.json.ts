// Indeks wyszukiwarki (⌘K w nagłówku i pole na głównej). Mały JSON ładowany dopiero przy pierwszym użyciu.
import { HUBY } from '../data/wzory-huby';
import { getCollection } from 'astro:content';
import { RANKING_PENSJE } from '../data/ranking-pensje';
import { RANKING_MIESZKANIE } from '../data/ranking-mieszkanie';
import { TEMATY, urlTematu } from '../data/tematy';
import { POPULARNE } from '../data/glowna';

/** Dodatkowe słowa, którymi ludzie szukają kalkulatorów. */
const ALIASY: Record<string, string> = {
  'kalkulator-wynagrodzen': 'na reke pensja pensji wyplata placa netto brutto',
  'zwolnienie-lekarskie': 'l4 chorobowe zwolnienie choroba',
  'kalkulator-b2b': 'jdg faktura etat umowa o prace samozatrudnienie',
  'kalkulator-urlopu': 'urlop wypoczynkowy dni urlopu',
  'kredyt-hipoteczny': 'rata raty kredytu mieszkanie hipoteka',
  'kalkulator-vat': 'netto brutto podatek vat 23',
  'skladki-zus': 'zus jdg spoleczne',
  'kalkulator-zwrotu-podatku': 'zwrot podatku pit nadplata rozliczenie roczne',
  'emerytura': 'emerytura zus wysokosc emerytury ile emerytury',
  'podatek-belki': 'zyski kapitalowe 19 lokata',
  'umowa-zlecenie': 'zlecenie zleceniobiorca',
  'potracenia-z-wynagrodzenia': 'komornik zajecie pensji',
  'opieka-nad-dzieckiem-2-dni': 'wolne na dziecko opieka na dziecko',
  'wniosek-o-opieke-nad-dzieckiem': 'wolne na dziecko opieka na dziecko',
  'aktywny-rodzic': 'babciowe',
  'zwolnienie-z-pracy': 'zwolnili mnie utrata pracy',
  'jak-rozliczyc-pit': 'rozliczenie pit zeznanie roczne',
};
const KAT = { kalkulator: 'Kalkulator', poradnik: 'Poradnik', wzor: 'Wzór pisma', wskaznik: 'Wskaźnik', terminarz: 'Terminarz', temat: 'Poradniki' } as const;

export async function GET() {
  const kalk = await getCollection('kalkulatory', (e) => !e.data.draft);
  const por = await getCollection('poradniki', (p) => !p.data.draft);
  const wsk = await getCollection('wskazniki', (w) => !w.data.draft);
  const ter = await getCollection('terminarz', (t) => !t.data.draft);
  const wz = await getCollection('wzory', (t) => !t.data.draft);
  const czysc = (s = '') => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  const krotko = (s = '', n = 110) => { const c = czysc(s); return c.length > n ? c.slice(0, c.lastIndexOf(' ', n)) + '…' : c; };
  const lista = [
    ...kalk.map((e) => ({ t: e.data.nazwa_krotka ?? e.data.title, d: krotko(e.data.lead), h: `/${e.data.sekcja}/${e.data.slug}/`, k: KAT.kalkulator, s: e.data.sekcja, a: `${e.data.title} ${ALIASY[e.data.slug] ?? ''}`, p: POPULARNE.includes(`${e.data.sekcja}/${e.data.slug}`) || e.data.slug === 'emerytura' ? 1 : undefined })),
    ...por.map((p) => ({ t: p.data.title, d: krotko(p.data.lead), h: `/poradniki/${p.data.slug}/`, k: KAT.poradnik, s: p.data.sekcja, a: ALIASY[p.data.slug] ?? '' })),
    ...TEMATY.map((x) => ({ t: `${x.nazwa} – poradniki`, d: x.opis, h: urlTematu(x), k: KAT.temat, s: x.sekcja, a: 'temat poradniki' })),
    ...Object.values(HUBY).map((h) => ({ t: h.tytul, d: h.opis, h: h.url, k: KAT.wzor, s: h.sekcja, a: 'wzory pism wnioski do pracy' })),
    ...wz.map((w) => ({ t: w.data.nazwa_krotka, d: krotko(w.data.opis ?? w.data.title), h: `/wzory/${w.data.slug}/`, k: KAT.wzor, s: w.data.sekcja, a: `wzor pisma ${w.data.title} ${ALIASY[w.data.slug] ?? ''}` })),
    ...wsk.map((w) => ({ t: w.data.nazwa_krotka, d: krotko(w.data.title), h: `/wskazniki/${w.data.slug}/`, k: KAT.wskaznik, s: w.data.sekcja, a: w.data.title })),
    { t: RANKING_PENSJE.nazwa, d: 'Ranking i mapa 380 powiatów: o ile wzrosły zarobki przez rok', h: RANKING_PENSJE.url, k: KAT.wskaznik, s: 'praca', a: 'gdzie rosna pensje podwyzki zarobki powiaty mapa' },
    { t: RANKING_MIESZKANIE.nazwa, d: 'Ranking i mapa 380 powiatów: ceny mieszkań a zarobki', h: RANKING_MIESZKANIE.url, k: KAT.wskaznik, s: 'kredyty', a: 'ile lat pracy na mieszkanie ceny mieszkan powiaty miasta mapa za metr' },
    ...ter.map((t) => ({ t: t.data.nazwa_krotka, d: krotko(t.data.title), h: `/terminarz/${t.data.slug}/`, k: KAT.terminarz, s: t.data.sekcja, a: t.data.slug === 'wyplaty-swiadczen' ? 'kiedy przelew zus emerytura renta 800 plus babciowe harmonogram' : 'termin kiedy zaplacic' })),
  ];
  return new Response(JSON.stringify(lista), { headers: { 'content-type': 'application/json; charset=utf-8' } });
}
