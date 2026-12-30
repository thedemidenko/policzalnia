import { describe, expect, it } from 'vitest';
import { limitDyspozycji, podzialKonta, terminSDZ2 } from '../src/lib/konto-po-smierci';

describe('konto bankowe po śmierci', () => {
  it('limit: 20 × płaca z miesiąca przed śmiercią', () => {
    expect(limitDyspozycji('2026-12-30')).toEqual({ limit: 191943.4, miesiac: '2026-11', pewny: true });
    expect(limitDyspozycji('2026-11-01')).toEqual({ limit: 188100.8, miesiac: '2026-10', pewny: true });
    expect(limitDyspozycji('2026-01-31')).toEqual({ limit: 191658.2, miesiac: '2025-12', pewny: true });
  });
  it('nieznany jeszcze miesiąc: ostatnia kwota jako przybliżenie, dawny: brak danych', () => {
    expect(limitDyspozycji('2027-01-05')).toEqual({ limit: 191943.4, miesiac: '2026-11', pewny: false });
    expect(limitDyspozycji('2025-12-31')).toBeNull();
  });
  it('podział: pogrzeb, dyspozycja, spadek', () => {
    expect(podzialKonta({ saldo: 80000, pogrzeb: 12000, dyspozycja: 50000, limit: 191943.4 })).toEqual({ pogrzeb: 12000, dyspozycja: 50000, spadek: 18000, obcieta: false });
    expect(podzialKonta({ saldo: 8000, pogrzeb: 12000, dyspozycja: 50000, limit: 191943.4 })).toEqual({ pogrzeb: 8000, dyspozycja: 0, spadek: 0, obcieta: false });
    expect(podzialKonta({ saldo: 300000, pogrzeb: 0, dyspozycja: 250000, limit: 191943.4 })).toMatchObject({ dyspozycja: 191943.4, obcieta: true });
  });
  it('SD-Z2 przy dyspozycji: 6 miesięcy od śmierci', () => {
    expect(terminSDZ2('2026-12-30')).toBe('2027-06-30');
    expect(terminSDZ2('2026-08-31')).toBe('2027-02-28');
  });
});
