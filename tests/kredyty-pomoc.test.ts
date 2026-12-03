import { describe, expect, it } from 'vitest';
import { obliczNadplate } from '../src/lib/nadplata';
import { odrocz } from '../src/lib/odroczenie';
import { konsoliduj } from '../src/lib/konsolidacja';
import { fwk, progFwk } from '../src/lib/fwk';
import { PISMA, domyslne } from '../src/lib/pisma';

it('okres czy rata: liczby z poradnika', () => {
  const w = obliczNadplate({ saldo: 400000, stopa: 6, rat: 300, jednorazowa: 50000 }).warianty;
  expect(w.map((x) => [x.oszczednosc, x.rat, x.rataPo])).toEqual([[135167.9, 229, 2577.21], [46460.52, 300, 2254.59], [135167.9, 229, 2254.59]]);
});
it('zawieszenie rat', () => {
  expect(odrocz({ saldo: 400000, stopa: 6, miesiace: 300, przerwa: 3, co: 'cala', potem: 'okres' })).toMatchObject({ saldoPo: 406030.05, rataPo: 2616.06, koszt: 11655 });
  expect(odrocz({ saldo: 400000, stopa: 6, miesiace: 300, przerwa: 3, co: 'kapital', potem: 'rata' })).toMatchObject({ wTrakcie: 2000, rataPo: 2588.47, koszt: 1612.59 });
  expect(odrocz({ saldo: 12000, stopa: 0, miesiace: 12, przerwa: 2, co: 'cala', potem: 'okres' }).koszt).toBe(0);
});
it('konsolidacja', () => {
  const d = [{ saldo: 30000, stopa: 11, miesiace: 36 }, { saldo: 15000, stopa: 13, miesiace: 24 }, { saldo: 8000, stopa: 14.5, miesiace: 12 }];
  expect(konsoliduj(d, { stopa: 9, miesiace: 60 })).toMatchObject({ rataDzis: 2415.47, rataNowa: 1100.19, roznica: -4896.36 });
  expect(konsoliduj(d, { stopa: 9, miesiace: 36 }).roznica).toBe(441);
});
describe('Fundusz Wsparcia Kredytobiorców', () => {
  it('progi i warunki', () => {
    expect([1, 2, 3, 4].map(progFwk)).toEqual([2525, 4115, 6172.5, 8230]);
    expect(fwk({ dochod: 7000, osob: 3, rata: 2800 })).toMatchObject({ powody: ['dochod'], razem: 112000, rataZwrotu: 560 }); // 40% dokładnie nie przekracza progu
    expect(fwk({ dochod: 10000, osob: 2, rata: 3500 }).ok).toBe(false);
    expect(fwk({ dochod: 10000, osob: 2, rata: 3500, bezrobotny: true })).toMatchObject({ ok: true, wsparcieMies: 3000, umorzenie: 39600 });
  });
});
describe('wzór: wniosek o restrukturyzację', () => {
  const p = PISMA['wniosek-o-restrukturyzacje-kredytu'];
  it('podstawa prawna zależy od kredytu', () => {
    const t = (d: object) => p.tresc({ ...domyslne(p), ...d }).map((a) => a.t).join('\n');
    expect(t({ rodzaj: 'hipoteczny' })).toContain('art. 33');
    expect(t({ rodzaj: 'gotowkowy' })).toContain('art. 75c');
    expect(t({ rodzaj: 'gotowkowy' })).not.toContain('art. 33');
    expect(t({ dochod: '6000', wydatki: '3500', raty: '3200' })).toMatch(/2[\s  ]?500/);
  });
});
