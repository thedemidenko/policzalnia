import { describe, expect, test } from 'vitest';
import { pit37, doZl } from '../src/lib/pit37';
import { obliczRok } from '../src/lib/wynagrodzenie';

describe('PIT-37 (31) – pozycje zeznania', () => {
  test('zaokrąglenie do pełnych złotych', () => {
    expect(doZl(59128.49)).toBe(59128);
    expect(doZl(59128.5)).toBe(59129);
    expect(doZl(1271.4)).toBe(1271);
  });

  test('pensja 6000 zł z PIT-2, dwoje dzieci – zgodnie z obliczRok', () => {
    const r = obliczRok({ rok: 2026, brutto: 6000, pit2: 300 });
    const z = pit37({ etatPrzychod: r.suma.brutto, etatKoszty: r.suma.koszty, etatZaliczka: r.suma.zaliczka, spoleczne: r.suma.spoleczne, zdrowotna: r.suma.zdrowotna, ulgaNaDzieci: 2224.08 });
    expect(z.p54).toBe(69000);
    expect(z.p131).toBe(59128.8);
    expect(z.p133).toBe(59129);
    expect(z.p134).toBe(3495.48);
    expect(z.p133).toBe(r.pit37.dochod);
    expect(doZl(z.p134)).toBe(r.pit37.podatek);
    expect(z.p137).toBe(2224.08);
    expect(z.p141).toBe(1271);
    expect(z.p143).toBe(2221);
    expect(z.p148).toBe(0);
    expect(z.wynik).toBe(2221);
    expect(z.opp).toBe(19);
  });

  test('bez ulg – zgodnie z obliczRok (dopłata 3 zł)', () => {
    const r = obliczRok({ rok: 2026, brutto: 6000, pit2: 300 });
    const z = pit37({ etatPrzychod: 72000, etatKoszty: 3000, etatZaliczka: r.suma.zaliczka, spoleczne: r.suma.spoleczne });
    expect(z.p142).toBe(3);
    expect(z.wynik).toBe(-3);
  });

  test('ulga na dzieci większa niż podatek – część J', () => {
    const z = pit37({ etatPrzychod: 40000, etatKoszty: 3000, etatZaliczka: 1200, spoleczne: 5484, zdrowotna: 3106.44, ulgaNaDzieci: 5812.08, sposob: 'samotny' });
    // 131 = 37000 − 5484 = 31516; 133 = 15758; 134 = 2 × (1890,96 − 3600 → 0) = 0
    expect(z.p133).toBe(15758);
    expect(z.p134).toBe(0);
    expect(z.p137).toBe(0);
    expect(z.p143).toBe(1200);
    expect(z.p146).toBe(5812.08);
    expect(z.p148).toBe(5812.08); // limit składek 8590,44 zł
    expect(z.p149).toBe(7012.08);
  });

  test('zwrot ulgi ograniczony składkami', () => {
    const z = pit37({ etatPrzychod: 20000, etatKoszty: 3000, etatZaliczka: 0, spoleczne: 2742, zdrowotna: 1553.22, ulgaNaDzieci: 8512.08 });
    expect(z.p134).toBe(0);
    expect(z.p148).toBe(4295.22);
  });

  test('zlecenie i małżonek bez dochodów', () => {
    const z = pit37({ etatPrzychod: 150000, etatKoszty: 3000, etatZaliczka: 20000, zleceniePrzychod: 10000, zlecenieKoszty: 2000, zlecenieZaliczka: 960, spoleczne: 21000, sposob: 'malzonek' });
    expect(z.p87).toBe(155000);
    expect(z.p88).toBe(20960);
    expect(z.p133).toBe(67000);
    expect(z.p134).toBe(2 * (67000 * 0.12 - 3600));
    expect(z.p143).toBe(20960 - 8880);
  });

  test('odliczenia nie większe niż dochód', () => {
    const z = pit37({ etatPrzychod: 10000, etatKoszty: 3000, etatZaliczka: 0, spoleczne: 1371, odliczeniaDochodu: 11304 });
    expect(z.p128).toBe(5629);
    expect(z.p131).toBe(0);
  });
});
