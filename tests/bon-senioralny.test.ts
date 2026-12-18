import { describe, expect, test } from 'vitest';
import { bonSenioralny, progEmerytury, dochodSeniora, TRZYNASTKA } from '../src/lib/bon-senioralny';

const baza = { wiek: 80, potrzeby: true, opiekun: false, emerytura: 3000 };

describe('Bon senioralny', () => {
  test('emerytura 3000 zł brutto – dochód 2670 zł, bon do 52 h po 48 zł', () => {
    const w = bonSenioralny(baza);
    expect(w.spelnia).toBe(true);
    expect(w.dochod).toBe(2670);
    expect(w.maksGodzin).toBe(52);
    expect(w.wartosc).toBe(2496);
  });

  test('próg emerytury brutto: ok. 3936 zł, z 13. emeryturą w średniej ok. 3277 zł', () => {
    expect(progEmerytury()).toBeCloseTo(3936.26, 1);
    expect(progEmerytury(TRZYNASTKA)).toBeCloseTo(3276.77, 1);
    expect(dochodSeniora(3500, 0, TRZYNASTKA)).toBeGreaterThan(3410);
    expect(dochodSeniora(3500)).toBeLessThan(3410);
  });

  test('opiekun faktyczny i świadczenie wspierające wykluczają bon', () => {
    expect(bonSenioralny({ ...baza, opiekun: true }).spelnia).toBe(false);
    expect(bonSenioralny({ ...baza, wykluczenie: 'wspierajace' }).spelnia).toBe(false);
  });

  test('niższa stawka wojewody – więcej godzin, nadal do 2500 zł', () => {
    const w = bonSenioralny({ ...baza, stawka: 40 });
    expect(w.maksGodzin).toBe(62);
    expect(w.wartosc).toBe(2480);
    expect(bonSenioralny({ ...baza, stawka: 40, godziny: 30 }).wartosc).toBe(1200);
  });

  test('64 lata albo dochód powyżej kryterium – brak prawa', () => {
    expect(bonSenioralny({ ...baza, wiek: 64 }).spelnia).toBe(false);
    expect(bonSenioralny({ ...baza, emerytura: 4500 }).spelnia).toBe(false);
  });
});
