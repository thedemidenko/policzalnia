import { describe, expect, test } from 'vitest';
import { sprzedazOnline } from '../src/lib/sprzedaz-online';

describe('Sprzedaż na Vinted/OLX – DAC7 i PIT', () => {
  test('próg 2000 euro w 2026 r. = 8431,20 zł', () => {
    expect(sprzedazOnline({ rok: 2026, transakcje: 10, wynagrodzenie: 8431.2, rodzaj: 'prywatne' }).raport).toBe(false);
    expect(sprzedazOnline({ rok: 2026, transakcje: 10, wynagrodzenie: 8431.21, rodzaj: 'prywatne' }).raport).toBe(true);
  });

  test('30 sprzedaży za 600 zł – raport, ale własne rzeczy po pół roku bez podatku', () => {
    const w = sprzedazOnline({ rok: 2026, transakcje: 30, wynagrodzenie: 600, rodzaj: 'prywatne' });
    expect(w.raport).toBe(true);
    expect(w.podatek).toBe(0);
    expect(w.formularz).toBeNull();
  });

  test('rzecz sprzedana przed pół rokiem z zyskiem – PIT-36, 12% obok etatu', () => {
    const w = sprzedazOnline({ rok: 2026, transakcje: 5, wynagrodzenie: 3000, rodzaj: 'prywatne', przychodKrotko: 2500, kosztKrotko: 1800, inne: 'etat' });
    expect(w.dochod).toBe(700);
    expect(w.podatek).toBe(84);
    expect(w.formularz).toBe('PIT-36');
  });

  test('handel w limicie nierejestrowanej – 12% od dochodu, bez kwoty wolnej przy etacie', () => {
    const w = sprzedazOnline({ rok: 2026, transakcje: 200, wynagrodzenie: 30000, rodzaj: 'handel', koszty: 18000, maxKwartal: 9000, inne: 'etat' });
    expect(w.nierejestrowana).toBe(true);
    expect(w.dochod).toBe(12000);
    expect(w.podatek).toBe(1440);
  });

  test('handel ponad limit kwartalny 2027 – firma', () => {
    const w = sprzedazOnline({ rok: 2027, transakcje: 400, wynagrodzenie: 60000, rodzaj: 'handel', koszty: 35000, maxKwartal: 12000, inne: 'brak' });
    expect(w.nierejestrowana).toBe(false);
    expect(w.formularz).toBe('firma (CEIDG)');
    expect(w.podatek).toBe(0);
  });
});
