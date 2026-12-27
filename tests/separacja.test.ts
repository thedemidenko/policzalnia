import { describe, expect, it } from 'vitest';
import { separacja } from '../src/lib/separacja';
import { kosztyRozwodu } from '../src/lib/koszty-rozwodu';
const b = { dzieci: false, zgoda: true, wina: false, potemRozwod: false };
describe('separacja', () => {
  it('zgoda bez małych dzieci: wniosek za 100 zł', () => expect(separacja(b)).toMatchObject({ pismo: 'wniosek', oplata: 100, zwrot: 0, koszt: 100 }));
  it('zgoda, ale małoletnie dzieci: pozew i zwrot połowy', () => expect(separacja({ ...b, dzieci: true })).toMatchObject({ pismo: 'pozew', oplata: 600, zwrot: 300, koszt: 300 }));
  it('brak zgody: pozew bez zwrotu', () => expect(separacja({ ...b, zgoda: false })).toMatchObject({ pismo: 'pozew', zwrot: 0, koszt: 600 }));
  it('wina wyklucza zwrot, a przy wniosku o niej się nie orzeka', () => { expect(separacja({ ...b, dzieci: true, wina: true }).zwrot).toBe(0); expect(separacja({ ...b, wina: true }).wina).toBe(false); });
  it('późniejszy rozwód to nowa opłata', () => expect(separacja({ ...b, potemRozwod: true }).razem).toBe(700));
  it('zgodne z kalkulatorem kosztów rozwodu', () => { const k = kosztyRozwodu({ sprawa: 'separacja-zgodna', tryb: 'bez-winy', podzial: 'brak', podzialZgodny: false, majatek: 0, alimentyMalzonek: 0, eksmisja: false, mediacjaPosiedzen: 0, uzasadnienie: false, apelacja: false, pelnomocnik: 0 }); expect(JSON.stringify(k)).toContain('100'); });
});
