import { describe, it, expect } from 'vitest';
import { kosztRoczny, kara, STAWKI_RTV } from '../src/lib/abonament';

describe('abonament RTV 2027', () => {
  it('zniżki zgodne z rozporządzeniem (10% za rok)', () => {
    expect(Math.abs(STAWKI_RTV[2027].tv[12] - 12 * 34.5 * 0.9)).toBeLessThan(0.11);
    expect(Math.abs(STAWKI_RTV[2027].radio[12] - 12 * 10.8 * 0.9)).toBeLessThan(0.11);
  });
  it('koszt roczny', () => {
    expect(kosztRoczny(2027, 'tv', 1)).toBe(414);
    expect(kosztRoczny(2027, 'tv', 12)).toBe(372.6);
  });
  it('kara 30-krotność', () => {
    expect(kara(2027, 'tv')).toBe(1035);
    expect(kara(2027, 'radio')).toBe(324);
  });
});
