import { describe, expect, test } from 'vitest';
import { mama4plus } from '../src/lib/mama-4-plus';

const baza = { rola: 'matka' as const, wiek: 62, dzieci: 5, lataWPolsce: 40, swiadczenie: 0, inne: 0, minimalna: 1978.49 };

describe('Mama 4 plus (rodzicielskie świadczenie uzupełniające)', () => {
  test('bez emerytury – pełna najniższa emerytura, ok. 1800 zł na rękę', () => {
    const w = mama4plus(baza);
    expect(w.spelnia).toBe(true);
    expect(w.kwota).toBe(1978.49);
    expect(w.razemNetto).toBe(1800.43);
    expect(w.ryzyko).toBe('niskie');
  });

  test('niska emerytura – dopełnienie do najniższej (art. 7 ust. 2)', () => {
    const w = mama4plus({ ...baza, swiadczenie: 1200 });
    expect(w.kwota).toBe(778.49);
    expect(w.razemBrutto).toBe(1978.49);
  });

  test('emerytura równa najniższej lub wyższa – brak prawa (art. 3 ust. 9)', () => {
    const w = mama4plus({ ...baza, swiadczenie: 1978.49 });
    expect(w.spelnia).toBe(false);
    expect(w.kwota).toBe(0);
  });

  test('warunki: wiek 60/65, 4 dzieci, 10 lat w Polsce, ojciec tylko w szczególnych sytuacjach', () => {
    expect(mama4plus({ ...baza, wiek: 59 }).spelnia).toBe(false);
    expect(mama4plus({ ...baza, dzieci: 3 }).spelnia).toBe(false);
    expect(mama4plus({ ...baza, lataWPolsce: 9 }).spelnia).toBe(false);
    expect(mama4plus({ ...baza, rola: 'ojciec', wiek: 64, ojciecWarunek: true }).spelnia).toBe(false);
    expect(mama4plus({ ...baza, rola: 'ojciec', wiek: 65, ojciecWarunek: false }).spelnia).toBe(false);
    expect(mama4plus({ ...baza, rola: 'ojciec', wiek: 65, ojciecWarunek: true }).spelnia).toBe(true);
  });

  test('inne dochody powyżej najniższej emerytury netto – wysokie ryzyko odmowy (NSA III OSK 219/25)', () => {
    expect(mama4plus({ ...baza, swiadczenie: 1000, inne: 900 }).ryzyko).toBe('wysokie');
    expect(mama4plus({ ...baza, swiadczenie: 1000, inne: 300 }).ryzyko).toBe('niskie');
  });
});
