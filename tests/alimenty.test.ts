import { describe, expect, test } from 'vitest';
import { alimentyPit } from '../src/lib/alimenty';

describe('alimenty w PIT (art. 21 ust. 1 pkt 127)', () => {
  test('alimenty na dziecko – całe zwolnione, bez limitu', () => {
    const w = alimentyPit({ odbiorca: 'dziecko', miesiecznie: 3000 });
    expect(w.zwolnione).toBe(36000);
    expect(w.opodatkowane).toBe(0);
    expect(w.pit36).toBe(false);
  });
  test('były małżonek z wyroku 1500 zł/mies. – 800 zł ponad limit, przy pensji 70 tys. dochodu 12%', () => {
    const w = alimentyPit({ odbiorca: 'inna-sad', miesiecznie: 1500, inneDochody: 70000 });
    expect(w.zwolnione).toBe(8400);
    expect(w.opodatkowane).toBe(9600);
    expect(w.podatek).toBe(1152);
  });
  test('ten sam przypadek bez innych dochodów – w kwocie wolnej', () => {
    expect(alimentyPit({ odbiorca: 'inna-sad', miesiecznie: 1500 }).podatek).toBe(0);
  });
  test('dobrowolne alimenty dla rodzica – całość opodatkowana', () => {
    const w = alimentyPit({ odbiorca: 'inna-dobrowolnie', miesiecznie: 600, inneDochody: 40000 });
    expect(w.opodatkowane).toBe(7200);
    expect(w.podatek).toBe(864);
  });
  test('kwota do 700 zł z wyroku – nic do opodatkowania', () => {
    expect(alimentyPit({ odbiorca: 'inna-sad', miesiecznie: 700 }).opodatkowane).toBe(0);
  });
});
