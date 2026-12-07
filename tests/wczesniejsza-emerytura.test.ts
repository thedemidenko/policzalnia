import { describe, it, expect } from 'vitest';
import { wczesniejszaEmerytura, wiekNsk, najwczesniej } from '../src/lib/wczesniejsza-emerytura';

const dzis = '2026-12-07';
const znajdz = (d: ReturnType<typeof wczesniejszaEmerytura>, kod: string) => d.find((x) => x.kod === kod)!;

describe('wcześniejsza emerytura', () => {
  it('zwykła emerytura 60/65', () => {
    const d = wczesniejszaEmerytura({ plec: 'm', urodzenie: '1970-04-20', staz: 35, dzis });
    expect(znajdz(d, 'powszechna')).toMatchObject({ od: '2035-04-20', juz: false });
  });
  it('emerytura pomostowa – kobieta 55 lat', () => {
    const d = wczesniejszaEmerytura({ plec: 'k', urodzenie: '1972-05-10', staz: 32, szczegolne: 16, szczegolnePo2008: true, dzis });
    expect(znajdz(d, 'pomostowa')).toMatchObject({ przysluguje: true, od: '2027-05-10' });
    expect(najwczesniej(d).kod).toBe('pomostowa');
  });
  it('emerytura pomostowa – bez pracy po 2008 r. i za krótki staż szczególny', () => {
    const d = wczesniejszaEmerytura({ plec: 'm', urodzenie: '1968-01-01', staz: 40, szczegolne: 12, dzis });
    const p = znajdz(d, 'pomostowa');
    expect(p.przysluguje).toBe(false);
    expect(p.powod).toContain('15 lat');
    expect(p.powod).toContain('po 2008');
  });
  it('wiek do świadczenia kompensacyjnego', () => {
    expect(wiekNsk(2026, 'k')).toBe(56);
    expect(wiekNsk(2027, 'm')).toBe(62);
    expect(wiekNsk(2032, 'k')).toBe(59);
    expect(wiekNsk(2033, 'k')).toBeNull();
  });
  it('świadczenie kompensacyjne – najwcześniejsza data', () => {
    const m = wczesniejszaEmerytura({ plec: 'm', urodzenie: '1966-06-01', staz: 38, nauczyciel: 30, dzis });
    expect(znajdz(m, 'nsk')).toMatchObject({ przysluguje: true, od: '2028-06-01' });
    const k = wczesniejszaEmerytura({ plec: 'k', urodzenie: '1972-01-10', staz: 31, nauczyciel: 25, dzis });
    expect(znajdz(k, 'nsk')).toMatchObject({ od: '2030-01-10' });
    const juz = wczesniejszaEmerytura({ plec: 'k', urodzenie: '1970-03-15', staz: 33, nauczyciel: 25, dzis });
    expect(znajdz(juz, 'nsk')).toMatchObject({ juz: true, od: dzis });
    const za = wczesniejszaEmerytura({ plec: 'm', urodzenie: '1972-03-15', staz: 33, nauczyciel: 25, dzis });
    expect(znajdz(za, 'nsk').przysluguje).toBe(false);
  });
  it('emerytura nauczycielska art. 88a – tylko okresy składkowe', () => {
    const ok = wczesniejszaEmerytura({ plec: 'k', urodzenie: '1974-02-02', staz: 31, nieskladkowe: 0, nauczyciel: 28, nauczycielPrzed1999: true, dzis });
    expect(znajdz(ok, 'nauczycielska')).toMatchObject({ przysluguje: true, juz: true });
    const nie = wczesniejszaEmerytura({ plec: 'k', urodzenie: '1974-02-02', staz: 31, nieskladkowe: 3, nauczyciel: 28, nauczycielPrzed1999: true, dzis });
    expect(znajdz(nie, 'nauczycielska').powod).toContain('składkowych (jest 28)');
  });
  it('górnicy – art. 50e i 50a', () => {
    const d = wczesniejszaEmerytura({ plec: 'm', urodzenie: '1980-01-01', staz: 26, gornicza: 26, podZiemia: 25, dzis });
    expect(znajdz(d, 'gornicza-50e')).toMatchObject({ przysluguje: true, juz: true });
    const a = wczesniejszaEmerytura({ plec: 'm', urodzenie: '1975-07-07', staz: 27, gornicza: 26, podZiemia: 12, dzis });
    expect(znajdz(a, 'gornicza')).toMatchObject({ przysluguje: true, od: '2030-07-07' });
    const b = wczesniejszaEmerytura({ plec: 'm', urodzenie: '1975-07-07', staz: 27, gornicza: 26, podZiemia: 16, dzis });
    expect(znajdz(b, 'gornicza')).toMatchObject({ od: dzis, juz: true });
  });
});
