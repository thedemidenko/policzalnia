import { describe, expect, test } from 'vitest';
import { wskaznikRoczny, waloryzacjaRoczna, waloryzacjaMiesiac, waloryzacjaNarastajaco } from '../src/lib/waloryzacja-czynszu';

describe('waloryzacja czynszu', () => {
  test('wskaźniki średnioroczne GUS', () => {
    expect(wskaznikRoczny(2022)).toEqual({ proc: 14.4, szacunek: false });
    expect(wskaznikRoczny(2025)).toEqual({ proc: 3.6, szacunek: false });
  });
  test('szacunek za 2026 zgodny ze wskaźnikiem narastającym GUS (I–XI: 103,0)', () => {
    expect(wskaznikRoczny(2026)).toEqual({ proc: 3, szacunek: true });
  });
  test('jedna waloryzacja – 3000 zł o inflację za 2025', () => {
    const w = waloryzacjaRoczna(3000, 2025, 2026)!;
    expect(w.po).toBe(3108);
    expect(w.podwyzka).toBe(108);
    expect(w.kroki).toHaveLength(1);
  });
  test('kilka lat z rzędu – łańcuch, zaokrąglenie do groszy co rok', () => {
    const w = waloryzacjaRoczna(2500, 2021, 2024)!;
    expect(w.kroki.map((k) => k.po)).toEqual([2627.5, 3005.86, 3348.53]);
  });
  test('rok podwyżki nie późniejszy niż ustalenia → brak wyniku', () => {
    expect(waloryzacjaRoczna(3000, 2025, 2025)).toBeNull();
  });
  test('deflacja – bez obniżki albo z obniżką', () => {
    // 2003: średnioroczna inflacja 0,8%; miesiące z ujemnym r/r – sprawdzamy samą logikę na wskaźniku miesięcznym
    const a = waloryzacjaMiesiac(1000, 2015, 6, true)!, b = waloryzacjaMiesiac(1000, 2015, 6, false)!;
    expect(a.po).toBe(1000);
    expect(b.po).toBeLessThan(1000);
  });
  test('narastająco od dnia umowy rośnie z inflacją', () => {
    const w = waloryzacjaNarastajaco(2500, 2021, 1)!;
    expect(w.po).toBeGreaterThan(3500);
  });
});
