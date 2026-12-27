import { describe, expect, it } from 'vitest';
import { dniCzyGodziny, pulaGodzin } from '../src/lib/opieka-188';
import { zwaloryzowana, zwrotKaucji } from '../src/lib/kaucja';
import { cenaPoUldze, ulgiEmeryta, zwolnienieRtv } from '../src/lib/legitymacja-emeryta';
import { obliczOdsetki } from '../src/lib/odsetki';

describe('opieka z art. 188 KP', () => {
  it('pula godzin na część etatu rośnie do pełnej godziny', () => expect([1, 0.75, 0.6, 0.5, 0.25, 1 / 3].map(pulaGodzin)).toEqual([16, 12, 10, 8, 4, 6]));
  it('etat po 8 godzin: bez różnicy', () => expect(dniCzyGodziny(1, 8)).toEqual({ godziny: 16, zDni: 16, lepiej: 'rowno' }));
  it('zmiany po 12 godzin: dni dają 24 godziny', () => expect(dniCzyGodziny(1, 12)).toMatchObject({ zDni: 24, lepiej: 'dni' }));
  it('pół etatu w pełne dni: dni dwa razy lepsze', () => expect(dniCzyGodziny(0.5, 8)).toMatchObject({ godziny: 8, zDni: 16, lepiej: 'dni' }));
  it('krótkie dni przy pełnej puli: lepsze godziny', () => expect(dniCzyGodziny(1, 6).lepiej).toBe('godziny'));
});
describe('zwrot kaucji', () => {
  it('waloryzacja: czynsz z dnia zwrotu razy krotność', () => expect(zwaloryzowana(5000, 2500, 2800)).toBe(5600));
  it('nie mniej niż wpłata', () => expect(zwaloryzowana(5000, 2500, 2300)).toBe(5000));
  it('bez danych o czynszu oddaje wpłatę', () => expect(zwaloryzowana(3000, 0, 2500)).toBe(3000));
  it('potrącenie i termin miesiąca', () => expect(zwrotKaucji({ wplacona: 3000, czynszPoczatek: 3000, czynszTeraz: 3200, potracenia: 400, wyprowadzka: '2027-01-31' })).toMatchObject({ doZwrotu: 2800, termin: '2027-02-28', odsetki: 0 }));
  it('odsetki po terminie jak w kalkulatorze odsetek', () => {
    const r = zwrotKaucji({ wplacona: 3000, czynszPoczatek: 3000, czynszTeraz: 3000, wyprowadzka: '2026-09-30', dzien: '2026-12-27' });
    expect(r.poTerminie).toBe(true); expect(r.odsetki).toBe(obliczOdsetki(3000, '2026-10-30', '2026-12-27', 'opoznienie').odsetki); expect(r.odsetki).toBeGreaterThan(40);
  });
  it('potrącenia większe niż kaucja', () => expect(zwrotKaucji({ wplacona: 1000, czynszPoczatek: 1000, czynszTeraz: 1000, potracenia: 1500 }).doZwrotu).toBe(0));
});
describe('ulgi emeryta', () => {
  it('abonament: 75 lat z urzędu, 60 lat z progiem', () => { expect(zwolnienieRtv(75, 9000)).toBe('z-urzedu'); expect(zwolnienieRtv(62, 4451.78)).toBe('wniosek'); expect(zwolnienieRtv(62, 4451.79)).toBe('nie'); expect(zwolnienieRtv(59, 2000)).toBe('nie'); });
  it('paszport za darmo od 70 lat', () => { expect(ulgiEmeryta(69, 3000).paszport).toBe(70); expect(ulgiEmeryta(70, 3000).paszport).toBe(0); });
  it('leki od 65, Bilet Seniora od 60', () => { expect(ulgiEmeryta(64, 3000)).toMatchObject({ leki: false, biletSeniora: true }); expect(ulgiEmeryta(65, 3000).leki).toBe(true); });
  it('roczny abonament z góry', () => expect(ulgiEmeryta(62, 3000).rtvRocznie).toBe(372.6));
  it('bilet po uldze', () => { expect(cenaPoUldze(100, 37)).toBe(63); expect(cenaPoUldze(89, 30)).toBe(62.3); });
});
