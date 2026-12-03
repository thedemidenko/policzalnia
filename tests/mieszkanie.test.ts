import { describe, expect, it } from 'vitest';
import { kupicCzyWynajac } from '../src/lib/kupic-czy-wynajac';
import { refinansuj } from '../src/lib/refinansowanie';
import { gwarancjaRKM, planWkladu } from '../src/lib/wklad';

const b = { cena: 500000, wklad: 100000, stopa: 6, lataKredytu: 30, kosztyZakupu: 15000, czynsz: 2400, utrzymanie: 1, wzrostCen: 2, wzrostCzynszu: 2.5, zysk: 4, lata: 10, kosztSprzedazy: 2 };
describe('kupić czy wynajmować', () => {
  it('scenariusz z poradnika', () => {
    const w = kupicCzyWynajac(b);
    expect(w.rata).toBe(2398.2); expect(Math.round(w.roznica)).toBe(64728); expect(w.przelom).toBe(5);
    expect(Math.round(kupicCzyWynajac({ ...b, lata: 3 }).roznica)).toBe(-7739);
    expect(kupicCzyWynajac({ ...b, wzrostCen: 0, czynsz: 2000, zysk: 6 }).roznica).toBeLessThan(-148000);
  });
  it('bez kredytu, wzrostów i zysków różnica to czynsz minus koszty', () => {
    const w = kupicCzyWynajac({ cena: 300000, wklad: 300000, stopa: 0, lataKredytu: 10, kosztyZakupu: 5000, czynsz: 1000, utrzymanie: 0, wzrostCen: 0, wzrostCzynszu: 0, zysk: 0, lata: 5 });
    expect(w.roznica).toBe(60000 - 5000);
  });
});
describe('refinansowanie', () => {
  it('7% → 6%, 400 000 zł, 25 lat', () => {
    const w = refinansuj({ saldo: 400000, miesiace: 300, stara: 7, nowa: 6, koszty: 1500 });
    expect(w.rataStara).toBe(2827.12); expect(w.rataNowa).toBe(2577.21); expect(w.zwrotPo).toBe(5); expect(w.zysk(60)).toBe(18414.98);
  });
  it('rekompensata 3% i gorsza stopa', () => {
    expect(refinansuj({ saldo: 400000, miesiace: 300, stara: 7, nowa: 6, koszty: 1500, rekompensata: 3 }).zwrotPo).toBe(41);
    expect(refinansuj({ saldo: 400000, miesiace: 300, stara: 6, nowa: 6.5, koszty: 1500 }).zwrotPo).toBeNull();
  });
  it('wydłużenie okresu może kosztować więcej mimo niższej stopy', () => expect(refinansuj({ saldo: 400000, miesiace: 240, noweMiesiace: 360, stara: 7, nowa: 6, koszty: 1500 }).zyskCaly).toBe(-120568.33));
});
describe('wkład własny', () => {
  it('plan i gwarancja BGK', () => {
    const w = planWkladu({ cena: 500000, procent: 20, rynek: 'wtorny', pierwsze: true, rezerwa: 20000, mam: 0, miesiecznie: 2000, zysk: 3.4 });
    expect(w.razem).toBe(124438.65); expect(w.miesiace).toBe(58);
    expect(gwarancjaRKM(500000, 0)).toEqual({ gwarancja: 100000, oplata: 1000, miesciSie: true });
    expect(gwarancjaRKM(600000, 0).miesciSie).toBe(false);
  });
});
