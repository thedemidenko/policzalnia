import { PISMA, pustyDruk } from '../../lib/pisma';
import { docx } from '../../lib/docx';
import { SITE } from '../../lib/schema';
export const getStaticPaths = () => Object.keys(PISMA).map((slug) => ({ params: { slug } }));
export const GET = ({ params }: { params: { slug: string } }) => {
  const p = PISMA[params.slug], stopka = { opis: p.druki?.[0].stopka ?? 'Wypełnij online:', tekst: `policzalnia.pl/wzory/${p.slug}/`, url: `${SITE}/wzory/${p.slug}/` };
  return new Response(docx(p.nazwa, pustyDruk(p), stopka), { headers: { 'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' } });
};
