import { describe, expect, it } from 'vitest';
import { l4Ciaza } from '../src/lib/l4-ciaza';
import { obliczL4 } from '../src/lib/l4';

describe('L4 w ciąży', () => {
  const b = { brutto: 7000, start: '2027-02-01', termin: '2027-08-15' };
  it('100% podstawy: 7000 zł → 201,34 zł za dzień', () => {
    const w = l4Ciaza(b);
    expect(w.dzien).toBe(201.34); expect(w.miesiac).toBe(6040.2);
    expect(w.netto).toBe(obliczL4({ forma: 'uop', brutto: 7000, dni: 30, przyczyna: 'ciaza' }).nettoMin);
  });
  it('dni do porodu i przejęcie przez ZUS po 33 dniach', () => {
    const w = l4Ciaza(b);
    expect(w.doPorodu).toBe(195); expect(w.dniPracodawcy).toBe(33); expect(w.odZus).toBe('2027-03-06');
  });
  it('wcześniejsze L4 skraca czas pracodawcy', () => expect(l4Ciaza({ ...b, wczesniej: 20 }).dniPracodawcy).toBe(13));
  it('przełom roku: nowe 33 dni, gdy 31 grudnia płaci jeszcze pracodawca', () => {
    expect(l4Ciaza({ ...b, start: '2026-12-22' }).dniPracodawcy).toBe(10 + 33);
    expect(l4Ciaza({ ...b, start: '2026-11-20' }).dniPracodawcy).toBe(33);
    expect(l4Ciaza({ ...b, start: '2026-11-29' }).odZus).toBe('2027-01-01');
  });
  it('koniec 3. miesiąca to 12 tygodni, a tydzień ciąży liczy się od jej początku', () => {
    const w = l4Ciaza(b);
    expect(w.koniec3mies).toBe('2027-01-31'); expect(w.tydzien).toBe(13);
  });
  it('limit 270 dni wystarcza prawie zawsze', () => {
    expect(l4Ciaza(b).wystarczy).toBe(true);
    expect(l4Ciaza({ ...b, start: '2026-11-10' }).wystarczy).toBe(false);
  });
});
