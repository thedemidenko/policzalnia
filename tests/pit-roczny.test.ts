import { describe, expect, it } from 'vitest';
import { dochodyZagraniczne, firmaRocznie, kosztOpoznienia, pit28, ratyPodatku } from '../src/lib/pit-roczny';

describe('dochody zagraniczne', () => {
  it('przykłady MF: 40 000 + 50 000 zł → 3200 zł obiema metodami (podatek zagraniczny 5000 zł)', () => {
    const w = dochodyZagraniczne({ polska: 40000, zagranica: 50000, podatekZagraniczny: 5000 });
    expect(w.odSumy).toBe(7200);
    expect(w.progresja).toBe(3200);
    expect(w.limit).toBe(4000);
    expect(w.proporcjonalne).toBe(3200);
    expect(w.ulga).toBe(0);
  });
  it('broszura MF: 30 000 + 20 000 zł, podatek 5000 → 1440 zł', () => expect(dochodyZagraniczne({ polska: 30000, zagranica: 20000, podatekZagraniczny: 5000 }).proporcjonalne).toBe(1440));
  it('broszura MF: progresja 20 000 + 30 000 → 960 zł', () => expect(dochodyZagraniczne({ polska: 20000, zagranica: 30000, podatekZagraniczny: 0 }).progresja).toBe(960));
  it('ulga abolicyjna najwyżej 1360 zł', () => {
    const w = dochodyZagraniczne({ polska: 0, zagranica: 100000, podatekZagraniczny: 3000 });
    expect(w.proporcjonalne).toBe(5400);
    expect(w.progresja).toBe(0);
    expect(w.ulga).toBe(1360);
    expect(w.poUldze).toBe(4040);
  });
});

describe('firma rocznie', () => {
  it('liniowy z limitem zdrowotnej 14 100 zł za 2026 r., skala bez odliczenia', () => {
    const w = firmaRocznie({ dochod: 400000, spoleczne: 20000, zdrowotna: 19600 });
    expect(w.odliczona).toBe(14100);
    expect(w.linPodstawa).toBe(365900);
    expect(w.liniowy).toBe(69521);
    expect(w.skala).toBe(10800 + Math.round(260000 * 0.32));
  });
  it('PIT-28: społeczne i połowa zdrowotnej', () => {
    const w = pit28({ przychod: 200000, stawka: 12, spoleczne: 20000, zdrowotna: 9966, wplacone: 21000 });
    expect(w.polowa).toBe(4983);
    expect(w.podstawa).toBe(175017);
    expect(w.podatek).toBe(21002);
    expect(w.wynik).toBe(-2);
  });
});

describe('opóźnienie i raty', () => {
  it('5000 zł, 100 dni: 10,5% i 5,25%', () => expect(kosztOpoznienia(5000, 100)).toMatchObject({ podstawowe: 144, polowa: 72 }));
  it('drobne odsetki do 8,70 zł nie są naliczane', () => expect(kosztOpoznienia(1000, 30).podstawowe).toBe(0));
  it('raty: opłata prolongacyjna 5,25%', () => {
    const w = ratyPodatku(6000, 6);
    expect(w.rata).toBe(1000);
    // 1000 × 30k × 5,25% / 365: 4, 9, 13, 17, 22, 26
    expect(w.oplata).toBe(91);
  });
});
