import { describe, expect, it } from 'vitest';
import { godzinyNocneZmiany, obliczDodatekNocny, rokNocny, stawkaNocna } from '../src/lib/dodatek-nocny';

describe('stawka za godzinę nocną – 20% płacy minimalnej ÷ wymiar miesiąca', () => {
  it('2026: styczeń 6,01 zł, marzec 5,46 zł, lipiec 5,22 zł (jak infor.pl)', () => {
    expect([1, 3, 7].map((m) => stawkaNocna(2026, m))).toEqual([6.01, 5.46, 5.22]);
  });
  it('2027: styczeń 6,51, luty 6,19, marzec 5,63, maj 6,88, październik 5,89 (jak pit.pl)', () => {
    expect([1, 2, 3, 5, 10, 11, 12].map((m) => stawkaNocna(2027, m))).toEqual([6.51, 6.19, 5.63, 6.88, 5.89, 6.19, 5.89]);
  });
  it('wyższy procent z regulaminu', () => expect(stawkaNocna(2027, 3, 30)).toBe(8.44));
});

describe('godziny nocne zmiany', () => {
  it('zmiana 22–6 przy porze 22–6: 8 h nocnych', () => expect(godzinyNocneZmiany('22:00', '06:00', 22)).toEqual({ nocne: 8, zmiana: 8 }));
  it('zmiana 18–6 przy porze 21–5: 8 h z 12', () => expect(godzinyNocneZmiany('18:00', '06:00', 21)).toEqual({ nocne: 8, zmiana: 12 }));
  it('zmiana 14–22 przy porze 22–6: 0 h; przy 21–5: 1 h', () => {
    expect(godzinyNocneZmiany('14:00', '22:00', 22).nocne).toBe(0);
    expect(godzinyNocneZmiany('14:00', '22:00', 21).nocne).toBe(1);
  });
  it('zmiana poranna 5–13 przy porze 23–7: 2 h', () => expect(godzinyNocneZmiany('05:00', '13:00', 23).nocne).toBe(2));
  it('zmiana 19:30–7:30 przy porze 22–6: 8 h', () => expect(godzinyNocneZmiany('19:30', '07:30', 22).nocne).toBe(8));
});

describe('kwota dodatku', () => {
  it('80 godzin w maju 2027: 80 × 6,88 = 550,40 zł', () => {
    expect(obliczDodatekNocny({ rok: 2027, miesiac: 5, godzinyNocne: 80 }).dodatek).toBe(550.4);
  });
  it('na rękę: dodatek idzie ze składkami i podatkiem – ok. 68% brutto (375,20 zł z 550,40 zł)', () => {
    const w = obliczDodatekNocny({ rok: 2027, miesiac: 5, godzinyNocne: 80, pensja: 6000 });
    expect(w.netto).toBe(375.2);
  });
  it('rok przy 80 h co miesiąc – 12 pozycji, maj najwyższy', () => {
    const r = rokNocny(2027, 80);
    expect(r).toHaveLength(12);
    expect(Math.max(...r.map((m) => m.dodatek))).toBe(550.4);
  });
});
