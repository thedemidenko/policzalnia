import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { PISMA, datyMacierzynskiego, domyslne, harmonogram, pustyDruk, sumaWezwania, wynikWyp } from '../src/lib/pisma';
import { pdf, wczytajKroj } from '../src/lib/pdf';
import { HUBY } from '../src/data/wzory-huby';
import { terminyMacierzynskiego } from '../src/lib/macierzynski-terminy';
import { docx } from '../src/lib/docx';
import { dniUrlopu, koniecZlecenia } from '../src/lib/pisma';
import { obliczOdsetki } from '../src/lib/odsetki';
const tekst = (s: string, d: Record<string, string>) => { const p = PISMA[s]; return p.tresc({ ...domyslne(p), ...d }).map((a) => a.t).join('\n').replace(/\u00a0r\./g, ' r.'); };
describe('wzory pism', () => {
  it('nie gubi kropki w „r.” w środku zdania', () => expect(tekst('wniosek-o-raty-podatku', { podatek: 'PIT-36 za 2026 r.' })).toContain('PIT-36 za 2026 r., w kwocie'));
  it('wypowiedzenie liczy ostatni dzień umowy', () => {
    const d = { tryb: 'wyp', rodzaj: 'nieokreslony', start: '2020-01-01', dor: '2026-12-15', umowa: '2020-01-01' };
    expect(wynikWyp(d)!.rozwiazanie).toBe('2027-03-31');
    const t = tekst('wypowiedzenie-umowy-o-prace', d);
    expect(t).toContain('3 miesiące'); expect(t).toContain('31 marca 2027 r.'); expect(t).not.toMatch(/r\.\./);
    expect(tekst('wypowiedzenie-umowy-o-prace', { tryb: 'por' })).toContain('art. 30 § 1 pkt 1');
  });
  it('wniosek o urlop liczy dni pracy bez weekendów i świąt', () => {
    const s = 'wniosek-o-urlop', ile = (od: string, d: string) => { const x = dniUrlopu({ od, do: d }); return [x.kalendarzowe, x.dni]; };
    // tabela na stronie wzoru
    expect(ile('2027-01-01', '2027-01-06')).toEqual([6, 2]);
    expect(ile('2027-03-27', '2027-04-04')).toEqual([9, 4]);
    expect(ile('2027-04-30', '2027-05-03')).toEqual([4, 1]);
    expect(ile('2027-05-27', '2027-05-30')).toEqual([4, 1]);
    expect(ile('2027-11-11', '2027-11-14')).toEqual([4, 1]);
    expect(dniUrlopu({ od: '2027-05-04', do: '2027-05-31', dni: '12' }).dni).toBe(12);
    expect(dniUrlopu({ od: '2027-05-04', do: '2027-05-01' }).dni).toBe(0);
    expect(tekst(s, { od: '2027-05-04', do: '2027-05-31' })).toContain('od 4 maja 2027 r. do 31 maja 2027 r., w liczbie 19 dni pracy.');
    expect(tekst(s, { rodz: 'zadanie', od: '2027-01-07', do: '2027-01-07' })).toContain('urlopu w dniu 7 stycznia 2027 r., w liczbie 1 dnia pracy.');
    expect(tekst(s, { rodz: 'mac', po: 'macierzyńskiego' })).toContain('art. 163 § 3 Kodeksu pracy');
    expect(tekst(s, { rodz: 'mac', po: 'rodzicielskiego' })).toContain('art. 182¹g w związku z art. 163 § 3');
    expect(tekst(s, { rodz: 'bezp', powrot: '1' })).toMatch(/art\. 174 § 1[^]*wcześniejszego powrotu/);
    const uw = (d: Record<string, string>) => PISMA[s].uwagi!(d).join(' ');
    expect(uw({ rodz: 'zadanie', od: '2027-02-01', do: '2027-02-05' })).toContain('najwyżej 4 dni');
    expect(uw({ rodz: 'zalegly', rok: '2026', od: '2027-10-04', do: '2027-10-08' })).toContain('30 września 2027');
    expect(uw({ rodz: 'zalegly', rok: '2026', od: '2027-09-20', do: '2027-09-30' })).not.toContain('30 września');
    expect(uw({ rodz: 'bezp', od: '2027-02-01', do: '2027-03-02' })).not.toContain('Po 30 dniach');
    expect(uw({ rodz: 'bezp', od: '2027-02-01', do: '2027-03-03' })).toContain('Po 30 dniach');
  });
  it('wypowiedzenie zlecenia liczy ostatni dzień umowy', () => {
    const s = 'wypowiedzenie-umowy-zlecenia', b = { dor: '2027-01-11', okres: 'umowa' };
    expect(koniecZlecenia({ dor: '2027-01-11' })).toBe('2027-01-11');
    expect(koniecZlecenia({ ...b, ile: '14', jedn: 'dni' })).toBe('2027-01-25');
    expect(koniecZlecenia({ ...b, ile: '2', jedn: 'tyg', koniecmies: '1' })).toBe('2027-01-31');
    expect(koniecZlecenia({ ...b, ile: '1', jedn: 'mies' })).toBe('2027-02-11');
    expect(koniecZlecenia({ ...b, dor: '2026-12-31', ile: '2', jedn: 'mies' })).toBe('2027-02-28');
    expect(koniecZlecenia({ ...b, dor: '2026-12-15', ile: '14', jedn: 'dni', koniecmies: '1' })).toBe('2026-12-31');
    expect(koniecZlecenia(b)).toBe('');
    expect(tekst(s, { dor: '2027-01-11' })).toContain('art. 746 § 2');
    expect(tekst(s, { strona: 'zlecajacy' })).toContain('art. 746 § 1');
    expect(tekst(s, { ...b, ile: '5', jedn: 'mies' })).toContain('5 miesięcy');
    const p = tekst(s, { strona: 'porozumienie', rozw: '2027-01-31', umowa: '2026-03-02', przedm: 'obsługa klienta' });
    expect(p).toContain('zawartą dnia 2 marca 2026 r. (przedmiot: obsługa klienta). Umowa rozwiąże się z dniem 31 stycznia 2027 r.');
    expect(p).not.toContain('art. 746');
  });
  it('raty sumują się do kwoty i mają poprawne daty', () => {
    const h = harmonogram(1000, 3, '2027-01-31');
    expect(h.map((x) => x.kwota)).toEqual([333.33, 333.33, 333.34]);
    expect(h.map((x) => x.data)).toEqual(['2027-01-31', '2027-02-28', '2027-03-31']);
    expect(tekst('wniosek-o-raty-podatku', { kwota: '1000', n: '3', od: '2027-01-31' })).toContain('na 3 raty');
    expect(tekst('wniosek-o-raty-podatku', { kwota: '1000', n: '12', od: '2027-01-31' })).toContain('na 12 rat ');
  });
  it('wezwanie: odsetki jak w kalkulatorze', () => {
    const d = { kwota: '10 000,00', termin: '2026-10-01', data: '2026-12-03', ods: 'handlowe', euro: '1' };
    expect(sumaWezwania(d).o).toBe(obliczOdsetki(10000, '2026-10-01', '2026-12-03', 'handlowe').odsetki);
    expect(tekst('wezwanie-do-zaplaty', d)).toContain('70 euro');
    expect(sumaWezwania({ kwota: '100', ods: 'nie' }).razem).toBe(100);
  });
  it('czynny żal: wszystkie warianty', () => {
    for (const czyn of ['zeznanie', 'jpk', 'wplata', 'inne']) for (const zapl of ['tak', 'nie', 'brak']) expect(tekst('czynny-zal', { czyn, zapl, opis: 'PIT-37 za 2025 r.', termin: '2026-04-30', kwota: '500' })).not.toMatch(/undefined|\.\.(?!\.)/);
  });
  it('PPK: wszystkie dane z rozporządzenia', () => {
    const t = tekst('rezygnacja-z-ppk', { imie: 'Łucja', nazw: 'Żak', pesel: '90010112345', prac: 'Firma' });
    for (const x of ['ŁUCJA', 'ŻAK', '90010112345', 'FIRMA', '250 zł', '240 zł', '1,5%']) expect(t).toContain(x);
  });
  it('najem: najemca, właściciel i wady', () => {
    const b = { dor: '2027-01-15', umowa: '2024-05-01' };
    const t = tekst('wypowiedzenie-umowy-najmu', b);
    expect(t).toContain('art. 688'); expect(t).toContain('30 kwietnia 2027 r.'); expect(t).not.toMatch(/r\.\./);
    expect(tekst('wypowiedzenie-umowy-najmu', { ...b, mies: '1' })).toContain('28 lutego 2027 r.');
    const w = tekst('wypowiedzenie-umowy-najmu', { ...b, strona: 'wlasciciel', powod: 'zaleglosc', upo: '2026-11-20', opis: 'brak czynszu.' });
    expect(w).toContain('art. 11 ust. 2 pkt 2'); expect(w).toContain('28 lutego 2027 r.'); expect(w).toContain('20 listopada 2026 r.');
    expect(tekst('wypowiedzenie-umowy-najmu', { ...b, umowaTyp: 'okreslona', podstawa: 'wady', wady: 'grzyb' })).toContain('art. 682');
  });
  it('umowa pożyczki: raty, odsetki i uwaga o podatku', () => {
    const t = tekst('umowa-pozyczki', { kwota: '10000', zwrot: 'raty', n: '3', od: '2027-02-01', ods: 'tak', proc: '5', data: '2027-01-04' });
    expect(t).toContain('Liczba rat: 3'); expect(t).toContain('1 kwietnia 2027 r.'); expect(t).toContain('5% w stosunku rocznym');
    expect(tekst('umowa-pozyczki', { zwrot: 'bez' })).toContain('6 tygodni');
    const u = PISMA['umowa-pozyczki'].uwagi!;
    expect(u({ kwota: '50000', rel: 'najblizsza', data: '2027-01-04' })[0]).toContain('18 stycznia 2027 r.');
    expect(u({ kwota: '50000', rel: 'inni' })[0]).toContain('0,5%');
    expect(u({ kwota: '30000', rel: 'najblizsza' })[0]).toContain('nie trzeba');
  });
  it('wniosek o separację: podstawa, opłata i małoletnie dzieci', () => {
    const t = tekst('wniosek-o-separacje', { slub: '2010-06-12', data: '2027-01-04', opis: 'Oddaliliśmy się od siebie.', razem: 'tak', rozklad: 'od marca 2025 r.' });
    expect(t).toContain('nie istnieją od marca 2025'); expect(t).toContain('art. 61¹ § 3'); expect(t).toContain('12 czerwca 2010 r.'); expect(t).toContain('100 zł'); expect(t).toContain('osobne gospodarstwa'); expect(t).not.toMatch(/\w\.\.(?!\.)/);
    expect(PISMA['wniosek-o-separacje'].uwagi!({ mal: 'tak' })[0]).toContain('pozew');
  });
  it('wniosek o opiekę: dni, godziny i dziecko po 14. urodzinach', () => {
    const b = { od: '2027-02-05', ur: '2018-06-01', data: '2027-01-20' };
    const t = tekst('wniosek-o-opieke-nad-dzieckiem', b);
    expect(t).toContain('art. 188'); expect(t).toContain('w wymiarze 1 dnia: 5 lutego 2027 r.'); expect(t).toContain('nie będzie korzystać'); expect(t).not.toMatch(/\w\.\.(?!\.)|undefined/);
    expect(tekst('wniosek-o-opieke-nad-dzieckiem', { ...b, drugi: '2027-02-08' })).toContain('2 dni: 5 lutego 2027 r. i 8 lutego 2027 r.');
    expect(tekst('wniosek-o-opieke-nad-dzieckiem', { ...b, spos: 'godz', g: '4', pora: 'od 12:00 do 16:00' })).toContain('4 godz. w dniu 5 lutego 2027 r., od 12:00 do 16:00.');
    const u = PISMA['wniosek-o-opieke-nad-dzieckiem'].uwagi!;
    expect(u({ ...b, ur: '2013-02-05' })[0]).toContain('14 lat'); expect(u({ ...b, ur: '2013-02-06' })[0]).toContain('Wybór');
  });
  it('wezwanie do zwrotu kaucji: waloryzacja, podstawa i odsetki', () => {
    const b = { wp: '5000', st: '2500', no: '2800', wy: '2026-10-31', data: '2026-12-27', umowa: '2024-05-01' };
    const t = tekst('wezwanie-do-zwrotu-kaucji', b);
    expect(t).toMatch(/5\s?600,00/); expect(t).toContain('art. 6 ust. 4'); expect(t).toContain('30 listopada 2026 r.'); expect(t).toContain('odsetki ustawowe'); expect(t).not.toMatch(/\w\.\.(?!\.)|undefined/);
    expect(tekst('wezwanie-do-zwrotu-kaucji', { ...b, typ: 'okazjonalny' })).toContain('art. 19a ust. 5');
    expect(PISMA['wezwanie-do-zwrotu-kaucji'].uwagi!({ ...b, data: '2026-11-10' })[0]).toContain('ma czas do 30 listopada');
  });
  it('wniosek o urlop szkoleniowy: podstawa, zgoda i limity', () => {
    const b = { cel: 'studia', szkola: 'UJ, prawo.', egz: '2027-06-30', zdata: '2026-10-01', od: '2027-06-02', do: '2027-06-30', dni: '21', data: '2027-05-10' };
    const t = tekst('wniosek-o-urlop-szkoleniowy', b);
    expect(t).toContain('art. 103² § 1 pkt 4'); expect(t).toContain('21 dni pracy, od 2 czerwca 2027 r. do 30 czerwca 2027 r., na przygotowanie'); expect(t).toContain('1 października 2026 r.: UJ, prawo.'); expect(t).not.toMatch(/\w\.\.(?!\.)|undefined/);
    expect(tekst('wniosek-o-urlop-szkoleniowy', { ...b, cel: 'matura', zgoda: 'prosze', dni: '6' })).toMatch(/wyrażenie zgody[\s\S]*pkt 2 Kodeksu/);
    const u = PISMA['wniosek-o-urlop-szkoleniowy'].uwagi!;
    expect(u(b)).toEqual([]); expect(u({ ...b, cel: 'matura' })[0]).toContain('6 dni'); expect(u({ ...b, do: '2027-07-02' })[0]).toContain('po egzaminie');
  });
  it('wniosek o zaliczkę: kwota, miesiąc i forma wypłaty', () => {
    const b = { kwota: '2000', mies: 'styczeń 2027 r.', do: '2027-01-15', data: '2027-01-11' };
    const t = tekst('wniosek-o-zaliczke-na-wynagrodzenie', b);
    expect(t).toMatch(/za styczeń 2027 r\. w kwocie 2\s?000/); expect(t).toContain('brutto, najpóźniej 15 stycznia 2027 r.'); expect(t).not.toMatch(/\w\.\.(?!\.)|undefined|Uzasadnienie/);
    expect(tekst('wniosek-o-zaliczke-na-wynagrodzenie', { ...b, mies: 'luty 2027', bn: 'netto', powod: 'naprawa auta' })).toMatch(/za luty 2027 w kwocie[\s\S]*netto[\s\S]*Uzasadnienie: naprawa auta\./);
  });
  it('puste wzory tworzą plik docx', () => {
    for (const p of Object.values(PISMA)) { const b = docx(p.nazwa, p.tresc(domyslne(p))); expect(String.fromCharCode(b[0], b[1])).toBe('PK'); expect(p.tresc(domyslne(p)).map((a) => a.t).join()).not.toMatch(/undefined|NaN/); }
  });
});

