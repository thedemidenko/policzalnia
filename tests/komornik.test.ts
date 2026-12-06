import { describe, it, expect } from 'vitest';
import { komornik, terminTygodniowy } from '../src/lib/komornik';

describe('komornik', () => {
  it('skarga – tydzień, z przesunięciem na dzień roboczy', () => {
    expect(terminTygodniowy('2026-12-07')).toBe('2026-12-14');
    expect(terminTygodniowy('2026-12-17')).toBe('2026-12-28'); // 24.12 Wigilia (czw.) → 25, 26, 27 wolne → pon. 28.12
  });
  it('spłata w miesiąc: 3% zamiast 10%', () => {
    const k = komornik({ doreczenie: '2026-12-10', kwota: 10000 });
    expect(k.splata3Do).toBe('2027-01-11'); // 10.01.2027 to niedziela
    expect(k.oplataWMiesiac).toBe(300);
    expect(k.oplataPozniej).toBe(1000);
    expect(k.oszczednosc).toBe(700);
    expect(k.wolneKonto).toBe(3604.5);
  });
  it('kwota wolna na koncie 2027', () => {
    expect(komornik({ doreczenie: '2027-02-01', kwota: 1000 }).wolneKonto).toBe(3712.5);
  });
  it('przedawnienie przed wnioskiem', () => {
    const k = komornik({ doreczenie: '2026-12-10', kwota: 5000, ostatnio: '2019-03-01' });
    expect(k.przedawnienie).toBe('2025-12-31');
    expect(k.przedawnionePrzedWnioskiem).toBe(true);
    expect(komornik({ doreczenie: '2026-12-10', kwota: 5000, ostatnio: '2021-03-01' }).przedawnionePrzedWnioskiem).toBe(false);
  });
});
