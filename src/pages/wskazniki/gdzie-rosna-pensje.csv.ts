import { csvWzrost } from '../../lib/wzrost-pensji';
export const GET = () => new Response(csvWzrost(), { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
