// Plik PDF z pismem, bez zewnętrznych bibliotek. Działa w buildzie (puste druki) i w przeglądarce (wypełnione pismo).
// Czcionki są osadzone, więc polskie litery widać wszędzie, a tekst da się zaznaczyć i skopiować.
import type { Akapit, Styl } from './docx';

export interface Kroj { dane: Uint8Array; glify: Map<number, number>; szer: number[]; upm: number; asc: number; desc: number; bbox: number[] }
export interface Stopka { opis: string; tekst: string; url: string }

/** Czyta z TTF to, czego potrzebuje PDF: mapę znaków, szerokości i wymiary. */
export function wczytajKroj(dane: Uint8Array): Kroj {
  const w = new DataView(dane.buffer, dane.byteOffset, dane.byteLength), tab: Record<string, number> = {};
  for (let i = 0, n = w.getUint16(4); i < n; i++) { const p = 12 + i * 16; tab[String.fromCharCode(...dane.subarray(p, p + 4))] = w.getUint32(p + 8); }
  const glify = new Map<number, number>(), c = tab.cmap;
  for (let i = 0, n = w.getUint16(c + 2); i < n; i++) {
    const s = c + w.getUint32(c + 4 + i * 8 + 4);
    if (w.getUint16(s) !== 4) continue;
    const seg = w.getUint16(s + 6);
    for (let k = 0; k < seg; k += 2) {
      const koniec = w.getUint16(s + 14 + k), start = w.getUint16(s + 16 + seg + k), delta = w.getInt16(s + 16 + 2 * seg + k), pr = s + 16 + 3 * seg + k, ro = w.getUint16(pr);
      for (let z = start; z <= koniec && z < 0xffff; z++) {
        const g = ro ? w.getUint16(pr + ro + 2 * (z - start)) : z;
        if (g || !ro) glify.set(z, (g + delta) & 0xffff);
      }
    }
    break;
  }
  const upm = w.getUint16(tab.head + 18), ile = w.getUint16(tab.maxp + 4), hm = w.getUint16(tab.hhea + 34);
  const szer = Array.from({ length: ile }, (_, i) => w.getUint16(tab.hmtx + 4 * Math.min(i, hm - 1)));
  return { dane, glify, szer, upm, asc: w.getInt16(tab.hhea + 4), desc: w.getInt16(tab.hhea + 6), bbox: [0, 2, 4, 6].map((o) => w.getInt16(tab.head + 36 + o)) };
}
/** Znak spoza czcionki: najpierw bez ogonka lub akcentu, na końcu znak zapytania. */
const glif = (k: Kroj, z: string): number => k.glify.get(z.codePointAt(0)!) ?? k.glify.get(z.normalize('NFD').codePointAt(0)!) ?? k.glify.get(63)!;

