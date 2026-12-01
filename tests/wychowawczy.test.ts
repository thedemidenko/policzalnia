import { describe, it, expect } from 'vitest';
import { podstawaWychowawczego, kapitalWychowawczego } from '../src/lib/wychowawczy';

describe('urlop wychowawczy – składki', () => {
  it('podstawa 2027: 60% prognozowanego, ograniczona pensją i 75% minimalnej', () => {
    expect(podstawaWychowawczego(2027, 9000)).toBe(6019.8);
    expect(podstawaWychowawczego(2027, 5000)).toBe(5000);
    expect(podstawaWychowawczego(2027, 3000)).toBe(3712.5);
  });
  it('kapitał za 36 miesięcy', () => {
    const k = kapitalWychowawczego(2027, 9000, 36);
    expect(k.urlop).toBe(Math.round(6019.8 * 0.1952 * 36 * 100) / 100);
    expect(k.roznica).toBeGreaterThan(0);
  });
});
