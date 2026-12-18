import { describe, expect, test } from 'vitest';
import { kosztRaportow, ocenaPunktowa, widocznoscWBik } from '../src/lib/bik';

const k = { splata: '2026-05-10', opoznienie: 0, powiadomiono: false, zgoda: false };

describe('BIK', () => {
  test('bez zgody i bez zwłoki – znika po spłacie', () => {
    const w = widocznoscWBik(k);
    expect(w.tryb).toBe('znika');
    expect(w.bankiWidzaDo).toBe('2026-05-10');
    expect(w.statystykaDo).toBe('2038-05-10');
  });
  test('zwłoka ponad 60 dni po powiadomieniu – 5 lat', () => {
    const w = widocznoscWBik({ ...k, opoznienie: 61, powiadomiono: true, zgoda: true });
    expect(w.tryb).toBe('bez-zgody');
    expect(w.bankiWidzaDo).toBe('2031-05-10');
  });
  test('60 dni to za mało, brak powiadomienia też', () => {
    expect(widocznoscWBik({ ...k, opoznienie: 60, powiadomiono: true }).tryb).toBe('znika');
    expect(widocznoscWBik({ ...k, opoznienie: 90, powiadomiono: false }).tryb).toBe('znika');
    expect(widocznoscWBik({ ...k, zgoda: true }).tryb).toBe('zgoda');
  });
  test('przedziały oceny punktowej', () => {
    expect(ocenaPunktowa(81)).toBe('bardzo dobra');
    expect(ocenaPunktowa(66)).toBe('dobra');
    expect(ocenaPunktowa(40)).toBe('niska');
    expect(ocenaPunktowa(5)).toBe('bardzo niska');
  });
  test('najtańszy wariant raportów', () => {
    expect(kosztRaportow(1, false)[0]).toEqual({ wariant: 'Pojedyncze raporty', koszt: 59 });
    expect(kosztRaportow(2, false)[0].koszt).toBe(89);
    expect(kosztRaportow(4, true)[0]).toEqual({ wariant: 'Pakiet BIK (6 raportów + alerty)', koszt: 139 });
    expect(kosztRaportow(12, false)[0].koszt).toBe(239);
  });
});
