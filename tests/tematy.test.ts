import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { TEMATY } from '../src/data/tematy';

const poradniki = readdirSync('src/content/poradniki').filter((f) => f.endsWith('.md')).map((f) => ({
  slug: f.replace(/\.md$/, ''), draft: /^draft: *true/m.test(readFileSync(`src/content/poradniki/${f}`, 'utf8')),
}));
const slugi = new Set(poradniki.map((p) => p.slug));

describe('tematy poradników', () => {
  it('każdy opublikowany poradnik ma dokładnie jeden temat', () => {
    for (const p of poradniki.filter((x) => !x.draft)) {
      expect(TEMATY.filter((t) => t.poradniki.includes(p.slug)).length, p.slug).toBe(1);
    }
  });
  it('tematy wskazują tylko istniejące poradniki', () => {
    for (const t of TEMATY) for (const s of t.poradniki) expect(slugi.has(s), `${t.slug}: ${s}`).toBe(true);
  });
  it('slugi tematów są unikalne, meta w limitach', () => {
    expect(new Set(TEMATY.map((t) => t.slug)).size).toBe(TEMATY.length);
    for (const t of TEMATY) {
      expect(t.meta_title.length, t.slug).toBeLessThanOrEqual(65);
      expect(t.meta_title.endsWith(' | Policzalnia'), t.slug).toBe(true);
      expect(t.meta_description.length, t.slug).toBeLessThanOrEqual(160);
    }
  });
});
