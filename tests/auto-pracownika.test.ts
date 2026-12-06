import { describe, expect, it } from 'vitest';
import { bilansKilometrowki, kosztAutaSluzbowego } from '../src/lib/auto-pracownika';

describe('auto służbowe – koszt pracownika', () => {
  it('400 zł, 12%', () => {
    const r = kosztAutaSluzbowego({ male: false });
    expect(r.spoleczne).toBe(54.84);
    expect(r.zdrowotna).toBe(31.06);
    expect(r.pit).toBe(41.42);
    expect(r.razem).toBe(127.32);
  });
  it('250 zł, 32%', () => {
    expect(kosztAutaSluzbowego({ male: true, stawkaPit: 0.32 }).razem).toBe(r2(34.28 + 19.41 + 69.03));
  });
  it('część miesiąca i dopłata', () => {
    expect(kosztAutaSluzbowego({ male: false, dni: 15 }).wartosc).toBe(200);
    expect(kosztAutaSluzbowego({ male: false, doplata: 400 }).razem).toBe(0);
    expect(kosztAutaSluzbowego({ male: false, doplata: 100 }).przychod).toBe(300);
  });
});

function r2(n: number) { return Math.round(n * 100) / 100; }

describe('bilans kilometrówki', () => {
  const baza = { km: 400, sposob: 'przebieg' as const, pojazd: 'pow900' as const, spalanie: 7, cenaPaliwa: 6, zuzycie: 0.4 };
  it('przebieg 400 km', () => {
    const r = bilansKilometrowki(baza);
    expect(r.zwrot).toBe(460);
    expect(r.kosztKm).toBe(0.82);
    expect(r.koszt).toBe(328);
    expect(r.bilans).toBe(132);
  });
  it('ryczałt 300 km przy większym przebiegu – strata', () => {
    const r = bilansKilometrowki({ ...baza, sposob: 'ryczalt', limitKm: 300, km: 600 });
    expect(r.zwrot).toBe(345);
    expect(r.bilans).toBe(345 - 492);
  });
  it('stawka ponad maksimum – nadwyżka opodatkowana', () => {
    const r = bilansKilometrowki({ ...baza, stawka: 1.5 });
    expect(r.zwolniona).toBe(460);
    expect(r.naRekeZwrot).toBeGreaterThan(460);
    expect(r.naRekeZwrot).toBeLessThan(600);
  });
});
