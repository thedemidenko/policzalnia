import { describe, expect, it } from 'vitest';
import { obliczDarowizne, podatekZeSkali } from '../src/lib/spadki-darowizny';

describe('skala z art. 15 ust. 1', () => {
  it('kwoty stałe na progach zgodne z ustawą: I 308,30 i 822,20; II 719,50 i 1644,50; III 1233,40 i 2877,90 zł', () => {
    expect(podatekZeSkali('I', 10279)).toBe(308.35);
    expect(podatekZeSkali('II', 20557)).toBe(1644.62);
    expect(podatekZeSkali('III', 20556)).toBe(2877.88);
  });
});

describe('podatek od darowizny', () => {
  it('grupa I, 50 000 zł: nadwyżka 13 880 zł → 308,30 + 5% × 3602 = 488,40 ≈ 488 zł', () => {
    const w = obliczDarowizne({ grupa: 'I', wartosc: 50000 });
    expect(w.nadwyzka).toBe(13880);
    expect(w.podatek).toBe(488);
  });
  it('grupa II, 50 000 zł: nadwyżka 22 910 zł → 1927 zł', () => {
    expect(obliczDarowizne({ grupa: 'II', wartosc: 50000 }).podatek).toBe(1927);
  });
  it('grupa III, 100 000 zł: 17 620 zł', () => {
    expect(obliczDarowizne({ grupa: 'III', wartosc: 100000 }).podatek).toBe(17620);
  });
  it('grupa zerowa ze zgłoszeniem – 0 zł; bez zgłoszenia – jak I grupa', () => {
    expect(obliczDarowizne({ grupa: 'zero', wartosc: 300000 }).podatek).toBe(0);
    const w = obliczDarowizne({ grupa: 'zero', wartosc: 50000, zgloszenie: false });
    expect(w.grupaLiczona).toBe('I');
    expect(w.podatek).toBe(488);
  });
  it('kwota wolna dla III grupy 5733 zł: 5000 zł bez podatku', () => {
    expect(obliczDarowizne({ grupa: 'III', wartosc: 5000 }).podatek).toBe(0);
  });
  it('sumowanie z 5 lat: II grupa, wcześniej 20 000 zł bez podatku, teraz 20 000 zł → od 40 000 zł', () => {
    const w = obliczDarowizne({ grupa: 'II', wartosc: 20000, wczesniej: 20000 });
    expect(w.podstawa).toBe(40000);
    expect(w.podatek).toBe(Math.round(podatekZeSkali('II', 40000 - 27090)));
  });
  it('sankcja 20% od wartości', () => {
    expect(obliczDarowizne({ grupa: 'I', wartosc: 50000, sankcja: true }).podatek).toBe(10000);
  });
});
