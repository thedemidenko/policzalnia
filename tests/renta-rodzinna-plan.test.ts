import { describe, it, expect } from 'vitest';
import { planRodziny, prawoOsoby, DODATEK_PIELEGNACYJNY, DODATEK_SIEROTY } from '../src/lib/renta-rodzinna';

const m = (s: string) => { const [y, mm] = s.split('-').map(Number); return y * 12 + mm - 1; };

describe('planRodziny', () => {
  it('wdowa 55 lat + dwoje dzieci: 95% dzielone na 3, potem 90% i 85%', () => {
    const w = planRodziny({ swiadczenie: 4000, smierc: '2026-10', wniosek: '2026-11', dzis: '2026-12', osoby: [
      { rola: 'malzonek', urodzenie: '1971-05' },
      { rola: 'dziecko', urodzenie: '2014-03' },
      { rola: 'dziecko', urodzenie: '2010-01', nauka: true },
    ] });
    expect(w.start).toBe('2026-10');
    expect(w.spozniony).toBe(false);
    expect(w.laczna).toBe(3800);
    expect(w.naOsobe).toBe(1266.67);
    expect(w.etapy.map((e) => [e.osoby, e.od, e.do])).toEqual([[3, '2026-10', '2030-03'], [2, '2030-04', '2035-01'], [1, '2035-02', null]]);
    expect(w.etapy[2].laczna).toBe(3400);
  });

  it('najniższa renta rodzinna i spóźniony wniosek', () => {
    const w = planRodziny({ swiadczenie: 1500, smierc: '2026-05', wniosek: '2026-09', dzis: '2026-12', osoby: [{ rola: 'malzonek', urodzenie: '1960-01' }] });
    expect(w.laczna).toBe(1978.49);
    expect(w.najnizsza).toBe(true);
    expect(w.start).toBe('2026-09');
    expect(w.utraconeMiesiace).toBe(4);
    expect(w.strata).toBe(7913.96);
  });

  it('dorabianie zmniejsza tylko część osoby z przychodem; dodatki bez podatku', () => {
    const w = planRodziny({ swiadczenie: 5000, smierc: '2025-01', wniosek: '2025-01', dzis: '2026-12', sierotaZupelna: true, osoby: [
      { rola: 'dziecko', urodzenie: '2004-06', nauka: true, przychod: 7000 },
      { rola: 'dziecko', urodzenie: '2012-06' },
    ] });
    const [a, b] = w.osoby;
    expect(w.naOsobe).toBe(2250);
    // III kw. 2026: 70% = 6521,90 zł, przekroczenie 478,10 < 841,05/2
    expect(a.dorabianie?.status).toBe('zmniejszone');
    expect(a.wyplata).toBe(2250 - 420.53);
    expect(b.wyplata).toBe(2250);
    expect(b.dodatekSieroty).toBe(DODATEK_SIEROTY);
    expect(b.netto).toBeCloseTo(2250 - 202.5 - Math.max(0, Math.round(2250 * 0.12) - 300) + DODATEK_SIEROTY, 2);
  });

  it('przychód ponad 130% zawiesza część i dodatki tej osoby', () => {
    const w = planRodziny({ swiadczenie: 5000, smierc: '2025-01', wniosek: '2025-01', dzis: '2026-12', osoby: [
      { rola: 'dziecko', urodzenie: '2004-06', nauka: true, przychod: 13000 }, { rola: 'dziecko', urodzenie: '2012-06' },
    ] });
    expect(w.osoby[0].wyplata).toBe(0);
    expect(w.osoby[1].wyplata).toBe(2250);
  });

  it('dodatek pielęgnacyjny od 75 lat', () => {
    const w = planRodziny({ swiadczenie: 3000, smierc: '2026-10', wniosek: '2026-10', dzis: '2026-12', osoby: [{ rola: 'malzonek', urodzenie: '1950-01' }] });
    expect(w.osoby[0].dodatekPiel).toBe(DODATEK_PIELEGNACYJNY);
  });
});

describe('prawoOsoby', () => {
  const S = m('2026-10');
  it('wdowa 40 lat bez dzieci – renta okresowa na rok', () => {
    const p = prawoOsoby({ rola: 'malzonek', urodzenie: '1986-01' }, S, []);
    expect(p.okresowa).toBe(true);
    expect(p.okresy).toEqual([[S, S + 11]]);
  });
  it('wdowa 47 lat bez dzieci – od 50. urodzin', () => {
    expect(prawoOsoby({ rola: 'malzonek', urodzenie: '1979-06' }, S, []).okresy).toEqual([[m('2029-06'), Infinity]]);
  });
  it('wdowa 38 lat z dzieckiem 10 lat – do 16 lat dziecka; 50 lat ponad 5 lat później – koniec', () => {
    const d = { rola: 'dziecko' as const, urodzenie: '2016-04' };
    expect(prawoOsoby({ rola: 'malzonek', urodzenie: '1988-01' }, S, [d]).okresy).toEqual([[S, m('2032-04')]]);
  });
  it('wdowa 42 lata z dzieckiem 13 lat uczącym się – przerwa i znów od 50 lat', () => {
    const d = { rola: 'dziecko' as const, urodzenie: '2013-03', nauka: true };
    expect(prawoOsoby({ rola: 'malzonek', urodzenie: '1984-02' }, S, [d]).okresy).toEqual([[S, m('2031-03')], [m('2034-02'), Infinity]]);
  });
  it('dziecko 17 lat bez nauki – brak prawa', () => {
    expect(prawoOsoby({ rola: 'dziecko', urodzenie: '2009-01' }, S, []).okresy).toEqual([]);
  });
});
