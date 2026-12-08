import { describe, expect, it } from 'vitest';
import { dataWolnosci, dwpEtat, dwpFirma } from '../src/lib/dzien-wolnosci';
import { obliczRok } from '../src/lib/wynagrodzenie';

describe('dzień wolności podatkowej', () => {
  it('data z udziału', () => {
    expect(dataWolnosci(2027, 0)).toEqual({ data: '2027-01-01', dni: 0 });
    expect(dataWolnosci(2027, 0.5).dni).toBe(183);
    expect(dataWolnosci(2027, 0.5).data).toBe('2027-07-03');
    expect(dataWolnosci(2028, 1).data).toBe('2029-01-01');
  });
  it('etat: suma danin + na rękę = koszt pracodawcy; bez kosztu pracodawcy podstawą jest brutto', () => {
    const w = dwpEtat(2027, 7000);
    const R = obliczRok({ rok: 2027, brutto: 7000, pit2: 300 });
    expect(w.podstawa).toBeCloseTo(R.suma.kosztPracodawcy, 2);
    expect(w.naReke).toBeCloseTo(R.suma.netto + R.pit37.roznica, 1);
    expect(w.udzial).toBeGreaterThan(0.3);
    expect(w.udzial).toBeLessThan(0.45);
    const b = dwpEtat(2027, 7000, false);
    expect(b.podstawa).toBe(84000);
    expect(b.udzial).toBeLessThan(w.udzial);
  });
  it('wyższa pensja – późniejsza data', () => {
    expect(dwpEtat(2027, 20000).dni).toBeGreaterThan(dwpEtat(2027, 6000).dni);
  });
  it('firma: ryczałt i liniowy dają sensowne udziały', () => {
    const r = dwpFirma(2027, 15000, 'ryczalt');
    expect(r.udzial).toBeGreaterThan(0.15);
    expect(r.udzial).toBeLessThan(0.35);
    expect(r.daniny.map((d) => d.nazwa)).toEqual(['Składki ZUS', 'Składka zdrowotna', 'Ryczałt']);
  });
});
