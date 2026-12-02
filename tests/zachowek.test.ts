import { describe, expect, it } from 'vitest';
import { dziedziczenie, ulamekTekst, zachowek } from '../src/lib/zachowek';
const u = (r: Parameters<typeof dziedziczenie>[0]) => dziedziczenie(r).spadkobiercy.map((s) => ulamekTekst(s.udzial));

describe('dziedziczenie ustawowe', () => {
  it('małżonek i 2 dzieci – po 1/3', () => expect(u({ malzonek: true, dzieci: 2 })).toEqual(['1/3', '1/3', '1/3']));
  it('małżonek i 4 dzieci – małżonek 1/4, dzieci po 3/16', () => expect(u({ malzonek: true, dzieci: 4 })).toEqual(['1/4', '3/16', '3/16', '3/16', '3/16']));
  it('dziecko i dwoje wnuków po zmarłym dziecku', () => expect(u({ malzonek: false, dzieci: 1, wnukiPoZmarlych: [2] })).toEqual(['1/2', '1/4', '1/4']));
  it('małżonek i oboje rodzice – 1/2, 1/4, 1/4', () => expect(u({ malzonek: true, dzieci: 0, rodzice: 2 })).toEqual(['1/2', '1/4', '1/4']));
  it('małżonek, jeden rodzic, 2 rodzeństwa – 1/2, 1/4, 1/8, 1/8', () => expect(u({ malzonek: true, dzieci: 0, rodzice: 1, rodzenstwo: 2 })).toEqual(['1/2', '1/4', '1/8', '1/8']));
  it('małżonek i jeden rodzic bez rodzeństwa – 1/2 i 1/2 (art. 932 § 6)', () => expect(u({ malzonek: true, dzieci: 0, rodzice: 1 })).toEqual(['1/2', '1/2']));
  it('sam małżonek – całość', () => expect(u({ malzonek: true, dzieci: 0 })).toEqual(['1/1']));
});

describe('zachowek (art. 991)', () => {
  it('dziecko pominięte w testamencie, spadek 600 000 zł, małżonek + 2 dzieci: 1/3 × 1/2 = 100 000 zł', () => {
    expect(zachowek({ spadek: 600000, udzial: 1 / 3 }).nalezny).toBe(100000);
  });
  it('małoletnie dziecko – 2/3: 133 333,33 zł; z darowizną 120 000 zł doliczoną i otrzymanymi 50 000 zł', () => {
    expect(zachowek({ spadek: 600000, udzial: 1 / 3, dwieTrzecie: true }).nalezny).toBe(133333.33);
    const w = zachowek({ spadek: 600000, darowizny: 120000, udzial: 1 / 3, otrzymal: 50000 });
    expect(w.nalezny).toBe(120000);
    expect(w.doZaplaty).toBe(70000);
  });
});
