import { PISMA, domyslne } from '../../lib/pisma';
import { docx } from '../../lib/docx';
export const getStaticPaths = () => Object.keys(PISMA).map((slug) => ({ params: { slug } }));
export const GET = ({ params }: { params: { slug: string } }) => { const p = PISMA[params.slug]; return new Response(docx(p.nazwa, p.tresc(domyslne(p))), { headers: { 'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' } }); };
