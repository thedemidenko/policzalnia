import { describe, it, expect } from 'vitest';
import { ocenPodwyzszenie } from '../src/lib/podwyzszenie-alimentow';
import { przelicz, OSTATNI } from '../src/lib/inflacja';

describe('podwyższenie alimentów', () => {
  it('inflacja od wyroku i domyślne żądanie', () => {
    const w = ocenPodwyzszenie({ obecne: 800, rok: 2021, mies: 6 });
    const p = przelicz({ kwota: 800, od: { rok: 2021, mies: 6 }, do: { rok: +OSTATNI.slice(0, 4), mies: +OSTATNI.slice(5, 7) } })!;
    expect(w.poInflacji).toBe(Math.round(p.wartosc * 100) / 100);
    expect(w.poInflacji).toBeGreaterThan(1000);
    expect(w.zadane % 10).toBe(0);
    expect(w.wps).toBe(Math.round((w.zadane - 800) * 12 * 100) / 100);
  });
  it('WPS z różnicy, wyrównanie, opłata od obniżenia', () => {
    const w = ocenPodwyzszenie({ obecne: 800, rok: 2024, mies: 1, zadane: 1200, miesiacyProcesu: 6 });
    expect(w.roznica).toBe(400);
    expect(w.wps).toBe(4800);
    expect(w.wyrownanie).toBe(2400);
    expect(w.oplataObnizenie).toBe(400);
  });
});
