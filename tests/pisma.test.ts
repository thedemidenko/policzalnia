import { describe, expect, it } from 'vitest';
import { PISMA, domyslne, harmonogram, sumaWezwania, wynikWyp } from '../src/lib/pisma';
import { docx } from '../src/lib/docx';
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
  it('puste wzory tworzą plik docx', () => {
    for (const p of Object.values(PISMA)) { const b = docx(p.nazwa, p.tresc(domyslne(p))); expect(String.fromCharCode(b[0], b[1])).toBe('PK'); expect(p.tresc(domyslne(p)).map((a) => a.t).join()).not.toMatch(/undefined|NaN/); }
  });
});
