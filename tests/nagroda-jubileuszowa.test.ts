import { describe, it, expect } from 'vitest';
import { nagrodaJubileuszowa, nastepnyJubileusz, procentNagrody } from '../src/lib/nagroda-jubileuszowa';

describe('nagroda jubileuszowa', () => {
  it('skala', () => {
    expect(procentNagrody(20)).toBe(75);
    expect(procentNagrody(45)).toBe(400);
    expect(procentNagrody(21)).toBe(0);
  });
  it('20 lat przy 7000 zł', () => {
    expect(nagrodaJubileuszowa(7000, 75)).toEqual({ brutto: 5250, pit: 630, netto: 4620 });
  });
  it('następny jubileusz', () => {
    expect(nastepnyJubileusz(18, 6)).toEqual({ lata: 20, procent: 75, brakMiesiecy: 18, przyEmeryturze: false });
    expect(nastepnyJubileusz(20, 0)?.lata).toBe(25);
    expect(nastepnyJubileusz(39, 3)?.przyEmeryturze).toBe(true);
    expect(nastepnyJubileusz(45, 0)).toBe(null);
  });
});
