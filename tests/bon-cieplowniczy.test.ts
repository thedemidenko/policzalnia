import { describe, expect, it } from 'vitest';
import { BONY_2026, bon2026, pomocNaOgrzewanie } from '../src/lib/bon-cieplowniczy';
import { obliczDodatek } from '../src/lib/dodatek-mieszkaniowy';

describe('bon ciepłowniczy i pomoc na ogrzewanie', () => {
  it('tabela bonu za 2026 r. z poradnika (1 osoba)', () => {
    const w = (d: number) => BONY_2026.map((k) => bon2026(k, 1, d));
    expect(w(3272.69)).toEqual([1000, 2000, 3500]);
    expect(w(3500)).toEqual([772.69, 1772.69, 3272.69]);
    expect(w(4500)).toEqual([0, 772.69, 2272.69]);
    expect(w(6500)).toEqual([0, 0, 272.69]);
  });
  it('rodzina i najniższy bon 20 zł', () => {
    expect(bon2026(2000, 3, 2454.52)).toBe(2000);
    expect(bon2026(2000, 3, 2654.52)).toBe(1800);
    expect(bon2026(1000, 1, 4252.69)).toBe(20);
    expect(bon2026(1000, 1, 4252.7)).toBe(0);
  });
  it('progi pomocy w 2027 r.', () => {
    expect(pomocNaOgrzewanie(1, 2800, 'siec')).toMatchObject({ prog: 3561.42, nadwyzka: 0, zasilek: 'specjalny', gazZamrozony: false });
    expect(pomocNaOgrzewanie(1, 1010, 'gaz')).toMatchObject({ zasilek: 'celowy', gazZamrozony: true });
    expect(pomocNaOgrzewanie(2, 6000, 'opal')).toMatchObject({ prog: 2671.07, naOsobe: 3000, nadwyzka: 328.93 });
  });
  it('przykłady dodatku mieszkaniowego z poradnika', () => {
    const d = (osoby: number, dochod: number, powierzchnia: number, wydatki: number) => obliczDodatek({ osoby, dochod, powierzchnia, wydatki }).dodatek;
    expect(d(1, 2800, 38, 950)).toBe(455);
    expect(d(1, 3800, 38, 1000)).toBe(112.47);
    expect(d(2, 4800, 48, 1200)).toBe(424);
    expect(d(3, 6500, 55, 1400)).toBe(365.45);
  });
});
