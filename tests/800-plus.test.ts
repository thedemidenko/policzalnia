import { describe, it, expect } from 'vitest';
import { plan800 } from '../src/lib/800-plus';

describe('800 plus', () => {
  it('wniosek do kwietnia – pełny okres, wypłata do 30 czerwca', () => {
    const p = plan800(2, 3);
    expect(p.termin).toBe('30 czerwca 2027');
    expect(p.suma).toBe(19200);
    expect(p.utracone).toBe(0);
  });
  it('wniosek w czerwcu – bez straty, wypłata do 31 sierpnia', () => {
    expect(plan800(1, 6).utracone).toBe(0);
  });
  it('wniosek w sierpniu – 2 miesiące przepadają', () => {
    const p = plan800(1, 8);
    expect(p.utracone).toBe(2);
    expect(p.strata).toBe(1600);
  });
});
