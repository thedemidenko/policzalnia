// Ekspertka sprawdzająca treści (site.json → recenzent). Podpis i JSON-LD reviewedBy (Autor.astro, Base.astro) tylko przy tekstach z polem `sprawdzono`.
import { getEntry } from 'astro:content';
import { getImage } from 'astro:assets';
import site from '../site.json';
import { osoba } from './schema';

export async function recenzent() {
  const id = (site as { recenzent?: string }).recenzent;
  if (!id) return null;
  const r = await getEntry('autorzy', id);
  if (!r) return null;
  const foto = r.data.zdjecie ? await getImage({ src: r.data.zdjecie, width: 96, height: 96, format: 'webp' }) : null;
  const fotoDuze = r.data.zdjecie ? await getImage({ src: r.data.zdjecie, width: 400, height: 400, format: 'jpg' }) : null;
  return { wpis: r, foto: foto?.src, schema: osoba(r.data, fotoDuze?.src) };
}
