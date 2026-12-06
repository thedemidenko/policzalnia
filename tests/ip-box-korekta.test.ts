import { describe, expect, it } from 'vitest';
import { korektaWstecz, ostatniDzienKorekty } from '../src/lib/ip-box';

describe('IP Box – korekta wstecz', () => {
  it('termin korekty', () => {
    expect(ostatniDzienKorekty(2020)).toBe('2026-12-31');
    expect(ostatniDzienKorekty(2025)).toBe('2031-12-31');
  });
  it('w grudniu 2026 da się jeszcze 2020, w 2027 już nie', () => {
    const lata = [2019, 2020, 2021].map((rok) => ({ rok, dochodIp: 200000 }));
    const a = korektaWstecz({ lata, stawkaZwykla: 0.19, dzis: '2026-12-06' });
    expect(a.wiersze.map((w) => w.mozliwa)).toEqual([false, true, true]);
    expect(a.razem).toBe(2 * 28000);
    expect(a.przepadlo).toBe(28000);
    const b = korektaWstecz({ lata, stawkaZwykla: 0.19, dzis: '2027-01-04' });
    expect(b.razem).toBe(28000);
  });
  it('nexus poniżej 1', () => {
    const r = korektaWstecz({ lata: [{ rok: 2024, dochodIp: 100000 }], stawkaZwykla: 0.19, nexus: 0.5, dzis: '2026-12-06' });
    expect(r.razem).toBe(7000);
  });
});
