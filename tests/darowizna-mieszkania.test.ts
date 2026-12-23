import { describe, expect, it } from 'vitest';
import { kosztDarowizny as k, pitPrzySprzedazy } from '../src/lib/darowizna-mieszkania';
describe('darowizna mieszkania', () => {
  it('najbliższa rodzina: notariusz, sąd i zero podatku', () => expect(k({ wartosc: 500000, kto: 'najblizsi' })).toMatchObject({ taksa: 2770, notariusz: 4130.34, sad: 200, podatek: 0, pcc: 0, razem: 4330.34 }));
  it('podatki z tabeli w poradniku', () => {
    const p = (wartosc: number) => (['para', 'ziec', 'dalsza', 'obcy'] as const).map((kto) => k({ wartosc, kto }).podatek);
    expect(p(300000)).toEqual([7355, 17855, 31927, 57620]); expect(p(500000)).toEqual([14355, 31855, 55927, 97620]);
  });
  it('sumy na wykresie', () => expect((['najblizsi', 'para', 'ziec', 'dalsza', 'obcy'] as const).map((kto) => Math.round(k({ wartosc: 500000, kto }).razem))).toEqual([4330, 18685, 36185, 60257, 101950]));
  it('dwoje darczyńców = dwie kwoty wolne', () => expect(k({ wartosc: 500000, kto: 'para', darczyncy: 2 }).podatek).toBe(11210));
  it('ulga do 110 m² i połowa taksy w I grupie', () => {
    expect(k({ wartosc: 500000, kto: 'ziec', ulga: true, powierzchnia: 60 })).toMatchObject({ podatek: 0, razem: 2626.79, polowaTaksy: true });
    expect(k({ wartosc: 700000, kto: 'ziec', ulga: true, powierzchnia: 140 }).podatek).toBe(7355);
    expect(k({ wartosc: 500000, kto: 'najblizsi', ulga: true }).razem).toBe(2626.79);
  });
  it('ulga nie działa przy darowiźnie dla II i III grupy', () => { for (const kto of ['dalsza', 'obcy'] as const) expect(k({ wartosc: 500000, kto, ulga: true, powierzchnia: 60 })).toEqual(k({ wartosc: 500000, kto })); });
  it('przejęty kredyt: PCC 2% także w rodzinie, a poza nią niższa podstawa', () => {
    expect(k({ wartosc: 500000, kto: 'najblizsi', dlug: 200000 })).toMatchObject({ pcc: 4000, podatek: 0, razem: 8330.34 });
    expect(k({ wartosc: 500000, kto: 'obcy', dlug: 200000 }).podatek).toBe(57620);
  });
  it('spółdzielcze prawo – połowa taksy', () => expect(k({ wartosc: 500000, kto: 'najblizsi', spoldzielcze: true }).taksa).toBe(1385));
  it('sprzedaż przed upływem 5 lat od końca roku darowizny', () => { expect(pitPrzySprzedazy(500000, 2027, 2032).podatek).toBe(95000); expect(pitPrzySprzedazy(500000, 2027, 2033).podatek).toBe(0); });
});
