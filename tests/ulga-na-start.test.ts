import { describe, expect, test } from 'vitest';
import { harmonogram, oszczednoscUlgi } from '../src/lib/ulga-na-start';

describe('ulga na start – harmonogram', () => {
  test('przykład z biznes.gov.pl: start 7.02.2025 → koniec 31.08.2025', () => {
    const h = harmonogram('2025-02-07');
    expect(h.pierwszyWliczony).toBe(false);
    expect(h.ulgaDo).toBe('2025-08-31');
    expect(h.prefOd).toBe('2025-09-01');
    expect(h.prefDo).toBe('2027-08-31');
    expect(h.mzpOd).toBe('2027-09-01');
    expect(h.zgloszenieDo).toBe('2025-02-14');
  });
  test('start 1. dnia miesiąca – miesiąc się wlicza', () => {
    const h = harmonogram('2027-01-01');
    expect(h.ulgaDo).toBe('2027-06-30');
    expect(h.prefOd).toBe('2027-07-01');
    expect(h.prefDo).toBe('2029-06-30');
    expect(h.miesiaceUlgi[0]).toEqual([2027, 1]);
  });
  test('przełom roku i luty', () => {
    const h = harmonogram('2026-08-31');
    expect(h.ulgaDo).toBe('2027-02-28');
    expect(h.miesiaceUlgi.map(([r, m]) => `${r}-${m}`)).toEqual(['2026-9', '2026-10', '2026-11', '2026-12', '2027-1', '2027-2']);
  });
  test('oszczędność: 6 miesięcy 2027 r. = 6 × 469,85 zł', () => {
    expect(oszczednoscUlgi('2027-01-01').razem).toBe(2819.1);
    expect(oszczednoscUlgi('2027-01-01', false).razem).toBe(2600.82);
  });
  test('oszczędność na przełomie lat 2026/2027', () => {
    // 4 miesiące 2026 × 456,18 + 2 miesiące 2027 × 469,85
    expect(oszczednoscUlgi('2026-08-31').razem).toBe(2764.42);
  });
});