const A4 = [595.28, 841.89], LEWY = 65, GORA = 62, DOL = 62, SZER = A4[0] - 2 * LEWY;
interface Uklad { przed: number; po: number; roz: number; int: number; lewy?: number; wciecie?: number; wyr: 'l' | 'p' | 's' | 'j'; b?: boolean; razem?: boolean }
const U: Record<Styl, Uklad> = {
  tekst: { przed: 0, po: 7, roz: 11.5, int: 1.36, wyr: 'j' },
  prawo: { przed: 0, po: 12, roz: 11.5, int: 1.3, wyr: 'p' },
  srodek: { przed: 0, po: 8, roz: 11.5, int: 1.3, wyr: 's' },
  tytul: { przed: 16, po: 12, roz: 14, int: 1.25, wyr: 's', b: true, razem: true },
  sekcja: { przed: 10, po: 4, roz: 11.5, int: 1.3, wyr: 'l', b: true, razem: true },
  punkt: { przed: 0, po: 4, roz: 11.5, int: 1.32, lewy: 21, wciecie: 14, wyr: 'l' },
  podpis: { przed: 28, po: 3, roz: 11.5, int: 1.3, lewy: 235, wyr: 's' },
  maly: { przed: 0, po: 3, roz: 8.5, int: 1.25, wyr: 'l' },
  opisP: { przed: -11, po: 10, roz: 8, int: 1.25, wyr: 'p' },
  opisL: { przed: -6, po: 6, roz: 8, int: 1.25, wyr: 'l' },
  opisA: { przed: -7, po: 8, roz: 8, int: 1.25, lewy: 235, wyr: 'l' },
  adresat: { przed: 8, po: 8, roz: 11.5, int: 1.36, lewy: 235, wyr: 'l' },
};
const f2 = (n: number) => String(Math.round(n * 100) / 100);
const hex4 = (n: number) => n.toString(16).padStart(4, '0');
const lat = (s: string) => Uint8Array.from(s, (z) => z.charCodeAt(0) & 255);
const utf16 = (s: string) => `<feff${Array.from({ length: s.length }, (_, i) => hex4(s.charCodeAt(i))).join('')}>`;
const kompresuj = async (d: Uint8Array) => new Uint8Array(await new Response(new Blob([d as BlobPart]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());

export async function pdf(tytul: string, lista: Akapit[], czcionki: [Kroj, Kroj], opcje: { stopka?: Stopka; autor?: string; /** druk do wypełnienia długopisem: większe odstępy, bez justowania */ reczny?: boolean } = {}): Promise<Uint8Array<ArrayBuffer>> {
  const uzyte: [Map<number, number>, Map<number, number>] = [new Map(), new Map()];
  const szerokosc = (t: string, nr: 0 | 1, r: number) => { const k = czcionki[nr]; let s = 0; for (const z of t) s += k.szer[glif(k, z)]; return (s * r) / k.upm; };
  const kod = (t: string, nr: 0 | 1) => { let h = ''; for (const z of t) { const g = glif(czcionki[nr], z); uzyte[nr].set(g, z.codePointAt(0)!); h += hex4(g); } return h; };
  const zawin = (t: string, nr: 0 | 1, r: number, maks: number): string[] => {
    const w: string[] = [];
    let l = '';
    for (let s of t.split(' ')) {
      const proba = l ? `${l} ${s}` : s;
      if (szerokosc(proba, nr, r) <= maks) { l = proba; continue; }
      if (l) w.push(l);
      while (szerokosc(s, nr, r) > maks) { let n = s.length - 1; while (n > 1 && szerokosc(s.slice(0, n), nr, r) > maks) n--; w.push(s.slice(0, n)); s = s.slice(n); }
      l = s;
    }
    w.push(l);
    return w;
  };
  const dolStrony = opcje.stopka ? DOL + 14 : DOL;
  const strony: string[][] = [[]];
  let y = A4[1] - GORA;
  const bloki = lista.map((a) => {
    const s = a.s ?? 'tekst', b0 = U[s], u: Uklad = opcje.reczny ? { ...b0, wyr: b0.wyr === 'j' ? 'l' : b0.wyr, int: a.t.includes('……') ? b0.int * 1.3 : b0.int } : b0, nr: 0 | 1 = a.b || u.b ? 1 : 0, lewy = u.lewy ?? 0, maks = SZER - lewy;
    const wiersze = a.t.replace(/(art\.|ust\.|pkt|nr|poz\.|§) (?=\d)/g, '$1\u00a0').split('\n') // „art. 180” i „§ 1” zostają w jednym wierszu
      .flatMap((l) => { const z = zawin(l, nr, u.roz, maks); return z.map((t, i) => ({ t, ost: i === z.length - 1 })); });
    return { u, nr, lewy, maks, wiersze, wys: u.przed + wiersze.length * u.roz * u.int, s };
  });
  bloki.forEach((b, i) => {
    const { u, nr, lewy, maks, wiersze } = b, lh = u.roz * u.int;
    // nagłówek nie zostaje sam na dole strony, a podpis nie dzieli się na dwie kartki
    const potrzeba = u.razem && bloki[i + 1] ? b.wys + u.po + Math.min(bloki[i + 1].wys, 40) : b.s === 'podpis' || wiersze.length < 4 ? b.wys : u.przed + 2 * lh;
    if (y - potrzeba < dolStrony && strony.at(-1)!.length) { strony.push([]); y = A4[1] - GORA; }
    if (strony.at(-1)!.length) y -= u.przed;
    wiersze.forEach(({ t, ost }, j) => {
      if (y - lh < dolStrony) { strony.push([]); y = A4[1] - GORA; }
      y -= lh;
      if (!t) return;
      const sz = szerokosc(t, nr, u.roz), wolne = maks - sz, x = LEWY + lewy + (u.wyr === 'p' ? wolne : u.wyr === 's' ? wolne / 2 : 0) - (u.wciecie && !j ? u.wciecie : 0);
      const slowa = t.split(' '), rozc = u.wyr === 'j' && !ost && slowa.length > 3 && wolne / (slowa.length - 1) < 10 ? wolne / (slowa.length - 1) : 0;
      const tj = rozc ? `[${slowa.map((w, k) => `<${kod(k < slowa.length - 1 ? `${w} ` : w, nr)}>`).join(`${f2((-rozc * 1000) / u.roz)}`)}] TJ` : `<${kod(t, nr)}> Tj`;
      strony.at(-1)!.push(`BT /F${nr} ${u.roz} Tf ${f2(x)} ${f2(y + lh * 0.24)} Td ${tj} ET`);
    });
    y -= u.po;
  });

  const obiekty: (string | [string, Uint8Array])[] = [];
  const dodaj = (o: string | [string, Uint8Array]) => obiekty.push(o);
  const strumien = async (d: Uint8Array, slownik = '') => { const z = await kompresuj(d); return dodaj([`<< ${slownik} /Filter /FlateDecode /Length ${z.length} >>`, z]); };
  const N = strony.length, KAT = 1, DRZ = 2, INFO = 3;
  dodaj(''); dodaj(''); dodaj('');
  // stopka przed czcionkami, żeby jej znaki trafiły do mapy użytych glifów
  let odnosnik = '';
  if (opcje.stopka) {
    const { opis, tekst, url } = opcje.stopka, r = 8.5, a = szerokosc(`${opis} `, 0, r), b = szerokosc(tekst, 0, r), x = (A4[0] - a - b) / 2, yy = 40;
    strony.forEach((s) => s.push(`0.35 g BT /F0 ${r} Tf ${f2(x)} ${yy} Td <${kod(`${opis} `, 0)}> Tj ET 0.16 0.23 0.82 rg BT /F0 ${r} Tf ${f2(x + a)} ${yy} Td <${kod(tekst, 0)}> Tj ET 0.16 0.23 0.82 RG 0.5 w ${f2(x + a)} ${yy - 1.8} m ${f2(x + a + b)} ${yy - 1.8} l S 0 g`));
    odnosnik = ` /Annots [ << /Type /Annot /Subtype /Link /Rect [${f2(x + a - 2)} ${yy - 4} ${f2(x + a + b + 2)} ${yy + 9}] /Border [0 0 0] /A << /S /URI /URI (${url}) >> /Contents ${utf16(tekst)} >> ]`;
  }
  const fonty: number[] = [];
  for (const nr of [0, 1] as const) {
    const k = czcionki[nr], u = [...uzyte[nr]].sort((a, b) => a[0] - b[0]), naz = nr ? 'PoliczalniaPismo-Bold' : 'PoliczalniaPismo', sk = (n: number) => Math.round((n * 1000) / k.upm);
    const plik = await strumien(k.dane, `/Length1 ${k.dane.length}`);
    const opis = dodaj(`<< /Type /FontDescriptor /FontName /${naz} /Flags 6 /FontBBox [${k.bbox.map(sk).join(' ')}] /ItalicAngle 0 /Ascent ${sk(k.asc)} /Descent ${sk(k.desc)} /CapHeight 662 /StemV ${nr ? 140 : 80} /FontFile2 ${plik} 0 R >>`);
    const potomny = dodaj(`<< /Type /Font /Subtype /CIDFontType2 /BaseFont /${naz} /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ${opis} 0 R /CIDToGIDMap /Identity /DW 500 /W [${u.map(([g]) => `${g} [${sk(k.szer[g])}]`).join(' ')}] >>`);
    const czesci: string[] = [];
    for (let i = 0; i < u.length; i += 100) { const p = u.slice(i, i + 100); czesci.push(`${p.length} beginbfchar\n${p.map(([g, z]) => `<${hex4(g)}> <${hex4(z)}>`).join('\n')}\nendbfchar`); }
    const mapa = await strumien(lat(`/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CMapName /P def /CMapType 2 def 1 begincodespacerange <0000> <ffff> endcodespacerange\n${czesci.join('\n')}\nendcmap CMapName currentdict /CMap defineresource pop end end`));
    fonty.push(dodaj(`<< /Type /Font /Subtype /Type0 /BaseFont /${naz} /Encoding /Identity-H /DescendantFonts [${potomny} 0 R] /ToUnicode ${mapa} 0 R >>`));
  }
  const kartki: number[] = [];
  for (const s of strony) {
    const t = await strumien(lat(s.join('\n')));
    kartki.push(dodaj(`<< /Type /Page /Parent ${DRZ} 0 R /MediaBox [0 0 ${A4.join(' ')}] /Resources << /Font << /F0 ${fonty[0]} 0 R /F1 ${fonty[1]} 0 R >> >> /Contents ${t} 0 R${odnosnik} >>`));
  }
  obiekty[KAT - 1] = `<< /Type /Catalog /Pages ${DRZ} 0 R /Lang (pl-PL) /ViewerPreferences << /DisplayDocTitle true >> >>`;
  obiekty[DRZ - 1] = `<< /Type /Pages /Count ${N} /Kids [${kartki.map((k) => `${k} 0 R`).join(' ')}] >>`;
  obiekty[INFO - 1] = `<< /Title ${utf16(tytul)}${opcje.autor ? ` /Author ${utf16(opcje.autor)}` : ''} >>`;

  const cz: Uint8Array[] = [Uint8Array.from([...lat('%PDF-1.7\n%'), 226, 227, 207, 211, 10])], poz: number[] = [];
  let dl = cz[0].length;
  const pisz = (d: Uint8Array) => { cz.push(d); dl += d.length; };
  obiekty.forEach((o, i) => {
    poz.push(dl);
    pisz(lat(`${i + 1} 0 obj\n`));
    if (typeof o === 'string') pisz(lat(o)); else { pisz(lat(`${o[0]}\nstream\n`)); pisz(o[1]); pisz(lat('\nendstream')); }
    pisz(lat('\nendobj\n'));
  });
  const xref = dl;
  pisz(lat(`xref\n0 ${obiekty.length + 1}\n0000000000 65535 f \n${poz.map((p) => `${String(p).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${obiekty.length + 1} /Root ${KAT} 0 R /Info ${INFO} 0 R >>\nstartxref\n${xref}\n%%EOF\n`));
  const wynik = new Uint8Array(dl);
  let i = 0;
  for (const c of cz) { wynik.set(c, i); i += c.length; }
  return wynik;
}
