import { describe, expect, it } from 'vitest';
import { dniOkolicznosciowe as d } from '../src/lib/urlop-okolicznosciowy';

describe('urlop okolicznościowy (§ 15)', () => {
  it('ślub: własny 2 dni, dziecka 1, rodzeństwa 0', () => {
    expect([d('slub'), d('slub', 'dziecko'), d('slub', 'rodzenstwo')]).toEqual([2, 1, 0]);
  });
  it('narodziny własnego dziecka 2 dni', () => expect(d('dziecko')).toBe(2));
  it('pogrzeb najbliższych 2 dni', () => {
    for (const o of ['malzonek', 'dziecko', 'rodzic', 'ojczym'] as const) expect(d('pogrzeb', o)).toBe(2);
  });
  it('pogrzeb rodzeństwa, teściów i dziadków 1 dzień', () => {
    for (const o of ['rodzenstwo', 'tesciowie', 'dziadkowie'] as const) expect(d('pogrzeb', o)).toBe(1);
  });
  it('dalsza rodzina i partner: 0, chyba że na utrzymaniu lub pod opieką', () => {
    for (const o of ['szwagier', 'wujek', 'dziadkowie-malzonka', 'wnuk', 'partner'] as const) {
      expect(d('pogrzeb', o)).toBe(0);
      expect(d('pogrzeb', o, true)).toBe(1);
    }
  });
  it('opieka nie skraca 2 dni i nie działa przy ślubie', () => {
    expect(d('pogrzeb', 'rodzic', true)).toBe(2);
    expect(d('slub', 'wnuk', true)).toBe(0);
  });
});
