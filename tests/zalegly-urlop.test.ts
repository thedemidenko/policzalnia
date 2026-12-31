import { describe, expect, it } from 'vitest';
import { ostatniStart, terminyUrlopu } from '../src/lib/zalegly-urlop';
import { zakres } from '../src/lib/dni-robocze';
import { obliczEkwiwalent } from '../src/lib/ekwiwalent';

describe('zaległy urlop – terminy', () => {
  it('daty z tabeli w poradniku', () => {
    expect(terminyUrlopu(2026, '2027-01-04')).toEqual({ udzielenie: '2027-09-30', ostroznie: '2029-12-31', najpozniej: '2030-09-30', stan: 'w-terminie' });
    expect(terminyUrlopu(2023, '2027-01-04')).toEqual({ udzielenie: '2024-09-30', ostroznie: '2026-12-31', najpozniej: '2027-09-30', stan: 'niepewny' });
  });
  it('stan zmienia się dzień po terminie', () => {
    expect(terminyUrlopu(2026, '2026-12-31').stan).toBe('biezacy');
    expect(terminyUrlopu(2026, '2027-09-30').stan).toBe('w-terminie');
    expect(terminyUrlopu(2026, '2027-10-01').stan).toBe('po-terminie');
    expect(terminyUrlopu(2023, '2026-12-31').stan).toBe('po-terminie');
    expect(terminyUrlopu(2022, '2026-10-01').stan).toBe('przedawniony');
  });
  it('ostatni dzień rozpoczęcia: 30 września 2027 r. to czwartek', () => {
    expect(ostatniStart(1, '2027-09-30')).toBe('2027-09-30');
    expect(ostatniStart(12, '2027-09-30')).toBe('2027-09-15');
    for (const n of [3, 12, 26, 40]) expect(zakres(ostatniStart(n, '2027-09-30'), '2027-09-30').dniRobocze).toBe(n);
  });
  it('kwota z poradnika: 12 dni przy 8000 zł w 2027 r.', () => {
    const w = obliczEkwiwalent({ koniec: '2027-03-31', stale: 8000, tryb: 'dni', dni: 12 });
    expect(w.ekwiwalent).toBeCloseTo(4588.8, 2);
    expect(obliczEkwiwalent({ koniec: '2027-03-31', stale: 8000, tryb: 'dni', dni: 1 }).ekwiwalent).toBeCloseTo(382.4, 2);
  });
});
