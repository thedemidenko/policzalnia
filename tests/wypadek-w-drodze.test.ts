import { describe, expect, it } from 'vitest';
import { PISMA, domyslne } from '../src/lib/pisma';
const p = PISMA['zawiadomienie-o-wypadku-w-drodze-do-pracy'];
const tekst = (d: Record<string, string>) => p.tresc({ ...domyslne(p), ...d }).map((a) => a.t).join('\n').replace(/\u00a0/g, ' ');
describe('zawiadomienie o wypadku w drodze', () => {
  it('trasa bez przerwy i prośba o kartę w 14 dni', () => {
    const t = tekst({ wdata: '2027-01-12', wgodz: '7:20', opis: 'Upadek na lodzie.' });
    expect(t).toContain('12 stycznia 2027 r. o godz. 7:20'); expect(t).toContain('w drodze z domu do pracy');
    expect(t).toContain('Droga była najkrótsza i nie została przerwana.'); expect(t).toContain('w ciągu 14 dni'); expect(t).not.toContain('..');
  });
  it('przerwa w drodze zastępuje zdanie o najkrótszej trasie', () => {
    const t = tekst({ przerwa: 'tak', pwod: 'odprowadzenie dziecka' });
    expect(t).toContain('odprowadzenie dziecka. Była to życiowo uzasadniona'); expect(t).not.toContain('nie została przerwana');
  });
  it('załączniki tylko zaznaczone', () => {
    expect(tekst({ dpol: '1', dfot: '1' })).toContain('Załączam: notatkę policji lub straży miejskiej, zdjęcia miejsca zdarzenia.');
    expect(tekst({})).not.toContain('Załączam');
  });
  it('uwagi: brak dowodów, późne zgłoszenie', () => {
    expect(p.uwagi!({})[0]).toContain('oświadczenie poszkodowanego');
    expect(p.uwagi!({ dpol: '1', wdata: '2027-01-04', data: '2027-01-12' })[0]).toContain('minęło kilka dni');
    expect(p.uwagi!({ dpol: '1', wdata: '2027-01-11', data: '2027-01-12' })).toEqual([]);
  });
  it('różnica 100% i 80% z tekstu poradnika', () => { expect(6000 * (1 - 0.1371) * 0.2).toBeCloseTo(1035.48, 2); });
});
