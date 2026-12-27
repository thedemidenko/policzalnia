import { describe, expect, it } from 'vitest';
import { coIle, czyKontrolne, czyWstepne, nastepneBadanie } from '../src/lib/badania-do-pracy';
import { dodajMiesiace } from '../src/lib/okresy-miesiace';

describe('badania do pracy', () => {
  it('komputer co 5 lat w każdym wieku', () => { expect(coIle('komputer', 25)).toEqual([60, 60]); expect(coIle('komputer', 60)).toEqual([60, 60]); });
  it('wysokość zależy od wieku', () => { expect(coIle('wysokosc', 22)).toEqual([36, 36]); expect(coIle('wysokosc', 25)).toEqual([24, 36]); expect(coIle('wysokosc', 50)).toEqual([24, 36]); expect(coIle('wysokosc', 51)).toEqual([12, 24]); });
  it('praca fizyczna i psychoruchowa po 50. roku życia częściej', () => { expect(coIle('fizyczna', 55)).toEqual([36, 36]); expect(coIle('psychoruchowa', 55)).toEqual([12, 12]); });
  it('data następnego badania', () => { expect(nastepneBadanie('kierowca', 40, '2027-01-15')).toEqual({ od: 30, do: 60, najwczesniej: '2029-07-15', najpozniej: '2032-01-15' }); });
  it('koniec lutego', () => { expect(dodajMiesiace('2027-01-31', 1)).toBe('2027-02-28'); expect(dodajMiesiace('2028-02-29', 12)).toBe('2029-02-28'); });
  const b = { tenSamPracodawca: false, przerwaDni: 10, aktualneOrzeczenie: true, teSameWarunki: true, niebezpieczna: false };
  it('nowy pracodawca: stare orzeczenie wystarczy do 30 dni', () => { expect(czyWstepne(b)).toBe(false); expect(czyWstepne({ ...b, przerwaDni: 30 })).toBe(false); expect(czyWstepne({ ...b, przerwaDni: 31 })).toBe(true); });
  it('praca niebezpieczna, brak orzeczenia lub inne warunki', () => { expect(czyWstepne({ ...b, niebezpieczna: true })).toBe(true); expect(czyWstepne({ ...b, aktualneOrzeczenie: false })).toBe(true); expect(czyWstepne({ ...b, teSameWarunki: false })).toBe(true); });
  it('ten sam pracodawca nie wymaga badań w 30 dni', () => { expect(czyWstepne({ ...b, tenSamPracodawca: true, niebezpieczna: true })).toBe(false); });
  it('kontrolne dopiero powyżej 30 dni', () => { expect(czyKontrolne(30)).toBe(false); expect(czyKontrolne(31)).toBe(true); });
});
