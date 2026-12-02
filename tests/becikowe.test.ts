import { describe, it, expect } from 'vitest';
import { becikowe, rokDochodu } from '../src/lib/becikowe';

describe('becikowe', () => {
  it('próg 1922 zł na osobę', () => {
    expect(becikowe({ osoby: 3, dochod: 5766, opieka10: true }).zapomoga).toBe(1000);
    expect(becikowe({ osoby: 3, dochod: 5767, opieka10: true }).zapomoga).toBe(0);
  });
  it('brak opieki od 10. tygodnia – nic', () => {
    expect(becikowe({ osoby: 3, dochod: 3000, opieka10: false }).razem).toBe(0);
  });
  it('niski dochód – także dodatek do zasiłku rodzinnego', () => {
    expect(becikowe({ osoby: 4, dochod: 2600, opieka10: true }).razem).toBe(2000);
  });
  it('rok dochodu', () => {
    expect(rokDochodu(2027, 5)).toBe(2025);
    expect(rokDochodu(2027, 11)).toBe(2026);
  });
});
