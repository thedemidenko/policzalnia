import { describe, it, expect } from 'vitest';
import { zasilekPogrzebowy } from '../src/lib/zasilek-pogrzebowy';

describe('zasiłek pogrzebowy', () => {
  it('rodzina – pełne 7000 zł niezależnie od kosztów', () => {
    expect(zasilekPogrzebowy({ dataSmierci: '2027-02-10', rodzina: true, koszty: 5000 }).zasilek).toBe(7000);
  });
  it('zgon przed 2026 – 4000 zł', () => {
    expect(zasilekPogrzebowy({ dataSmierci: '2025-12-31', rodzina: true, koszty: 9000 }).zasilek).toBe(4000);
  });
  it('inna osoba – koszty, najwyżej 7000 zł', () => {
    expect(zasilekPogrzebowy({ dataSmierci: '2027-02-10', rodzina: false, koszty: 5000 }).zasilek).toBe(5000);
    expect(zasilekPogrzebowy({ dataSmierci: '2027-02-10', rodzina: false, koszty: 9000 }).zasilek).toBe(7000);
  });
  it('podział proporcjonalny', () => {
    expect(zasilekPogrzebowy({ dataSmierci: '2027-02-10', rodzina: true, koszty: 6000, kosztyInnych: 4000 }).zasilek).toBe(4200);
  });
});
