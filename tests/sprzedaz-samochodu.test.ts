import { describe, expect, test } from 'vitest';
import { wolnyOd, sprzedazSamochodu } from '../src/lib/sprzedaz-samochodu';

describe('sprzedaż samochodu', () => {
  test('pół roku od końca miesiąca nabycia', () => {
    expect(wolnyOd('2024-02-15')).toBe('2024-09-01');
    expect(wolnyOd('2024-05-05')).toBe('2024-12-01');
    expect(wolnyOd('2026-07-31')).toBe('2027-02-01');
    expect(wolnyOd('2026-12-01')).toBe('2027-07-01');
  });
  test('sprzedaż z zyskiem przed terminem – 12%', () => {
    const w = sprzedazSamochodu({ dataZakupu: '2026-03-10', dataSprzedazy: '2026-08-20', cenaZakupu: 40000, cenaSprzedazy: 45000, naklady: 1500 });
    expect(w.opodatkowana).toBe(true);
    expect(w.dochod).toBe(3500);
    expect(w.podatek).toBe(420);
    expect(w.termin).toBe('2027-04-30');
    expect(w.pcc.podatek).toBe(900);
  });
  test('po terminie – bez podatku', () => {
    const w = sprzedazSamochodu({ dataZakupu: '2026-03-10', dataSprzedazy: '2026-10-01', cenaZakupu: 40000, cenaSprzedazy: 45000 });
    expect(w.opodatkowana).toBe(false);
    expect(w.podatek).toBe(0);
  });
  test('strata – dochód 0, ale sprzedaż opodatkowana (PIT-36)', () => {
    const w = sprzedazSamochodu({ dataZakupu: '2026-03-10', dataSprzedazy: '2026-05-01', cenaZakupu: 40000, cenaSprzedazy: 38000 });
    expect(w.opodatkowana).toBe(true);
    expect(w.strata).toBe(true);
    expect(w.podatek).toBe(0);
  });
  test('bez innych dochodów – kwota wolna', () => {
    const w = sprzedazSamochodu({ dataZakupu: '2026-03-10', dataSprzedazy: '2026-05-01', cenaZakupu: 20000, cenaSprzedazy: 30000, prog: 'brak' });
    expect(w.podatek).toBe(0);
    expect(sprzedazSamochodu({ dataZakupu: '2026-03-10', dataSprzedazy: '2026-05-01', cenaZakupu: 20000, cenaSprzedazy: 30000, prog: '32' }).podatek).toBe(3200);
  });
});
