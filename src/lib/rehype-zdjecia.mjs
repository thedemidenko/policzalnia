// Zdjęcia w treści Markdown: kolumna tekstu ma najwyżej 740 px, więc podpowiadamy przeglądarce `sizes`.
// Bez tego Astro wstawia „(min-width: 1600px) 1600px, 100vw” i na desktopie pobierana jest wersja 1600 px.
// Astro przepisuje atrybuty <img> do przetwarzania obrazków dopiero po wtyczkach użytkownika, więc `sizes` przechodzi dalej.
export const SIZES_TRESC = '(min-width: 800px) 740px, calc(100vw - 32px)';

export default function rehypeZdjecia() {
  const odwiedz = (n) => {
    for (const c of n.children ?? []) {
      if (c.type !== 'element') continue;
      if (c.tagName === 'img' && !c.properties?.sizes) c.properties = { ...c.properties, sizes: SIZES_TRESC };
      else odwiedz(c);
    }
  };
  return (tree) => odwiedz(tree);
}
