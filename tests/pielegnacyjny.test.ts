import { describe, it, expect } from 'vitest';
import { pielegnacyjny2027 } from '../src/lib/pielegnacyjny';

describe('dodatek pielęgnacyjny 2027', () => {
  it('warianty wskaźnika', () => {
    expect(pielegnacyjny2027(103.48)).toBe(379.44);
    expect(pielegnacyjny2027(103.96)).toBe(381.2);
  });
});
