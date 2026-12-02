import { describe, it, expect } from 'vitest';
import { swiadczenieFA, terminFA } from '../src/lib/fundusz-alimentacyjny';

describe('fundusz alimentacyjny', () => {
  it('pełne świadczenie do kryterium, max 1000 zł', () => {
    expect(swiadczenieFA(800, 1600).kwota).toBe(800);
    expect(swiadczenieFA(1500, 1665).kwota).toBe(1000);
  });
  it('złotówka za złotówkę', () => {
    expect(swiadczenieFA(800, 1865).kwota).toBe(600);
  });
  it('poniżej 100 zł – nie przysługuje', () => {
    expect(swiadczenieFA(800, 2600).kwota).toBe(0);
    expect(swiadczenieFA(800, 2365).kwota).toBe(100);
  });
  it('terminy', () => {
    expect(terminFA(8)).toEqual({ od: 10, wyplata: '31 października', stracone: 0 });
    expect(terminFA(11)).toEqual({ od: 11, wyplata: '31 stycznia', stracone: 1 });
    expect(terminFA(1).stracone).toBe(3);
  });
});
