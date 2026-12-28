import { defineCollection, reference, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { KALKULATORY } from './lib/rejestr';

export const SEKCJE = ['praca', 'firma', 'kredyty', 'oszczedzanie'] as const;

/** Data, w której ekspertka naprawdę sprawdziła tekst. Puste = strona nie ma podpisu „Sprawdziła merytorycznie” (null i '' z panelu CMS też znaczą „puste”). */
const sprawdzono = z.preprocess((v) => v || undefined, z.coerce.date().optional());
const zrodla = z.array(z.object({ nazwa: z.string(), url: z.string().url() })).default([]);
const faq = z.array(z.object({ pytanie: z.string(), odpowiedz: z.string() })).default([]);

const kalkulatory = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/kalkulatory' }),
  schema: z.object({
    slug: z.string(),
    sekcja: z.enum(SEKCJE),
    title: z.string(),
    meta_title: z.string(),
    meta_description: z.string(),
    kalkulator: z.enum(KALKULATORY),
    nazwa_krotka: z.string().optional(),
    lead: z.string(),
    faq,
    powiazane: z.array(z.string()).default([]),
    poradniki: z.array(z.string()).default([]),
    zrodla,
    autor: reference('autorzy'),
    updated: z.coerce.date(),
    sprawdzono,
    draft: z.boolean().default(true),
  }),
});

const dzialy = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/dzialy' }),
  schema: z.object({
    slug: z.enum(SEKCJE),
    title: z.string(),
    meta_title: z.string(),
    meta_description: z.string(),
    lead: z.string(),
    kolejnosc: z.number().default(0),
  }),
});

const poradniki = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/poradniki' }),
  schema: ({ image }) => z.object({
    slug: z.string(),
    title: z.string(),
    meta_title: z.string(),
    meta_description: z.string(),
    lead: z.string(),
    /** dział, do którego należy poradnik (kolor, filtr na liście) */
    sekcja: z.enum(SEKCJE),
    /** 3–5 najważniejszych faktów w ramce „W skrócie” */
    w_skrocie: z.array(z.string()).default([]),
    kalkulatory: z.array(z.string()).default([]),
    /** adresy innych poradników do „Czytaj też” (domyślnie z tego samego działu) */
    czytaj_tez: z.array(z.string()).default([]),
    /** okładka 16:9 (src/assets/poradniki/<slug>/), alt = tytuł */
    okladka: image().optional(),
    /** źródło zdjęć, np. „Freepik” – pokazywane pod okładką */
    zdjecia: z.string().optional(),
    faq,
    zrodla,
    autor: reference('autorzy'),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    sprawdzono,
    draft: z.boolean().default(true),
  }),
});

const wzory = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/wzory' }),
  schema: z.object({
    /** slug = klucz w src/lib/pisma.ts (PISMA) */
    slug: z.string(),
    title: z.string(),
    nazwa_krotka: z.string(),
    meta_title: z.string(),
    meta_description: z.string(),
    sekcja: z.enum(SEKCJE),
    kolejnosc: z.number().default(0),
    opis: z.string(),
    odpowiedz: z.string(),
    kalkulatory: z.array(z.string()).default([]),
    poradniki: z.array(z.string()).default([]),
    /** kroki pod formularzem: jak doręczyć, do kiedy, następne pismo */
    co_dalej: z.array(z.object({ krok: z.string(), opis: z.string() })).default([]),
    faq,
    zrodla,
    autor: reference('autorzy'),
    updated: z.coerce.date(),
    sprawdzono,
    draft: z.boolean().default(true),
  }),
});

const terminarz = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/terminarz' }),
  schema: z.object({
    /** slug = klucz wyboru w src/lib/terminy.ts (WYBORY) */
    slug: z.string(),
    title: z.string(),
    nazwa_krotka: z.string(),
    meta_title: z.string(),
    meta_description: z.string(),
    sekcja: z.enum(SEKCJE),
    kolejnosc: z.number().default(0),
    opis: z.string(),
    odpowiedz: z.string(),
    naglowek_listy: z.string(),
    kalkulatory: z.array(z.string()).default([]),
    poradniki: z.array(z.string()).default([]),
    faq,
    zrodla,
    autor: reference('autorzy'),
    updated: z.coerce.date(),
    sprawdzono,
    draft: z.boolean().default(true),
  }),
});

const wskazniki = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/wskazniki' }),
  schema: z.object({
    /** w treści, kafelkach, FAQ i opisach działają tokeny {{klucz}} i bloki {{blok:nazwa}} z src/lib/wskazniki.ts */
    slug: z.string(),
    title: z.string(),
    nazwa_krotka: z.string(),
    meta_title: z.string(),
    meta_description: z.string(),
    sekcja: z.enum(SEKCJE),
    kolejnosc: z.number().default(0),
    /** wartość i opis na stronie zbiorczej */
    wartosc: z.string(),
    opis: z.string(),
    odpowiedz: z.string(),
    kafle: z.array(z.string()).default([]),
    kalkulatory: z.array(z.string()).default([]),
    poradniki: z.array(z.string()).default([]),
    faq,
    zrodla,
    autor: reference('autorzy'),
    updated: z.coerce.date(),
    sprawdzono,
    draft: z.boolean().default(true),
  }),
});

const strony = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/strony' }),
  schema: z.object({
    slug: z.string(),
    title: z.string(),
    meta_title: z.string(),
    meta_description: z.string(),
    stopka: z.boolean().default(true),
  }),
});

const autorzy = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/autorzy' }),
  schema: ({ image }) => z.object({
    slug: z.string(),
    imie: z.string(),
    rola: z.string(),
    url: z.string().optional(),
    // pola dla osób (strona /autorzy/<slug>/, podpis „Sprawdziła merytorycznie”, JSON-LD Person)
    zdjecie: image().optional(),
    krotko: z.string().optional(),
    opis: z.string().optional(),
    linkedin: z.string().url().optional(),
    meta_title: z.string().optional(),
    meta_description: z.string().optional(),
    tematy: z.array(z.string()).default([]),
  }),
});

export const collections = { kalkulatory, dzialy, poradniki, wskazniki, terminarz, wzory, strony, autorzy };
