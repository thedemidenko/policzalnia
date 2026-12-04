import { describe, expect, it } from 'vitest';
import { wymiarOkresu } from '../src/lib/czas-pracy';
import { urlopNaZadanie } from '../src/lib/urlop-na-zadanie';
import { kosztyDlugu } from '../src/lib/odzyskanie-dlugu';

describe('wymiar czasu pracy w okresie (art. 130 KP)', () => {
  it('2027: kwartały i rok', () => {
    expect(wymiarOkresu(2027, 1, 3).godzinyPelne).toBe(488);
    expect(wymiarOkresu(2027, 4, 3).godzinyPelne).toBe(496);
    expect(wymiarOkresu(2027, 7, 3).godzinyPelne).toBe(528);
    expect(wymiarOkresu(2027, 10, 3).godzinyPelne).toBe(496);
    expect(wymiarOkresu(2027, 1, 12).godzinyPelne).toBe(2008);
    expect(wymiarOkresu(2027, 1, 4).godzinyPelne).toBe(664);
  });
  it('maj 2027 – święto w sobotę obniża wymiar', () => expect(wymiarOkresu(2027, 5, 1).godzinyPelne).toBe(144));
  it('niepełny etat i nieobecność', () => {
    expect(wymiarOkresu(2027, 1, 12, 0.75).godziny).toBe(1506);
    const x = wymiarOkresu(2027, 1, 3, 1, 5);
    expect([x.nieobecnosc, x.doPracy]).toEqual([40, 448]);
  });
  it('okres przechodzi na kolejny rok', () => {
    const x = wymiarOkresu(2027, 11, 3);
    expect(x.miesiace.map((m) => m.rok)).toEqual([2027, 2027, 2028]);
  });
});

describe('urlop na żądanie (art. 167² KP)', () => {
  it('pełny etat, 8 h – 4 dni', () => expect(urlopNaZadanie({ baza: 20, etat: 1, zmiana: 8, wykorzystane: 0, uz: 0 }).uzZostalo).toBe(4));
  it('zmiany 12 h – 4 dni zabierają 48 h', () => {
    const x = urlopNaZadanie({ baza: 20, etat: 1, zmiana: 12, wykorzystane: 0, uz: 0 });
    expect([x.uzZostalo, x.godzinUz, x.dniKodeksowe, x.zmianZPuli]).toEqual([4, 48, 6, 13]);
  });
  it('ogranicza pula urlopu', () => {
    const x = urlopNaZadanie({ baza: 26, etat: 1, zmiana: 8, wykorzystane: 24, uz: 0 });
    expect([x.uzZostalo, x.ogranicza]).toEqual([2, 'pula']);
  });
  it('pół etatu – 10 dni puli, 4 h na dzień', () => {
    const x = urlopNaZadanie({ baza: 20, etat: 0.5, zmiana: 4, wykorzystane: 0, uz: 1 });
    expect([x.pulaDni, x.uzZostalo, x.godzinUz]).toEqual([10, 3, 12]);
  });
});

describe('odzyskanie długu', () => {
  it('5000 zł po roku', () => {
    const x = kosztyDlugu({ kwota: 5000, wymagalnosc: '2025-12-04', dzis: '2026-12-04', rodzaj: 'ogolne' });
    expect([x.epu, x.pozew, x.przedawnienie, x.komornik, x.komornikMiesiac]).toEqual([100, 400, '2031-12-31', 500, 150]);
    expect(x.odsetki).toBeGreaterThan(400);
  });
  it('faktura firmy – 3 lata', () => expect(kosztyDlugu({ kwota: 1000, wymagalnosc: '2022-05-10', dzis: '2026-12-04', rodzaj: 'firma' }).przedawnione).toBe(true));
  it('brak odsetek przed terminem', () => expect(kosztyDlugu({ kwota: 1000, wymagalnosc: '2026-12-04', dzis: '2026-12-04', rodzaj: 'ogolne' }).odsetki).toBe(0));
});
