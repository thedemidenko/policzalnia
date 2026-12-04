import { describe, it, expect } from 'vitest';
import { pccAuto } from '../src/lib/pcc-auto';

describe('PCC przy kupnie auta', () => {
  it('2% od wartości rynkowej, pełne złote', () => {
    expect(pccAuto({ wartosc: 25000, sprzedawca: 'osoba' }).podatek).toBe(500);
    expect(pccAuto({ wartosc: 18725.6, sprzedawca: 'osoba' }).podatek).toBe(375);
  });
  it('zwolnienia i wyłączenia', () => {
    expect(pccAuto({ wartosc: 3000, sprzedawca: 'osoba' }).powod).toBe('zwolnienie');
    expect(pccAuto({ wartosc: 3001, sprzedawca: 'osoba' }).podatek).toBe(60);
    // umowa sprzed 3.11.2026 – próg 1000 zł
    expect(pccAuto({ wartosc: 1001, sprzedawca: 'osoba', data: '2026-10-30' }).podatek).toBe(20);
    expect(pccAuto({ wartosc: 1001, sprzedawca: 'osoba', data: '2026-11-03' }).powod).toBe('zwolnienie');
    expect(pccAuto({ wartosc: 50000, sprzedawca: 'firma' }).podatek).toBe(0);
    expect(pccAuto({ wartosc: 50000, sprzedawca: 'osoba', zagranica: true }).powod).toBe('zagranica');
  });
  it('termin 14 dni, przesunięty na dzień roboczy', () => {
    // 10.12.2026 + 14 = 24.12.2026 (Wigilia, święto) → 28.12.2026 (poniedziałek)
    expect(pccAuto({ wartosc: 20000, sprzedawca: 'osoba', data: '2026-12-10' }).termin).toBe('2026-12-28');
  });
});
