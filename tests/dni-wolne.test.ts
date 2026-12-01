import { describe, it, expect } from 'vitest';
import { najlepsze, niedzieleHandlowe, listaSwiat, pracaWSwieto } from '../src/lib/dni-wolne';

describe('dni wolne', () => {
  it('święta 2027 – dwa w sobotę', () => {
    const s = listaSwiat(2027);
    expect(s.length).toBe(14);
    expect(s.filter((x) => x.sobota).map((x) => x.data)).toEqual(['2027-05-01', '2027-12-25']);
  });
  it('majówka 2027: 4 dni urlopu = 9 dni wolnego', () => {
    const m = najlepsze(2027, 4).find((o) => o.swieta.includes('Święto Konstytucji 3 Maja'))!;
    expect([m.od, m.do, m.dni, m.urlop]).toEqual(['2027-05-01', '2027-05-09', 9, 4]);
  });
  it('listopad 2027: 8 dni urlopu = 16 dni wolnego', () => {
    const m = najlepsze(2027, 8).find((o) => o.od === '2027-10-30')!;
    expect([m.do, m.dni]).toEqual(['2027-11-14', 16]);
  });
  it('święto w niedzielę nie tworzy mostu', () => {
    expect(najlepsze(2027, 3).some((o) => o.swieta.length === 1 && o.swieta[0] === 'Wniebowzięcie NMP')).toBe(false);
  });
  it('niedziele handlowe', () => {
    expect(niedzieleHandlowe(2027)).toEqual(['2027-01-31', '2027-03-21', '2027-04-25', '2027-06-27', '2027-08-29', '2027-12-05', '2027-12-12', '2027-12-19']);
    expect(niedzieleHandlowe(2026)).toEqual(['2026-01-25', '2026-03-29', '2026-04-26', '2026-06-28', '2026-08-30', '2026-12-06', '2026-12-13', '2026-12-20']);
  });
});

describe('praca w święto', () => {
  it('Wigilia 2027, 6000 zł, 8 godzin bez dnia wolnego', () => {
    const r = pracaWSwieto({ pensja: 6000, rok: 2027, miesiac: 12, godziny: 8, dzienWolny: false });
    expect(r.wymiar).toBe(168);
    expect(r.stawka).toBe(35.71);
    expect(r.brutto).toBe(571.36);
  });
  it('z dniem wolnym – nic ekstra', () => {
    expect(pracaWSwieto({ pensja: 6000, rok: 2027, miesiac: 12, godziny: 8, dzienWolny: true }).brutto).toBe(0);
  });
});
