import { describe, it, expect } from 'vitest';
import { przeszkoda, termin3Miesiace, odKiedy, ZASILEK, ZASILEK_ROCZNIE } from '../src/lib/zasilek-pielegnacyjny';

describe('zasiłek pielęgnacyjny', () => {
  it('kwota miesięczna i roczna', () => { expect(ZASILEK).toBe(215.84); expect(ZASILEK_ROCZNIE).toBe(2590.08); });
  it('komu przysługuje', () => {
    for (const s of ['dziecko', 'znaczny', 'umiarkowany21', '75'] as const) expect(przeszkoda(s, false, 'dom')).toBeNull();
    expect(przeszkoda('umiarkowany', false, 'dom')).toBe('orzeczenie');
    expect(przeszkoda('lekki', false, 'dom')).toBe('orzeczenie');
  });
  it('dodatek pielęgnacyjny wyklucza zasiłek', () => expect(przeszkoda('75', true, 'dom')).toBe('dodatek'));
  it('placówka wyklucza tylko przy nieodpłatnym utrzymaniu', () => {
    expect(przeszkoda('znaczny', false, 'dps-darmowy')).toBe('placowka');
    expect(przeszkoda('znaczny', false, 'dps-platny')).toBeNull();
    expect(przeszkoda('znaczny', false, 'zol')).toBeNull();
  });
  it('termin 3 miesięcy, także przez koniec roku i luty', () => {
    expect(termin3Miesiace('2026-12-10')).toBe('2027-03-10');
    expect(termin3Miesiace('2026-11-30')).toBe('2027-02-28');
    expect(termin3Miesiace('2027-01-31')).toBe('2027-04-30');
  });
  it('wniosek w terminie – wyrównanie od wniosku o orzeczenie', () => {
    expect(odKiedy('2026-09-20', '2026-12-10', '2027-01-15')).toMatchObject({ wTerminie: true, od: '2026-09', miesiace: 4, wyrownanie: 863.36, utracone: 0 });
    expect(odKiedy('2026-09-20', '2026-12-10', '2027-03-10').wTerminie).toBe(true);
  });
  it('wniosek po terminie – od miesiąca wniosku w gminie', () => {
    expect(odKiedy('2026-09-20', '2026-12-10', '2027-03-11')).toMatchObject({ wTerminie: false, od: '2027-03', miesiace: 0, wyrownanie: 0, utracone: 1295.04 });
  });
});