describe('wniosek o urlop macierzyński', () => {
  const s = 'wniosek-o-urlop-macierzynski', b = { ur: '2027-02-10', dziecko: 'Zofia Kowalska', data: '2027-02-15', kto: 'Anna Kowalska' };
  it('81,5%: 20 + 32 tygodnie z datami i oświadczeniami', () => {
    const t = tekst(s, b);
    expect(t).toContain('w wymiarze 20 tygodni, od 10 lutego 2027 r. do 29 czerwca 2027 r.');
    expect(t).toContain('32 tygodni, od 30 czerwca 2027 r. do 8 lutego 2028 r. (art. 182¹d');
    expect(t).toContain('81,5%'); expect(t).toContain('art. 30a ust. 1'); expect(t).toContain('skrócony odpis aktu urodzenia dziecka');
    expect(PISMA[s].uwagi!(b)[0]).toContain('3 marca 2027 r.');
    expect(PISMA[s].uwagi!({ ...b, data: '2027-03-04' })[0]).toContain('minął');
  });
  it('bliźnięta, start przed porodem i wariant 100%', () => {
    const t = tekst(s, { ...b, ile: '2', cel: 'sam', startp: '2027-01-27' });
    expect(t).toContain('31 tygodni, od 27 stycznia 2027 r. do 31 sierpnia 2027 r. Część tego urlopu przypadła przed porodem.');
    expect(t).not.toContain('81,5%'); expect(t).not.toContain('rodzicielskiego');
  });
  it('przed porodem: limit 6 tygodni i 14 dni', () => {
    const d = { cel: 'przed', termin: '2027-05-20', od: '2027-04-01', data: '2027-03-25' }, u = PISMA[s].uwagi!(d).join(' ');
    expect(tekst(s, d)).toContain('art. 180 § 2'); expect(tekst(s, d)).toContain('zaświadczenia lekarskiego');
    expect(u).toContain('8 kwietnia 2027 r.'); expect(u).toContain('14 dni');
  });
  it('szpital: uzupełniający zaczyna się dzień po macierzyńskim', () => {
    const d = { ...b, cel: 'szpital', koniec: '2027-06-29', dodtyg: '3' };
    expect(tekst(s, d)).toContain('3 tygodnie, od 30 czerwca 2027 r. do 20 lipca 2027 r.');
    expect(PISMA[s].uwagi!(d)[0]).toContain('8 czerwca 2027 r.');
  });
  it('daty jak w poradniku o macierzyńskim', () => {
    const x = terminyMacierzynskiego({ porod: '2027-02-10', dzieci: 1, przed: 0 }), m = datyMacierzynskiego(b);
    expect([m.start, m.koniec, m.rodzOd]).toEqual([x.start, x.koniec, x.rodzicielski]);
  });
});

