import { describe, expect, it } from 'vitest';
import { poczatekUrlopu, zwrotKosztow } from '../src/lib/urlop-szkoleniowy';
import { podzialPensji, wypracowane, zaliczkaNaReke } from '../src/lib/zaliczka-pensja';
import { czyHandlowa, czyNiedziela, terminWolnego, zaNiedziele } from '../src/lib/praca-w-niedziele';

describe('urlop szkoleniowy', () => {
  it('6 dni przed maturą, dzień egzaminu włącznie i bez świąt', () => expect(poczatekUrlopu('2027-05-04', 6)).toBe('2027-04-26'));
  it('21 dni przed obroną z Bożym Ciałem', () => expect(poczatekUrlopu('2027-06-14', 21)).toBe('2027-05-14'));
  it('egzamin w sobotę: liczą się dni robocze przed nim', () => expect(poczatekUrlopu('2027-06-19', 5)).toBe('2027-06-14'));
  it('zwrot proporcjonalny, limit 3 lat', () => { expect(zwrotKosztow(9000, 36, 12)).toBe(6000); expect(zwrotKosztow(9000, 60, 12)).toBe(6000); expect(zwrotKosztow(9000, 24, 24)).toBe(0); });
  it('bez zobowiązania w umowie nic nie wraca', () => expect(zwrotKosztow(9000, 0, 0)).toBe(0));
});
describe('zaliczka na pensję', () => {
  it('2000 zł brutto jak w przykładzie z praktyki', () => expect(zaliczkaNaReke(2000)).toBe(1363.48));
  it('suma na rękę nie zmienia się', () => { const r = podzialPensji(2027, 6000, 2000); expect(r.naReke + r.reszta).toBeCloseTo(r.razem, 2); expect(r.razem).toBe(podzialPensji(2027, 6000, 0).razem); });
  it('zaliczka nie większa niż pensja', () => expect(podzialPensji(2027, 6000, 9000).naReke).toBeLessThanOrEqual(podzialPensji(2027, 6000, 0).razem));
  it('wypracowana część rośnie z dniami roboczymi', () => { expect(wypracowane(6000, '2027-02-28')).toBe(6000); expect(wypracowane(6000, '2027-02-12')).toBe(3000); });
  it('przed pierwszym dniem roboczym nic nie jest wypracowane', () => expect(wypracowane(6000, '2027-01-03')).toBe(0));
});
describe('praca w niedzielę', () => {
  it('stawka z wymiaru miesiąca i dodatki', () => expect(zaNiedziele(6000, '2027-12-05', 8)).toMatchObject({ wymiar: 168, stawka: 35.71, dodatek: 285.68, jeden: 571.36, dwa: 857.04 }));
  it('6 dni przed i po', () => expect(terminWolnego('2027-01-31')).toEqual({ od: '2027-01-25', do: '2027-02-06' }));
  it('niedziela handlowa', () => { expect(czyHandlowa('2027-12-12')).toBe(true); expect(czyHandlowa('2027-12-26')).toBe(false); });
  it('rozpoznaje niedzielę', () => { expect(czyNiedziela('2027-01-31')).toBe(true); expect(czyNiedziela('2027-02-01')).toBe(false); });
  it('krótka zmiana', () => expect(zaNiedziele(4950, '2027-06-27', 4).dodatek).toBe(112.52));
});
