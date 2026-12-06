import { describe, expect, it } from 'vitest';
import { kwotaWspierajace, odKiedyWspierajace } from '../src/lib/swiadczenie-wspierajace';

describe('od kiedy świadczenie wspierające', () => {
  const baza = { wniosekWzon: '2026-03-10', decyzja: '2026-06-15', punkty: 85 };
  it('wniosek do ZUS w 3 miesiące – od miesiąca wniosku do WZON', () => {
    const r = odKiedyWspierajace({ ...baza, wniosekZus: '2026-07-20' });
    expect(r.termin).toBe('2026-09-15');
    expect(r.wTerminie).toBe(true);
    expect(r.start).toBe('2026-03');
    expect(r.zaleglych).toBe(5);
    expect(r.wyrownanie).toBe(5 * kwotaWspierajace(85));
    expect(r.utracone).toBe(0);
  });
  it('po terminie – od miesiąca wniosku do ZUS', () => {
    const r = odKiedyWspierajace({ ...baza, wniosekZus: '2026-09-16' });
    expect(r.wTerminie).toBe(false);
    expect(r.start).toBe('2026-09');
    expect(r.utracone).toBe(6);
    expect(r.strata).toBe(6 * kwotaWspierajace(85));
  });
});
