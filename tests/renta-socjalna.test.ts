import { describe, it, expect } from 'vitest';
import { rentaSocjalna2027, dorabianie } from '../src/lib/renta-socjalna';

describe('renta socjalna', () => {
  it('2027 = najniższa renta po waloryzacji', () => {
    expect(rentaSocjalna2027(103.48)).toBe(2047.34);
  });
  it('dorabianie – progi 70% i 130%', () => {
    expect(dorabianie(5000).status).toBe('pelna');
    expect(dorabianie(7000).renta).toBe(Math.round((1978.49 - (7000 - 6521.91)) * 100) / 100);
    expect(dorabianie(10000).renta).toBe(Math.round((1978.49 - 989.41) * 100) / 100);
    expect(dorabianie(12500).status).toBe('zawieszona');
  });
});
