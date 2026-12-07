import { describe, it, expect } from 'vitest';
import { ulgaInternetowa } from '../src/lib/ulga-internetowa';

describe('ulga internetowa', () => {
  it('pierwszy raz za 2026 – 760 zł, 12%, zostaje 2027', () => {
    expect(ulgaInternetowa({ pierwszy: null, wydatki: 960, forma: 'skala' })).toMatchObject({ za2026: true, kwota: 760, oszczednosc: 91.2, za2027: true });
  });
  it('drugi rok po 2025 – bez 2027', () => {
    expect(ulgaInternetowa({ pierwszy: 2025, wydatki: 600, forma: 'skala32' })).toMatchObject({ za2026: true, kwota: 600, oszczednosc: 192, za2027: false });
  });
  it('korzystał wcześniej – brak', () => {
    expect(ulgaInternetowa({ pierwszy: 'wczesniej', wydatki: 800, forma: 'skala' }).za2026).toBe(false);
  });
  it('liniowy – brak', () => {
    expect(ulgaInternetowa({ pierwszy: null, wydatki: 800, forma: 'liniowy' }).za2026).toBe(false);
  });
  it('ryczałt 8,5%', () => {
    expect(ulgaInternetowa({ pierwszy: null, wydatki: 760, forma: 'ryczalt', stawkaRyczaltu: 0.085 }).oszczednosc).toBe(64.6);
  });
  it('bez wydatków – brak i brak 2027', () => {
    expect(ulgaInternetowa({ pierwszy: null, wydatki: 0, forma: 'skala' })).toMatchObject({ za2026: false, za2027: false });
  });
});
