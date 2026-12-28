import { describe, expect, it } from 'vitest';
import { PODSTAWY, dobrowolne, skladka } from '../src/lib/skladka-dobrowolna';
describe('dobrowolna składka zdrowotna', () => {
  it('składki kwartalne zgodne z komunikatami NFZ', () => {
    expect(PODSTAWY.map(([, p]) => skladka(p))).toEqual([769.43, 786.28, 802.79, 796.91, 830.58, 835.04, 845.67, 844.77]);
  });
  it('opłata dodatkowa według NFZ dla IV kwartału 2026', () => {
    const o = (s: string) => { const x = dobrowolne('2016-01-31', s, 9386.28); return [x.oplata, x.raty]; };
    expect([o('2016-06-01'), o('2017-06-01'), o('2019-01-01'), o('2022-01-01'), o('2027-01-01')])
      .toEqual([[1877.26, 1], [4693.14, 3], [9386.28, 6], [14079.42, 9], [18772.56, 12]]);
  });
  it('do 3 miesięcy przerwy bez opłaty, dzień później 20%', () => {
    const a = dobrowolne('2026-10-15', '2027-01-15', 9386.28), b = dobrowolne('2026-10-15', '2027-01-16', 9386.28);
    expect(a).toMatchObject({ oplata: 0, pierwszyRok: 10137.24, prog: { dzien: '2027-01-15', oplata: 1877.26 } });
    expect(b).toMatchObject({ oplata: 1877.26, pierwszyRok: 12014.5, prog: { dzien: '2027-10-15', oplata: 4693.14 } });
  });
  it('powyżej 10 lat nie ma kolejnego progu', () => { expect(dobrowolne('2010-01-01', '2026-12-28').prog).toBeNull(); });
});
