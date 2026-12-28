import { readFileSync } from 'node:fs';
import { PISMA, pustyDruk, type Druk, type Pismo } from '../../../lib/pisma';
import { pdf, wczytajKroj } from '../../../lib/pdf';
import { SITE } from '../../../lib/schema';
const kroj = (n: string) => wczytajKroj(new Uint8Array(readFileSync(`${process.cwd()}/src/assets/czcionki/pismo-${n}.ttf`)));
const kroje: [ReturnType<typeof kroj>, ReturnType<typeof kroj>] = [kroj('regular'), kroj('bold')];
export const getStaticPaths = () => Object.values(PISMA).flatMap((p) => (p.druki ?? []).map((d) => ({ params: { plik: d.plik }, props: { p, d } })));
export const GET = async ({ props: { p, d } }: { props: { p: Pismo; d: Druk } }) =>
  new Response(await pdf(d.nazwa, pustyDruk(p, d), kroje, { reczny: true, autor: 'Policzalnia', stopka: { opis: d.stopka, tekst: `policzalnia.pl/wzory/${p.slug}/`, url: `${SITE}/wzory/${p.slug}/` } }), { headers: { 'Content-Type': 'application/pdf' } });
