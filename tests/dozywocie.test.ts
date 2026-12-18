import { describe, expect, test } from 'vitest';
import { porownaj } from '../src/lib/dozywocie';

describe('Dożywocie czy darowizna ze służebnością', () => {
  test('mieszkanie 500 tys. dla dziecka – PCC 2% tylko przy dożywociu', () => {
    const w = porownaj({ wartosc: 500000, kto: 'dziecko', dzieci: 2 });
    expect(w.wartoscSluzebnosci).toBe(200000);
    expect(w.darowizna.notariusz).toBe(6061.44);
    expect(w.darowizna.sad).toBe(400);
    expect(w.darowizna.podatek).toBe(0);
    expect(w.darowizna.razem).toBe(6461.44);
    expect(w.dozywocie.notariusz).toBe(4130.34);
    expect(w.dozywocie.podatek).toBe(10000);
    expect(w.dozywocie.razem).toBe(14530.34);
  });

  test('zachowek: darowizna obniżona o 10 lat służebności, rodzeństwo po 1/2 × 1/2', () => {
    const w = porownaj({ wartosc: 500000, kto: 'dziecko', dzieci: 2, lataSluzebnosci: 10 });
    expect(w.doZachowku).toBe(300000);
    expect(w.uprawnieniDzieci).toBe(1);
    expect(w.zachowekDziecka).toBe(75000);
    expect(w.limit10lat).toBe(false);
  });

  test('bez służebności i z małżonkiem – trzech uprawnionych', () => {
    const w = porownaj({ wartosc: 400000, kto: 'dziecko', dzieci: 3, malzonek: true, sluzebnosc: false });
    expect(w.doZachowku).toBe(400000);
    expect(w.uprawnieniDzieci).toBe(2);
    expect(w.zachowekDziecka).toBe(50000);
    expect(w.zachowekMalzonka).toBe(50000);
    expect(w.darowizna.sad).toBe(200);
  });

  test('osoba obca – podatek od darowizny pomniejszonej o służebność i podatek darczyńcy', () => {
    const w = porownaj({ wartosc: 300000, kto: 'obcy', dzieci: 1 });
    expect(w.darowizna.podatek).toBeGreaterThan(0);
    expect(w.darowizna.podatekDarczyncy).toBeGreaterThan(0);
    expect(w.dozywocie.podatek).toBe(6000);
    expect(w.limit10lat).toBe(true);
    expect(w.uprawnieniDzieci).toBe(1);
  });

  test('służebność dłuższa niż 25 lat nie daje ujemnej wartości', () => {
    expect(porownaj({ wartosc: 100000, kto: 'wnuk', dzieci: 1, lataSluzebnosci: 30 }).doZachowku).toBe(0);
  });
});
