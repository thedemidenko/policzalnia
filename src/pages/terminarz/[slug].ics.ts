import { WYBORY, wybor } from '../../lib/terminy';
import { ics } from '../../lib/terminy-ics';
export const getStaticPaths = () => Object.keys(WYBORY).map((slug) => ({ params: { slug } }));
export const GET = ({ params }: { params: { slug: string } }) => new Response(ics(`${WYBORY[params.slug].nazwa} – Policzalnia`, wybor(params.slug)), { headers: { 'Content-Type': 'text/calendar; charset=utf-8' } });
