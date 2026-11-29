import { describe, expect, it } from 'vitest';
import { przebieg, ryczalt, STAWKI } from '../src/lib/kilometrowka';

describe('kilometrówka – rozporządzenie MI (Dz.U. 2023 poz. 5)', () => {
  it('stawki maksymalne: 0,89 / 1,15 / 0,69 / 0,42 zł', () => {
    expect(STAWKI).toEqual({ do900: 0.89, pow900: 1.15, motocykl: 0.69, motorower: 0.42 });
  });
  it('ryczałt: 1,15 zł × 700 km = 805 zł; 1,15 × 300 = 345 zł', () => {
    expect(ryczalt({ pojazd: 'pow900', limitKm: 700 }).kwota).toBe(805);
    expect(ryczalt({ pojazd: 'pow900', limitKm: 300 }).kwota).toBe(345);
  });
  it('2 dni urlopu: 805 × 20/22 = 731,82 zł', () => {
    expect(ryczalt({ pojazd: 'pow900', limitKm: 700, dniNieobecnosci: 2 }).kwota).toBe(731.82);
  });
  it('22 dni nieobecności – ryczałt 0 zł', () => {
    expect(ryczalt({ pojazd: 'do900', limitKm: 500, dniNieobecnosci: 22 }).kwota).toBe(0);
  });
  it('przebieg 1200 km × 1,15 = 1380 zł; stawka 1,50 zł – nadwyżka 420 zł opodatkowana', () => {
    expect(przebieg({ pojazd: 'pow900', km: 1200 }).kwota).toBe(1380);
    const w = przebieg({ pojazd: 'pow900', km: 1200, stawka: 1.5 });
    expect(w.kwota).toBe(1800);
    expect(w.zwolniona).toBe(1380);
    expect(w.opodatkowana).toBe(420);
  });
});