describe('puste druki i pliki PDF', () => {
  const kroj = (n: string) => wczytajKroj(new Uint8Array(readFileSync(`src/assets/czcionki/pismo-${n}.ttf`)));
  const kroje: [ReturnType<typeof kroj>, ReturnType<typeof kroj>] = [kroj('regular'), kroj('bold')];
  const lat = (d: Uint8Array) => Buffer.from(d).toString('latin1');
  it('każdy pusty druk jest bez błędów w treści', () => {
    for (const p of Object.values(PISMA)) for (const druk of p.druki ?? [undefined]) {
      const t = pustyDruk(p, druk).map((a) => a.t).join('\n');
      expect(t, p.slug).not.toMatch(/undefined|NaN|null|Invalid/);
    }
    expect(pustyDruk(PISMA['wypowiedzenie-umowy-o-prace']).map((a) => a.t).join('\n')).toContain('niepotrzebne skreślić');
    expect(pustyDruk(PISMA['wypowiedzenie-umowy-najmu'], PISMA['wypowiedzenie-umowy-najmu'].druki![1]).map((a) => a.t)).toContain('imię, nazwisko i adres najemcy');
    expect(pustyDruk(PISMA['wypowiedzenie-umowy-najmu']).map((a) => a.t).join('\n')).not.toContain('688');
  });
  it('nazwy plików druków są niepowtarzalne', () => {
    const n = Object.values(PISMA).flatMap((p) => (p.druki ?? []).map((d) => d.plik));
    expect(new Set(n).size).toBe(n.length);
    for (const x of n) expect(x).toMatch(/^[a-z-]+-wzor$/);
  });
  it('czcionka ma wszystkie znaki użyte w pismach', () => {
    for (const p of Object.values(PISMA)) for (const a of p.tresc(domyslne(p))) for (const z of a.t) if (z !== '\n') expect(kroje[0].glify.has(z.codePointAt(0)!), `${p.slug}: ${z}`).toBe(true);
    for (const z of 'ąćęłńóśźżĄĆĘŁŃÓŚŹŻ„”–§²¹€…') for (const k of kroje) expect(k.glify.has(z.codePointAt(0)!)).toBe(true);
  });
  it('PDF ma tytuł, odnośnik do strony i poprawną tabelę obiektów', async () => {
    const p = PISMA['wypowiedzenie-umowy-o-prace'];
    const d = lat(await pdf('Żółty tytuł', pustyDruk(p), kroje, { stopka: { opis: 'Wypełnij online:', tekst: 'policzalnia.pl/wzory/x/', url: 'https://policzalnia.pl/wzory/x/' } }));
    expect(d.startsWith('%PDF-1.7')).toBe(true); expect(d.trimEnd().endsWith('%%EOF')).toBe(true);
    expect(d).toContain('/URI (https://policzalnia.pl/wzory/x/)'); expect(d).toContain('<feff017b00f3'); expect(d).toContain('/Count 1');
    const xref = Number(d.match(/startxref\n(\d+)/)![1]); expect(d.slice(xref, xref + 4)).toBe('xref');
    [...d.slice(xref).matchAll(/^(\d{10}) 00000 n/gm)].forEach((m, i) => expect(d.slice(Number(m[1])).startsWith(`${i + 1} 0 obj`)).toBe(true));
  });
  it('długie pismo dzieli się na strony, a wypełnione nie ma odnośnika do serwisu', async () => {
    const d = lat(await pdf('Długie', Array.from({ length: 60 }, () => ({ t: 'Zażółć gęślą jaźń '.repeat(12).trim() })), kroje));
    expect(Number(d.match(/\/Count (\d+)/)![1])).toBeGreaterThan(2); expect(d).not.toContain('/URI');
  });
  it('pusty wzór Word ma stopkę z odnośnikiem, wypełniony nie', () => {
    const p = PISMA['wezwanie-do-zaplaty'], st = { opis: 'Wypełnij online:', tekst: 'policzalnia.pl', url: 'https://policzalnia.pl/wzory/wezwanie-do-zaplaty/' };
    expect(lat(docx(p.nazwa, pustyDruk(p), st))).toContain('word/footer1.xml'); expect(lat(docx(p.nazwa, pustyDruk(p)))).not.toContain('footer1');
  });
  it('dział „Praca” zna tylko istniejące pisma', () => { for (const h of Object.values(HUBY)) for (const s of h.pisma) expect(PISMA[s], s).toBeTruthy(); });
});
