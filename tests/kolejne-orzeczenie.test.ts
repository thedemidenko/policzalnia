import { describe, expect, it } from 'vitest';
import { kolejneOrzeczenie } from '../src/lib/kolejne-orzeczenie';

describe('kolejne orzeczenie o niepełnosprawności', () => {
  it('dorosły i dziecko: 2 miesiące przed końcem ważności', () => {
    for (const rodzaj of ['dorosly', 'dziecko'] as const) expect(kolejneOrzeczenie({ rodzaj, wazneDo: '2027-05-20', dzis: '2027-01-10' })).toEqual({ od: '2027-03-20', najdluzej: '2027-11-30', stan: 'za-wczesnie' });
  });
  it('16 lat: 3 miesiące przed końcem ważności', () => {
    expect(kolejneOrzeczenie({ rodzaj: 'szesnascie', wazneDo: '2027-05-20', dzis: '2027-03-01' })).toEqual({ od: '2027-02-20', najdluzej: '2027-11-30', stan: 'teraz' });
  });
  it('krótszy miesiąc i przełom roku', () => {
    expect(kolejneOrzeczenie({ rodzaj: 'dorosly', wazneDo: '2027-04-30', dzis: '2027-02-28' })).toEqual({ od: '2027-02-28', najdluzej: '2027-10-31', stan: 'teraz' });
    expect(kolejneOrzeczenie({ rodzaj: 'dorosly', wazneDo: '2027-08-31', dzis: '2027-01-01' })).toMatchObject({ od: '2027-06-30', najdluzej: '2028-02-29' });
    expect(kolejneOrzeczenie({ rodzaj: 'dorosly', wazneDo: '2027-01-31', dzis: '2027-01-01' })).toMatchObject({ od: '2026-11-30', najdluzej: '2027-07-31' });
  });
  it('ostatni dzień ważności jest jeszcze w terminie, następny już nie', () => {
    expect(kolejneOrzeczenie({ rodzaj: 'dorosly', wazneDo: '2027-05-20', dzis: '2027-05-20' }).stan).toBe('teraz');
    expect(kolejneOrzeczenie({ rodzaj: 'dorosly', wazneDo: '2027-05-20', dzis: '2027-05-21' }).stan).toBe('po-terminie');
  });
});
