// Indeks wyszukiwarki na liście poradników. Osobny od /szukaj.json, bo zawiera też pytania z nagłówków i FAQ.
import { getCollection } from 'astro:content';
import { DZIALY, czasCzytania } from '../../lib/poradniki';
import { tematPoradnika } from '../../data/tematy';
import type { WpisPoradnika } from '../../lib/szukaj-poradnik';

const czysc = (s = '') => s.replace(/<[^>]+>/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*_`]/g, '').replace(/\s+/g, ' ').trim();
const krotko = (s = '', n = 130) => { const c = czysc(s); return c.length > n ? c.slice(0, c.lastIndexOf(' ', n)) + '…' : c; };

export async function GET() {
  const lista: WpisPoradnika[] = (await getCollection('poradniki', (p) => !p.data.draft)).map((p) => ({
    t: p.data.title, d: krotko(p.data.lead), h: `/poradniki/${p.data.slug}/`, s: p.data.sekcja,
    g: tematPoradnika(p.data.slug)?.nazwa ?? DZIALY[p.data.sekcja], m: czasCzytania(p.body),
    n: [...new Set([...[...(p.body ?? '').matchAll(/^#{2,3} (.+)$/gm)].map((m) => czysc(m[1])), ...p.data.faq.map((f) => czysc(f.pytanie))])],
  }));
  return new Response(JSON.stringify(lista), { headers: { 'content-type': 'application/json; charset=utf-8' } });
}
