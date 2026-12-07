import { describe, it, expect } from 'vitest';
import { ostatnie3, parsujMiesiace, stawkaZmiennych, wynagrodzenieUrlopowe } from '../src/lib/urlopowe';

describe('wynagrodzenie urlopowe', () => {
  it('pensja stała + zmienne z 3 miesięcy, podzielnik = godziny faktycznie przepracowane', () => {
    const w = wynagrodzenieUrlopowe({
      stale: 6000, wymiar: 168, godzinyUrlopu: 40, zmienneZaPrace: 800,
      miesiace: [{ kwota: 1200, godziny: 180 }, { kwota: 900, godziny: 170 }, { kwota: 1500, godziny: 176 }],
    });
    expect(w.suma).toBe(3600);
    expect(w.godziny).toBe(526);
    expect(w.naGodzine).toBeCloseTo(3600 / 526, 10);
    expect(w.zmienneZaUrlop).toBe(273.76);
    expect(w.staleZaUrlop).toBe(1428.57);
    expect(w.zaUrlop).toBe(1702.33);
    expect(w.miesiac).toBe(7073.76);
  });
  it('przykład z nadgodzinami w podzielniku (509,12 zł / 551 h)', () => {
    expect(stawkaZmiennych([{ kwota: 509.12, godziny: 551 }]).naGodzine).toBeCloseTo(0.924, 3);
  });
  it('stawka godzinowa – aktualna stawka (§ 10) + inne zmienne', () => {
    const w = wynagrodzenieUrlopowe({
      stale: 0, wymiar: 168, godzinyUrlopu: 16, stawkaGodzinowa: 35,
      miesiace: [{ kwota: 300, godziny: 160 }, { kwota: 0, godziny: 168 }, { kwota: 450, godziny: 176 }],
    });
    expect(w.zasadniczeZaUrlop).toBe(560);
    expect(w.zmienneZaUrlop).toBe(23.81);
    expect(w.zaUrlop).toBe(583.81);
    expect(w.zasadniczeZaPrace).toBe(5320);
    expect(w.miesiac).toBe(5903.81);
  });
  it('parsowanie miesięcy i wahania', () => {
    const p = parsujMiesiace('wrzesień 1 250,50 zł 176 h\n1200 180\n\nlistopad; 900; 168\nzła\n500 0');
    expect(p.miesiace.map((m) => [m.nazwa, m.kwota, m.godziny])).toEqual([['wrzesień', 1250.5, 176], [undefined, 1200, 180], ['listopad', 900, 168]]);
    expect(p.bledy).toEqual([5, 6]);
    const s = stawkaZmiennych([{ kwota: 100, godziny: 100 }, { kwota: 300, godziny: 100 }]);
    expect(s.wahanie).toBe(1);
    expect(ostatnie3([1, 2, 3, 4, 5].map((k) => ({ kwota: k, godziny: 1 }))).map((m) => m.kwota)).toEqual([3, 4, 5]);
  });
});
