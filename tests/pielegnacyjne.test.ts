import { describe, it, expect } from 'vitest';
import { pielegnacyjne, waloryzuj } from '../src/lib/pielegnacyjne';

describe('świadczenie pielęgnacyjne', () => {
  it('2027 – 3488 zł, +100% na drugie dziecko', () => {
    expect(pielegnacyjne(2027, 1).miesiecznie).toBe(3488);
    expect(pielegnacyjne(2027, 2).miesiecznie).toBe(6976);
  });
  it('waloryzacja wzrostem płacy minimalnej daje kwotę z obwieszczenia', () => {
    expect(waloryzuj(3386, 4950, 4806)).toBe(3488);
  });
});
