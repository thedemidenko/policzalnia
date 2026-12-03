import { getCollection } from 'astro:content';
import { csvTekst } from '../../lib/wskazniki';
export async function getStaticPaths() {
  return (await getCollection('wskazniki', (w) => !w.data.draft)).map((w) => ({ params: { slug: w.data.slug } }));
}
export const GET = ({ params }: { params: { slug: string } }) => new Response(csvTekst(params.slug), { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
