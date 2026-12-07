import { describe, it, expect } from 'vitest';
import { czynszMiesiace, podatekOdNajmu, rentownosc } from '../src/lib/najem-podatek';

const rok12 = (c: number) => czynszMiesiace(c);

describe('podatek od najmu – kalkulator', () => {
  it('3000 zł miesięcznie, 2027 – 255 zł co miesiąc, termin z soboty na poniedziałek', () => {
    const w = podatekOdNajmu({ rok: 2027, miesiace: rok12(3000), rozliczenie: 'sam' });
    expect(w.ryczalt).toBe(3060);
    const o = w.osoby[0];
    expect(o.wplaty.map((x) => x.ryczalt)).toEqual(Array(12).fill(255));
    expect(o.wplaty[0].termin).toBe('2027-02-22'); // 20.02.2027 to sobota
    expect(o.wplaty[11].termin).toBe('2028-01-20');
    expect(o.doplata).toBe(0);
    expect(w.pit28).toEqual({ od: '2028-02-15', do: '2028-05-02' }); // 30.04.2028 niedziela, 1.05 święto
  });
  it('10 000 zł miesięcznie – próg w listopadzie, 15% od nadwyżki przy podmiocie powiązanym od 2027', () => {
    const w = podatekOdNajmu({ rok: 2027, miesiace: rok12(10000), rozliczenie: 'sam' });
    expect(w.osoby[0].wplaty.map((x) => x.ryczalt)).toEqual([...Array(10).fill(850), 1250, 1250]);
    expect(w.ryczalt).toBe(11000);
    expect(podatekOdNajmu({ rok: 2027, miesiace: rok12(10000), rozliczenie: 'sam', powiazany: true }).ryczalt).toBe(11500);
    expect(podatekOdNajmu({ rok: 2026, miesiace: rok12(10000), rozliczenie: 'sam', powiazany: true }).ryczalt).toBe(11000);
  });
  it('małżonkowie: po połowie = całość przez jedno z progiem 200 000 zł', () => {
    const p = podatekOdNajmu({ rok: 2027, miesiace: rok12(10000), rozliczenie: 'polowa' });
    expect(p.osoby.map((o) => o.ryczalt)).toEqual([5100, 5100]);
    expect(podatekOdNajmu({ rok: 2027, miesiace: rok12(10000), rozliczenie: 'jedno' }).ryczalt).toBe(10200);
  });
  it('wpłaty kwartalne – próg przekroczony w IV kwartale', () => {
    const o = podatekOdNajmu({ rok: 2027, miesiace: rok12(10000), rozliczenie: 'sam', kwartalnie: true }).osoby[0];
    expect(o.wplaty.map((x) => x.ryczalt)).toEqual([2550, 2550, 2550, 3350]);
    expect(o.wplaty.map((x) => x.termin)).toEqual(['2027-04-20', '2027-07-20', '2027-10-20', '2028-01-20']);
  });
  it('zaokrąglenia – miesięczne wpłaty a ryczałt roczny w PIT-28', () => {
    const o = podatekOdNajmu({ rok: 2027, miesiace: rok12(1234.56), rozliczenie: 'sam' }).osoby[0];
    expect(o.wplaty[0]).toMatchObject({ przychod: 1235, ryczalt: 105 });
    expect(o.przychod).toBe(14815);
    expect(o.ryczalt).toBe(1259);
    expect(o.doplata).toBe(-1);
  });
  it('najem od kwietnia i rentowność', () => {
    expect(podatekOdNajmu({ rok: 2027, miesiace: czynszMiesiace(2000, 4, 12), rozliczenie: 'sam' }).osoby[0].wplaty[0]).toMatchObject({ okres: 'kwiecień', termin: '2027-05-20' });
    const r = rentownosc({ cena: 600000, kosztyZakupuProc: 4, remont: 30000, czynsz: 3000, pustostan: 1, kosztyRoczne: 4000, rok: 2027 });
    expect(r.inwestycja).toBe(654000);
    expect(r.ryczalt).toBe(2805);
    expect(r.zysk).toBe(26195);
    expect(r.brutto).toBeCloseTo(36000 / 654000, 10);
    expect(r.netto).toBeCloseTo(26195 / 654000, 10);
    expect(r.zwrotLat).toBeCloseTo(654000 / 26195, 10);
  });
});
