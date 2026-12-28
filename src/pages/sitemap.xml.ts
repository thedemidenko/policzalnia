import { HUBY } from '../data/wzory-huby';
import { getCollection } from 'astro:content';
import { KWOTY_STRON, adresKwoty } from '../lib/wynagrodzenie';
import { KWOTY_NETTO, adresNetto } from '../lib/netto-brutto';
import { RANKING_PENSJE } from '../data/ranking-pensje';
import { RANKING_MIESZKANIE } from '../data/ranking-mieszkanie';
import { TEMATY, urlTematu } from '../data/tematy';

const SITE = 'https://policzalnia.pl';
const iso = (d?: Date) => (d ? `<lastmod>${d.toISOString().slice(0, 10)}</lastmod>` : '');

export async function GET() {
  const kalk = await getCollection('kalkulatory', (e) => !e.data.draft);
  const por = await getCollection('poradniki', (p) => !p.data.draft);
  const wsk = await getCollection('wskazniki', (w) => !w.data.draft);
  const ter = await getCollection('terminarz', (t) => !t.data.draft);
  const wz = await getCollection('wzory', (t) => !t.data.draft);
  const dzialy = await getCollection('dzialy');
  const strony = await getCollection('strony');
  const autorzy = (await getCollection('autorzy')).filter((a) => a.data.url?.startsWith('/autorzy/'));
  // lastmod listingów = najnowsza zmiana wśród stron, które na nich są
  const max = (ds: (Date | undefined)[]) => ds.filter((d): d is Date => !!d).sort((a, b) => +b - +a)[0];
  const datyPor = por.map((p) => p.data.updated ?? p.data.date);
  const urls = [
    ['/', max([...kalk.map((e) => e.data.updated), ...datyPor])],
    ...dzialy.map((d) => [`/${d.data.slug}/`, max(kalk.filter((e) => e.data.sekcja === d.data.slug).map((e) => e.data.updated))]),
    ...kalk.map((e) => [`/${e.data.sekcja}/${e.data.slug}/`, e.data.updated]),
    ...KWOTY_STRON.map((k) => [adresKwoty(k), kalk.find((e) => e.data.slug === 'kalkulator-wynagrodzen')?.data.updated]),
    ...KWOTY_NETTO.map((k) => [adresNetto(k), kalk.find((e) => e.data.slug === 'kalkulator-wynagrodzen')?.data.updated]),
    ['/poradniki/', max(datyPor)],
    ...TEMATY.map((t) => [urlTematu(t), max(por.filter((p) => t.poradniki.includes(p.data.slug)).map((p) => p.data.updated ?? p.data.date))]),
    ...por.map((p) => [`/poradniki/${p.data.slug}/`, p.data.updated ?? p.data.date]),
    ['/wskazniki/', max(wsk.map((w) => w.data.updated))],
    ...wsk.map((w) => [`/wskazniki/${w.data.slug}/`, w.data.updated]),
    [RANKING_PENSJE.url, new Date(RANKING_PENSJE.updated)],
    [RANKING_MIESZKANIE.url, new Date(RANKING_MIESZKANIE.updated)],
    ['/terminarz/', max(ter.map((t) => t.data.updated))],
    ...ter.map((t) => [`/terminarz/${t.data.slug}/`, t.data.updated]),
    ['/wzory/', max(wz.map((t) => t.data.updated))],
    ...Object.values(HUBY).map((h) => [h.url, max(wz.filter((t) => h.pisma.includes(t.data.slug)).map((t) => t.data.updated))]),
    ...wz.map((t) => [`/wzory/${t.data.slug}/`, t.data.updated]),
    ['/dla-mediow/', undefined],
    ...strony.map((s) => [`/${s.data.slug}/`, undefined]),
    ...autorzy.map((a) => [a.data.url!, undefined]),
  ] as [string, Date | undefined][];
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, d]) => `<url><loc>${SITE}${u}</loc>${iso(d)}</url>`).join('\n')}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
}
