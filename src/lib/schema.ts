export const SITE = 'https://policzalnia.pl';
export const abs = (p: string) => new URL(p, SITE).href;

export const breadcrumbs = (sciezka: { nazwa: string; url: string }[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: sciezka.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.nazwa, item: abs(s.url) })),
});

export const faqPage = (faq: { pytanie: string; odpowiedz: string }[]) => faq.length ? ({
  '@type': 'FAQPage',
  mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.pytanie, acceptedAnswer: { '@type': 'Answer', text: f.odpowiedz } })),
}) : null;

export const graf = (...nodes: (object | null)[]) => ({ '@context': 'https://schema.org', '@graph': nodes.filter(Boolean) });

/** Osoba (autor / recenzent) jako węzeł JSON-LD Person. `obraz` – bezwzględny lub względny URL zdjęcia. */
export const osoba = (a: { imie: string; rola: string; url?: string; linkedin?: string; tematy?: string[] }, obraz?: string) => ({
  '@type': 'Person',
  '@id': abs(`${a.url ?? '/o-nas/'}#osoba`),
  name: a.imie,
  jobTitle: a.rola,
  ...(a.url ? { url: abs(a.url) } : {}),
  ...(obraz ? { image: abs(obraz) } : {}),
  ...(a.linkedin ? { sameAs: [a.linkedin] } : {}),
  ...(a.tematy?.length ? { knowsAbout: a.tematy } : {}),
  worksFor: { '@type': 'Organization', '@id': abs('/#organizacja'), name: 'Policzalnia', url: abs('/') },
});

/** WebPage z datą aktualizacji; reviewedBy i lastReviewed tylko przy tekstach z polem `sprawdzono`. */
export const strona = (url: string, aktualizacja: Date, kontrola?: { recenzent: object; data: Date }) => ({
  '@type': 'WebPage',
  '@id': abs(url),
  url: abs(url),
  dateModified: aktualizacja.toISOString().slice(0, 10),
  publisher: { '@id': abs('/#organizacja') },
  ...(kontrola ? { reviewedBy: kontrola.recenzent, lastReviewed: kontrola.data.toISOString().slice(0, 10) } : {}),
});
