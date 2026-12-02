import { describe, it, expect } from 'vitest';
import { odpisPodstawowy, swiadczenieUrlopowe } from '../src/lib/swiadczenie-urlopowe';

describe('świadczenie urlopowe', () => {
  it('odpis podstawowy', () => {
    expect(odpisPodstawowy(2025)).toBe(2723.4);
    expect(odpisPodstawowy(2026)).toBe(2943.23);
    expect(odpisPodstawowy(2026, 'szczegolne')).toBe(3924.3);
    expect(odpisPodstawowy(2026, 'mlodociany1')).toBe(392.43);
    expect(odpisPodstawowy(2027)).toBe(null);
  });
  it('pół etatu i netto', () => {
    const s = swiadczenieUrlopowe(2026, 0.5)!;
    expect(s.brutto).toBe(1471.62);
    expect(s.pit).toBe(177);
    expect(s.netto).toBe(1294.62);
  });
});
