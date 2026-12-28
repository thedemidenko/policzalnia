// Minimalny plik Word (.docx): ZIP bez kompresji + WordprocessingML. Działa w buildzie i w przeglądarce.
export type Styl = 'tekst' | 'prawo' | 'srodek' | 'tytul' | 'sekcja' | 'punkt' | 'podpis' | 'maly' | 'adresat' | 'opisP' | 'opisL' | 'opisA';
export interface Akapit { t: string; s?: Styl; b?: boolean }

const enc = new TextEncoder();
const TAB = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (b: Uint8Array) => { let c = 0xffffffff; for (const x of b) c = TAB[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
export function zip(pliki: [string, string][]): Uint8Array<ArrayBuffer> {
  const cz: Uint8Array[] = [], kat: Uint8Array[] = [];
  let poz = 0;
  for (const [nazwa, tresc] of pliki) {
    const n = enc.encode(nazwa), d = enc.encode(tresc), h = new DataView(new ArrayBuffer(30)), k = new DataView(new ArrayBuffer(46)), c = crc(d);
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(12, 0x21, true);
    h.setUint32(14, c, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, n.length, true);
    k.setUint32(0, 0x02014b50, true); k.setUint16(4, 20, true); k.setUint16(6, 20, true); k.setUint16(8, 0x0800, true); k.setUint16(14, 0x21, true);
    k.setUint32(16, c, true); k.setUint32(20, d.length, true); k.setUint32(24, d.length, true); k.setUint16(28, n.length, true); k.setUint32(42, poz, true);
    cz.push(new Uint8Array(h.buffer), n, d); kat.push(new Uint8Array(k.buffer), n);
    poz += 30 + n.length + d.length;
  }
  const rk = kat.reduce((a, x) => a + x.length, 0), e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, pliki.length, true); e.setUint16(10, pliki.length, true); e.setUint32(12, rk, true); e.setUint32(16, poz, true);
  const wynik = new Uint8Array(poz + rk + 22);
  let i = 0;
  for (const x of [...cz, ...kat, new Uint8Array(e.buffer)]) { wynik.set(x, i); i += x.length; }
  return wynik;
}
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
const P: Record<Styl, [string, string]> = {
  tekst: ['<w:spacing w:after="140" w:line="300" w:lineRule="auto"/><w:jc w:val="both"/>', ''],
  prawo: ['<w:spacing w:after="240"/><w:jc w:val="right"/>', ''],
  srodek: ['<w:spacing w:after="160"/><w:jc w:val="center"/>', ''],
  tytul: ['<w:spacing w:before="320" w:after="240"/><w:jc w:val="center"/>', '<w:b/><w:sz w:val="28"/>'],
  sekcja: ['<w:keepNext/><w:spacing w:before="200" w:after="80"/>', '<w:b/>'],
  punkt: ['<w:spacing w:after="80" w:line="290" w:lineRule="auto"/><w:ind w:left="420" w:hanging="280"/>', ''],
  podpis: ['<w:keepLines/><w:spacing w:before="560" w:after="60"/><w:ind w:left="4700"/><w:jc w:val="center"/>', ''],
  maly: ['<w:spacing w:after="60"/><w:jc w:val="both"/>', '<w:sz w:val="17"/>'],
  // opisy pod wykropkowanymi polami, tylko w pustych drukach
  opisP: ['<w:spacing w:after="200"/><w:jc w:val="right"/>', '<w:color w:val="595959"/><w:sz w:val="16"/>'],
  opisL: ['<w:spacing w:after="120"/>', '<w:color w:val="595959"/><w:sz w:val="16"/>'],
  opisA: ['<w:spacing w:after="160"/><w:ind w:left="4700"/>', '<w:color w:val="595959"/><w:sz w:val="16"/>'],
  adresat: ['<w:spacing w:before="160" w:after="160"/><w:ind w:left="4700"/>', ''],
};
/** `stopka` tylko w pustych wzorach – wypełnione pismo idzie do adresata bez odnośnika do serwisu. */
export function docx(tytul: string, lista: Akapit[], stopka?: { opis: string; tekst: string; url: string }): Uint8Array<ArrayBuffer> {
  const tresc = lista.map((a) => {
    const [pp, rr] = P[a.s ?? 'tekst'], r = `<w:rPr>${a.b ? '<w:b/>' : ''}${rr}</w:rPr>`;
    return `<w:p><w:pPr>${pp}</w:pPr>${a.t.split('\n').map((l, i) => `<w:r>${r}${i ? '<w:br/>' : ''}<w:t xml:space="preserve">${esc(l)}</w:t></w:r>`).join('')}</w:p>`;
  }).join('');
  const NS = 'http://schemas.openxmlformats.org', X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  return zip([
    ['[Content_Types].xml', `${X}<Types xmlns="${NS}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>${stopka ? '<Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>' : ''}<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`],
    ['_rels/.rels', `${X}<Relationships xmlns="${NS}/package/2006/relationships"><Relationship Id="r1" Type="${NS}/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="r2" Type="${NS}/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`],
    ['docProps/core.xml', `${X}<cp:coreProperties xmlns:cp="${NS}/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>${esc(tytul)}</dc:title></cp:coreProperties>`],
    ['word/_rels/document.xml.rels', `${X}<Relationships xmlns="${NS}/package/2006/relationships"><Relationship Id="r1" Type="${NS}/officeDocument/2006/relationships/styles" Target="styles.xml"/>${stopka ? `<Relationship Id="r2" Type="${NS}/officeDocument/2006/relationships/footer" Target="footer1.xml"/>` : ''}</Relationships>`],
    ['word/styles.xml', `${X}<w:styles xmlns:w="${NS}/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="23"/><w:lang w:val="pl-PL"/></w:rPr></w:rPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style></w:styles>`],
    ['word/document.xml', `${X}<w:document xmlns:w="${NS}/wordprocessingml/2006/main" xmlns:r="${NS}/officeDocument/2006/relationships"><w:body>${tresc}<w:sectPr>${stopka ? '<w:footerReference w:type="default" r:id="r2"/>' : ''}<w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1300" w:right="1300" w:bottom="1200" w:left="1300" w:header="600" w:footer="600" w:gutter="0"/></w:sectPr></w:body></w:document>`],
    ...(stopka ? [
      ['word/_rels/footer1.xml.rels', `${X}<Relationships xmlns="${NS}/package/2006/relationships"><Relationship Id="r1" Type="${NS}/officeDocument/2006/relationships/hyperlink" Target="${esc(stopka.url)}" TargetMode="External"/></Relationships>`],
      ['word/footer1.xml', `${X}<w:ftr xmlns:w="${NS}/wordprocessingml/2006/main" xmlns:r="${NS}/officeDocument/2006/relationships"><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:color w:val="595959"/><w:sz w:val="17"/></w:rPr><w:t xml:space="preserve">${esc(stopka.opis)} </w:t></w:r><w:hyperlink r:id="r1"><w:r><w:rPr><w:color w:val="2A3BD1"/><w:sz w:val="17"/><w:u w:val="single"/></w:rPr><w:t>${esc(stopka.tekst)}</w:t></w:r></w:hyperlink></w:p></w:ftr>`],
    ] as [string, string][] : []),
  ]);
}
