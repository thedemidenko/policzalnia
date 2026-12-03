import { describe, expect, it } from 'vitest';
import { zwrotLiniowy } from '../src/lib/zwrot-prowizji';
import { oblicz } from '../src/lib/hipoteczny';
import { PISMA, domyslne } from '../src/lib/pisma';

describe('zwrot prowizji – metoda liniowa', () => {
  it('liczy po dniach', () => {
    const w = zwrotLiniowy(2500, '2024-01-01', '2028-12-31', '2026-01-01')!;
    expect(w.dniUmowy).toBe(1826); expect(w.dniSkrocenia).toBe(1095); expect(w.zwrot).toBe(1499.18);
  });
  it('odrzuca spłatę poza umową i brak danych', () => {
    expect(zwrotLiniowy(2500, '2024-01-01', '2028-12-31', '2029-01-01')).toBeNull();
    expect(zwrotLiniowy(2500, '2024-01-01', '2028-12-31', '2023-12-31')).toBeNull();
    expect(zwrotLiniowy(2500, '', '2028-12-31', '2026-01-01')).toBeNull();
    expect(zwrotLiniowy(0, '2024-01-01', '2028-12-31', '2026-01-01')).toBeNull();
  });
  it('pismo wpisuje kwotę i sumuje koszty', () => {
    const p = PISMA['wniosek-o-zwrot-prowizji'];
    const t = p.tresc({ ...domyslne(p), od: '2024-01-01', koniec: '2028-12-31', splata: '2026-01-01', prow: '2000', ubez: '500' }).map((a) => a.t).join('\n');
    expect(t).toMatch(/1\s?499,18/); expect(t).toContain('1826'); expect(t).not.toMatch(/undefined|NaN/);
  });
});
describe('raty równe i malejące – liczby z poradnika', () => {
  it('400 000 zł, 25 lat, 6%', () => {
    const f = (raty: 'rowne' | 'malejace') => oblicz({ kwota: 400000, lata: 25, raty, typ: 'zmienne', wskaznik: 6, marza: 0 });
    expect(f('rowne').pierwszaRata).toBe(2577.21); expect(f('malejace').pierwszaRata).toBe(3333.33);
    expect(Math.round(f('rowne').odsetki - f('malejace').odsetki)).toBe(72159);
  });
});
