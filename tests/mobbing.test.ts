import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { minimumMobbing, ocenMobbing } from '../src/lib/mobbing';
const md = readFileSync('src/content/poradniki/mobbing.md', 'utf8');
const b = { umowa: 'praca' as const, co: 'nekanie' as const, czesto: 'stale' as const, ostatnio: '2027-01-10' };
describe('mobbing', () => {
  it('minimum: sześć płac minimalnych, zgodnie z poradnikami', () => {
    expect(minimumMobbing(2026)).toBe(28836);
    expect(minimumMobbing(2027)).toBe(29700);
    for (const k of ['28 836 zł', '29 700 zł']) expect(md).toContain(k);
    expect(readFileSync('src/content/poradniki/placa-minimalna.md', 'utf8')).toContain('| 29 700 zł (6 płac minimalnych) |');
  });
  it('nowe przepisy od 5 listopada 2026 r. według ostatniego zdarzenia', () => {
    expect(ocenMobbing({ ...b, ostatnio: '2026-11-04' })).toMatchObject({ nowe: false, minimum: null });
    expect(ocenMobbing({ ...b, ostatnio: '2026-11-05' })).toMatchObject({ nowe: true, minimum: 28836 });
    expect(ocenMobbing(b)).toMatchObject({ ocena: 'prawdopodobne', nowe: true, minimum: 29700 });
  });
  it('jedno zdarzenie, rzeczowa krytyka i zlecenie to nie mobbing z Kodeksu pracy', () => {
    expect(ocenMobbing({ ...b, czesto: 'raz' })).toMatchObject({ ocena: 'incydent', minimum: null });
    expect(ocenMobbing({ ...b, co: 'krytyka' })).toMatchObject({ ocena: 'krytyka', minimum: null });
    expect(ocenMobbing({ ...b, umowa: 'inna' })).toMatchObject({ ocena: 'poza-kodeksem', minimum: null });
    expect(ocenMobbing({ ...b, co: 'utrudnianie', czesto: 'kilka' }).ocena).toBe('mozliwe');
  });
});
