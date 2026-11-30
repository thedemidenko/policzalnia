import { describe, expect, it } from 'vitest';
import { autoWFirmie } from '../src/lib/auto-firma';

describe('samochód w firmie – limit amortyzacji, 75% eksploatacji, VAT 50%', () => {
  it('spalinowy za 150 000 zł netto, użytek mieszany', () => {
    const w = autoWFirmie({ cena: 150000, naped: 'spalinowy', uzytek: 'mieszany', eksploatacja: 20000, stawka: 0.21 });
    expect(w.vatZakup).toBe(17250);
    expect(w.wartosc).toBe(167250); // 150 000 + 50% VAT
    expect(w.odpis).toBe(33450);
    expect(w.odpisKoszt).toBe(20000); // 100 000 × 20%
    expect(w.odpisPoza).toBe(13450);
    expect(w.eksplKoszt).toBe(16725); // (20 000 + 2300) × 75%
    expect(w.oszczednosc).toBe(Math.round(36725 * 0.21));
  });
  it('tylko do firmy: 100% VAT i 100% eksploatacji; elektryk w limicie 225 000 zł', () => {
    const w = autoWFirmie({ cena: 200000, naped: 'elektryczny', uzytek: 'firma', eksploatacja: 10000, stawka: 0.12 });
    expect(w.vatZakup).toBe(46000);
    expect(w.wartosc).toBe(200000);
    expect(w.odpisKoszt).toBe(40000);
    expect(w.eksplKoszt).toBe(10000);
  });
  it('ciężarowy N1 – bez limitu i z pełnym VAT', () => {
    const w = autoWFirmie({ cena: 180000, naped: 'ciezarowy', uzytek: 'mieszany', eksploatacja: 0, stawka: 0.12 });
    expect(w.odpisKoszt).toBe(36000);
    expect(w.vatZakup).toBe(41400);
  });
});
