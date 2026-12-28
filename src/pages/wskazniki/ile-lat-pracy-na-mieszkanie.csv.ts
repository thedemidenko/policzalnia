import { csvRanking } from '../../lib/mieszkanie-lata';
export const GET = () => new Response(csvRanking(), { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
