import { describe, expect, test } from 'vitest';
import { kwotaPrzyPrzychodzie, swiadczeniePrzedemerytalne } from '../src/lib/przedemerytalne';

const b = { plec: 'k' as const, wiek: 56, staz: 30, przyczyna: 'zwolnienie' as const, miesiacePracy: 24, przychod: 0 };

describe('świadczenie przedemerytalne', () => {
  test('kwota pełna, netto', () => {
    const w = swiadczeniePrzedemerytalne(b);
    expect(w.prawo).toBe(true);
    expect(w.punkt).toBe('art. 2 ust. 1 pkt 2');
    expect(w.brutto).toBe(1993.76);
    expect(w.netto).toBe(1814.32);
    expect(w.latDoEmerytury).toBe(4);
  });
  test('zmniejszenie i zawieszenie przy dorabianiu', () => {
    expect(kwotaPrzyPrzychodzie(2225.9).stan).toBe('pelne');
    expect(kwotaPrzyPrzychodzie(2725.9).brutto).toBe(1493.76);
    expect(kwotaPrzyPrzychodzie(4000).brutto).toBe(996.88);
    expect(kwotaPrzyPrzychodzie(6232.51).stan).toBe('zawieszone');
  });
  test('mężczyzna 59 lat, zwolnienie, 40 lat stażu – pkt 5 bez progu wieku', () => {
    const w = swiadczeniePrzedemerytalne({ ...b, plec: 'm', wiek: 59, staz: 40 });
    expect(w.punkt).toBe('art. 2 ust. 1 pkt 5');
  });
  test('za krótki staż – brak prawa i lista braków', () => {
    const w = swiadczeniePrzedemerytalne({ ...b, plec: 'm', wiek: 60, staz: 30 });
    expect(w.prawo).toBe(false);
    expect(w.warunki[0].brakuje).toContain('staż co najmniej 35 lat');
  });
  test('likwidacja – pkt 1 przy 56 latach i 20 latach stażu; mniej niż 6 miesięcy pracy blokuje', () => {
    expect(swiadczeniePrzedemerytalne({ ...b, przyczyna: 'likwidacja', staz: 20 }).punkt).toBe('art. 2 ust. 1 pkt 1');
    expect(swiadczeniePrzedemerytalne({ ...b, przyczyna: 'likwidacja', staz: 20, miesiacePracy: 5 }).prawo).toBe(false);
  });
});
