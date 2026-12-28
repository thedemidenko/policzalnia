import { describe, expect, it } from 'vitest';
import { KWOTY_BAZOWE, SAMORZAD_2026, nettoMundur, podwyzka } from '../src/lib/budzetowka';
import { placaMinimalna } from '../src/lib/wynagrodzenie';
describe('podwyżki w budżetówce 2027', () => {
  it('kwoty bazowe rosną o 3%', () => { for (const k of ['cywilna', 'mundur', 'sluzbaCelna', 'kierownicze'] as const) expect(KWOTY_BAZOWE[k][2027]).toBeCloseTo(KWOTY_BAZOWE[k][2026] * 1.03, 1); });
  it('3% od pensji i wyrównanie za 3 miesiące', () => { expect(podwyzka(6000, 'cywilna')).toMatchObject({ po: 6180, roznica: 180, wyrownanie: 540, pewne: true }); });
  it('w 2027 r. siedem kategorii samorządowych jest poniżej płacy minimalnej', () => {
    expect(SAMORZAD_2026).toHaveLength(20); expect(SAMORZAD_2026.filter((x) => x < placaMinimalna(2027))).toHaveLength(7);
  });
  it('pensja poniżej minimalnej rośnie co najmniej do 4950 zł', () => { expect(podwyzka(4806, 'samorzad')).toMatchObject({ po: 4950.18, ponizejMinimalnej: true, pewne: false }); expect(podwyzka(4700, 'samorzad').po).toBe(4950); });
  it('mundurowi bez składek społecznych', () => { expect(nettoMundur(6500)).toBe(5465); expect(podwyzka(6500, 'mundur')).toMatchObject({ po: 6695, nettoTeraz: 5465, nettoPo: 5619.45 }); });
});
