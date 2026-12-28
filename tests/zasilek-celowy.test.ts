import { describe, expect, it } from 'vitest';
import { prog, zasilekCelowy } from '../src/lib/zasilek-celowy';
import { domyslne, PISMA } from '../src/lib/pisma';
describe('zasiłek celowy', () => {
  it('progi 1010 zł i 823 zł na osobę', () => { expect([1, 2, 3, 4, 5].map(prog)).toEqual([1010, 1646, 2469, 3292, 4115]); });
  it('dochód równy progowi jeszcze się mieści, żywność do 200%', () => {
    expect(zasilekCelowy(1, 1010).sciezka).toBe('celowy'); expect(zasilekCelowy(1, 1010.01).sciezka).toBe('zywnosc');
    expect(zasilekCelowy(1, 2020).sciezka).toBe('zywnosc'); expect(zasilekCelowy(1, 2020.01).sciezka).toBe('specjalny');
    expect(zasilekCelowy(4, 6584).progZywnosc).toBe(6584);
  });
  it('zasiłek okresowy: połowa różnicy, min. 20 zł, dla jednej osoby najwyżej 823 zł', () => {
    expect(zasilekCelowy(1, 0).okresowy).toEqual([505, 823]);
    expect(zasilekCelowy(3, 1800).okresowy).toEqual([334.5, 669]);
    expect(zasilekCelowy(1, 1000).okresowy).toEqual([20, 20]);
    expect(zasilekCelowy(1, 1010).okresowy).toBeNull();
  });
  it('przykłady z poradnika', () => {
    expect(zasilekCelowy(1, 900).okresowy).toEqual([55, 110]); expect(zasilekCelowy(3, 2300).okresowy).toEqual([84.5, 169]);
    expect(zasilekCelowy(1, 1800)).toMatchObject({ sciezka: 'zywnosc', zapas: -790 }); expect(zasilekCelowy(4, 7000).sciezka).toBe('specjalny');
    expect(Math.round(71725 / 150)).toBe(478); expect(Math.round(71725 / 97)).toBe(739); expect(Math.round(176413 / 80)).toBe(2205);
    expect(150 + 76.66 + 100 + 100 + 50).toBeCloseTo(476.66, 2);
  });
});
const p = PISMA['wniosek-o-zasilek-celowy'];
const tekst = (d: Record<string, string>) => p.tresc({ ...domyslne(p), ...d }).map((a) => a.t).join('\n').replace(/[\u00a0\u202f]/g, ' ');
describe('wniosek o zasiłek celowy', () => {
  it('zwykły wniosek: cel, kwota, dochód i podstawa z art. 39', () => {
    const t = tekst({ cel: 'zakup opału na zimę', kwota: '1200', osoby: '3', dochod: '1800', opis: 'Straciłam pracę.' });
    expect(t).toContain('art. 39'); expect(t).toContain('zakup opału na zimę'); expect(t).toMatch(/1.?200,00 zł/); expect(t).toContain('3 osoby'); expect(t).not.toContain('..'); expect(t).not.toContain('art. 41');
  });
  it('tryby: specjalny, zdarzenie losowe, klęska', () => {
    expect(tekst({ tryb: 'spec' })).toContain('art. 41 pkt 1'); expect(tekst({ tryb: 'los' })).toContain('art. 40 ust. 1'); expect(tekst({ tryb: 'kleska' })).toContain('art. 40 ust. 2');
  });
  it('w imieniu innej osoby i pilna potrzeba', () => {
    const t = tekst({ wimieniu: 'tak', dla: 'Anna Nowak, ul. Leśna 2', pilne: '1', pilneopis: 'brak ogrzewania' });
    expect(t).toContain('Anna Nowak'); expect(t).toContain('art. 102 ust. 1'); expect(t).toContain('2 dni roboczych');
    expect(tekst({})).not.toContain('2 dni roboczych');
  });
  it('uwagi podpowiadają właściwy tryb', () => {
    expect(p.uwagi!({ osoby: '1', dochod: '1500', tryb: 'zwykly' })[0]).toContain('specjalny');
    expect(p.uwagi!({ osoby: '3', dochod: '1800', tryb: 'zwykly', kwota: '900' }).join()).toContain('okresowy');
    expect(p.uwagi!({ osoby: '1', dochod: '1500', tryb: 'spec', kwota: '3000' }).join()).toMatch(/1.?010,00/);
  });
});
