// Tytuły widżetów (pierwszy <h3> każdego wpisu w widzety.ts) odczytane przy budowaniu strony –
// dzięki temu skrót na górze poradnika nazywa narzędzie tak samo jak ono samo. Używać tylko po stronie serwera (frontmatter).
import zrodlo from './widzety.ts?raw';

export function odczytajTytuly(kod: string): Record<string, string> {
  const wpisy = [...kod.matchAll(/^ {2}'?([\w-]+)'?: (?:async )?\(/gm)];
  const wynik: Record<string, string> = {};
  wpisy.forEach((m, i) => {
    const h3 = kod.slice(m.index, wpisy[i + 1]?.index).match(/<h3[^>]*>([\s\S]*?)<\/h3>/)?.[1];
    if (!h3) return;
    const tytul = h3
      .replace(/ w \$\{rok\} roku/g, '')               // rok liczy przeglądarka – w skrócie go pomijamy
      .replace(/\$\{[^}]*\?\? '([^']*)'\}/g, '$1')     // ${el.dataset.x ?? 'domyślny'} → domyślny
      .trim();
    if (!tytul.includes('${')) wynik[m[1]] = tytul;
  });
  return wynik;
}

export const TYTULY_WIDZETOW = odczytajTytuly(zrodlo);

/** Pierwszy widżet w treści poradnika (blok ```widzet) albo undefined. */
export function pierwszyWidzet(tresc = ''): { nazwa: string; tytul: string } | undefined {
  const nazwa = tresc.match(/^```widzet\s*\nnazwa: *([\w-]+)/m)?.[1];
  const tytul = nazwa && TYTULY_WIDZETOW[nazwa];
  return tytul ? { nazwa: nazwa!, tytul } : undefined;
}
