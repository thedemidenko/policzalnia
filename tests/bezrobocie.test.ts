import { describe, it, expect } from 'vitest';
import { planBezrobocia } from '../src/lib/bezrobocie';

const baza = { koniec: '2026-12-31', okres365: true, staz20: false, dluzszy: false } as const;
describe('planBezrobocia', () => {
  it('wypowiedzenie pracodawcy – zasiłek od rejestracji, 180 dni', () => {
    const p = planBezrobocia({ ...baza, sposob: 'pracodawca' });
    expect(p.rejestracja).toBe('2027-01-01');
    expect(p.zasilekOd).toBe('2027-01-01');
    expect(p.dniPlatne).toBe(180);
    expect(p.zdrowotneDo).toBe('2027-01-30');
    expect(p.netto90).toBe(1623.35);
  });
  it('porozumienie – po 90 dniach, 90 dni płatnych', () => {
    const p = planBezrobocia({ ...baza, sposob: 'porozumienie', rejestracja: '2027-01-05' });
    expect(p.zasilekOd).toBe('2027-04-05');
    expect(p.dniPlatne).toBe(90);
  });
  it('własne wypowiedzenie i dyscyplinarka – bez zasiłku', () => {
    expect(planBezrobocia({ ...baza, sposob: 'wlasne' }).prawo).toBe(false);
    expect(planBezrobocia({ ...baza, sposob: 'dyscyplinarka' }).sumaNetto).toBe(0);
    expect(planBezrobocia({ ...baza, sposob: 'wlasnePrzeprowadzka' }).prawo).toBe(true);
  });
  it('brak 365 dni', () => {
    expect(planBezrobocia({ ...baza, sposob: 'pracodawca', okres365: false }).prawo).toBe(false);
  });
});
