import { describe, expect, test } from 'vitest';
import { KINDERGELD, TERMINY_2027, terminy2027, naDziecko, kindergeld800, pierwszenstwo } from '../src/lib/kindergeld';

describe('Kindergeld', () => {
  test('kwoty i terminy 2027 (Familienkasse)', () => {
    expect(KINDERGELD[2026]).toBe(259);
    expect(KINDERGELD[2027]).toBe(267);
    expect(TERMINY_2027[0][0]).toBe(8);
    expect(TERMINY_2027[9][0]).toBe(26);
    expect(TERMINY_2027[5][11]).toBe(10);
    expect(terminy2027(9)[4].getDate()).toBe(26);
    for (let k = 0; k < 10; k++) expect(TERMINY_2027[k]).toHaveLength(12);
  });

  test('pierwszeństwo wg art. 68 rozporządzenia 883/2004', () => {
    expect(pierwszenstwo('de-praca-pl-dom')).toBe('DE');
    expect(pierwszenstwo('samotny-de')).toBe('DE');
    expect(pierwszenstwo('de-praca-pl-praca')).toBe('PL');
    expect(pierwszenstwo('bez-pracy')).toBe('PL');
  });

  test('Niemcy pierwsze: pełne Kindergeld, 800 plus przepada (różnica ujemna)', () => {
    expect(naDziecko('de-praca-pl-dom', 259, 800, 4.45)).toEqual({ de: 259, pl: 0 });
    // przy bardzo niskim kursie Polska dopłaca różnicę
    expect(naDziecko('de-praca-pl-dom', 259, 800, 3)).toEqual({ de: 259, pl: 23 });
  });

  test('Polska pierwsza: 800 zł + dopłata z Niemiec', () => {
    expect(naDziecko('de-praca-pl-praca', 259, 800, 4.45)).toEqual({ de: 79.22, pl: 800 });
    expect(naDziecko('de-praca-pl-praca', 267, 800, 4.45).de).toBe(87.22);
    expect(naDziecko('bez-pracy', 259, 800, 4.45)).toEqual({ de: 0, pl: 800 });
  });

  test('rodzina: dwoje dzieci + student 20 lat', () => {
    const r = kindergeld800({ sytuacja: 'de-praca-pl-dom', dzieciMlodsze: 2, dzieciStarsze: 1, kurs: 4.45 });
    expect(r.deEur).toBe(777);
    expect(r.plZl).toBe(0);
    const p = kindergeld800({ sytuacja: 'de-praca-pl-praca', dzieciMlodsze: 2, dzieciStarsze: 1, kurs: 4.45 });
    expect(p.plZl).toBe(1600);
    expect(p.deEur).toBe(417.44);
  });
});
