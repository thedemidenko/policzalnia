import { describe, it, expect } from 'vitest';
import { szacujAlimenty, zalegleAlimenty, KATEGORIE } from '../src/lib/alimenty-na-dziecko';
import { obliczOdsetki } from '../src/lib/odsetki';

describe('szacunek alimentów', () => {
  it('podział kosztów proporcjonalnie do dochodów', () => {
    const w = szacujAlimenty({ koszty: 2400, dochodOpiekuna: 4000, dochodDrugiego: 6000 });
    expect(w.udzialDrugiego).toBe(60);
    expect(w.alimenty).toBe(1440);
    expect(w.opiekun).toBe(960);
    expect(w.procentDochodu).toBe(24);
    expect(w.rocznie).toBe(17280);
  });
  it('osobiste starania przesuwają koszty na drugiego rodzica', () => {
    expect(szacujAlimenty({ koszty: 2400, dochodOpiekuna: 4000, dochodDrugiego: 6000, starania: 0.5 }).alimenty).toBe(1440 + 480);
    expect(szacujAlimenty({ koszty: 2400, dochodOpiekuna: 4000, dochodDrugiego: 6000, starania: 1 }).alimenty).toBe(2400);
  });
  it('opieka naprzemienna – wyrównanie różnicy udziałów', () => {
    expect(szacujAlimenty({ koszty: 2400, dochodOpiekuna: 4000, dochodDrugiego: 6000, opieka: 'naprzemienna' }).alimenty).toBe(240);
    expect(szacujAlimenty({ koszty: 2400, dochodOpiekuna: 6000, dochodDrugiego: 4000, opieka: 'naprzemienna' }).alimenty).toBe(0);
  });
  it('domyślny kosztorys', () => {
    expect(KATEGORIE.reduce((s, k) => s + k.domyslnie, 0)).toBe(2350);
  });
});

describe('zaległe alimenty', () => {
  it('raty od stycznia do grudnia, termin 10.', () => {
    const w = zalegleAlimenty(800, '2026-01', '2026-12-13');
    expect(w.liczbaRat).toBe(12);
    expect(w.kapital).toBe(9600);
    expect(w.raty[0].termin).toBe('2026-01-10');
    expect(w.raty[0].odsetki).toBe(obliczOdsetki(800, '2026-01-10', '2026-12-13', 'opoznienie', { przesunTermin: true }).odsetki);
    expect(w.odsetki).toBeGreaterThan(0);
    expect(w.razem).toBe(Math.round((w.kapital + w.odsetki) * 100) / 100);
  });
  it('rata na dzień obliczenia jeszcze bez odsetek; rata po dniu obliczenia pominięta', () => {
    const w = zalegleAlimenty(500, '2026-11', '2026-12-10');
    expect(w.raty.map((r) => r.termin)).toEqual(['2026-11-10', '2026-12-10']);
    expect(w.raty[1].odsetki).toBe(0);
  });
  it('przedawnienie – starsze niż 3 lata poza sumą, graniczne oznaczone', () => {
    const w = zalegleAlimenty(500, '2022-06', '2026-03-01', 10, true);
    expect(w.raty.find((r) => r.termin === '2022-06-10')!.status).toBe('przedawniona');
    expect(w.raty.find((r) => r.termin === '2023-01-10')!.status).toBe('moze-przedawniona');
    expect(w.raty.find((r) => r.termin === '2023-04-10')!.status).toBe('wymagalna');
    expect(w.przedawnione).toBe(7);
    expect(w.odsetki).toBe(0);
  });
  it('dzień płatności 31 w lutym', () => {
    expect(zalegleAlimenty(100, '2027-02', '2027-03-31', 31).raty[0].termin).toBe('2027-02-28');
  });
});
