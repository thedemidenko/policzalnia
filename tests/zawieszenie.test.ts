import { describe, expect, it } from 'vitest';
import { obliczZawieszenie } from '../src/lib/zawieszenie';
import { obliczZasilek } from '../src/lib/zasilek-bezrobotny';
const z = (od: string, wznowienie: string, etap: 'pelny' | 'pref' | 'start' | 'etat' = 'pelny', chorobowe = true) => obliczZawieszenie({ od, wznowienie, etap, chorobowe })!;
describe('zawieszenie działalności', () => {
  it('pełny miesiąc: społeczne z FP i zdrowotna', () => {
    expect(z('2027-03-01', '2027-04-01')).toMatchObject({ spoleczne: 2052.15, zdrowotna: 445.5, razem: 2497.65, pelne: 1, zaKrotko: false });
    expect(z('2027-03-01', '2027-04-01', 'pref').razem).toBe(915.35);
    expect(z('2027-03-01', '2027-04-01', 'etat').razem).toBe(445.5);
    expect(z('2027-03-01', '2027-04-01', 'start').razem).toBe(445.5);
  });
  it('przykład z poradnika: ta sama długość, inny dzień startu', () => {
    const a = z('2027-02-01', '2027-05-01'), b = z('2027-02-10', '2027-05-10');
    expect([a.dni, b.dni]).toEqual([89, 89]); expect([a.razem, b.razem]).toEqual([7492.95, 6983.6]); expect([a.pelne, b.pelne]).toEqual([3, 2]);
  });
  it('jeden dzień działalności w miesiącu = zdrowotna w całości', () => expect(z('2027-03-02', '2027-04-01').zdrowotna).toBe(0));
  it('30 dni i wyjątek dla całego lutego', () => {
    expect(z('2027-03-01', '2027-03-30').zaKrotko).toBe(true); expect(z('2027-03-01', '2027-03-31').zaKrotko).toBe(false);
    expect(z('2027-02-01', '2027-03-01').zaKrotko).toBe(false); expect(z('2027-02-02', '2027-03-02').zaKrotko).toBe(true);
  });
  it('wykreślenie z VAT od 6 kolejnych miesięcy', () => { expect(z('2027-01-15', '2027-07-14').vat).toBe(false); expect(z('2027-01-15', '2027-07-15').vat).toBe(true); });
  it('styczeń 2027 według zdrowotnej z poprzedniego roku składkowego', () => expect(z('2027-01-01', '2027-02-01').zdrowotna).toBe(432.54));
  it('przełom roku: składki społeczne według właściwego roku', () => expect(z('2026-12-01', '2027-02-01').spoleczne).toBe(3978.91));
  it('bez chorobowej mniej, a błędne daty dają null', () => { expect(z('2027-03-01', '2027-04-01', 'pelny', false).spoleczne).toBe(1904.66); expect(obliczZawieszenie({ od: '2027-03-01', wznowienie: '2027-02-01', etap: 'pelny' })).toBeNull(); });
  it('zasiłek po zamknięciu i po zawieszeniu (kwoty z poradnika)', () => {
    const f = (porozumienie: boolean) => obliczZasilek({ data: '2027-01-15', staz20: false, dni: 180, pit2: true, porozumienie }).suma;
    expect(f(false)).toEqual({ brutto: 9554.4, netto: 8694.51 }); expect(f(true)).toEqual({ brutto: 5351.7, netto: 4870.05 });
  });
});
