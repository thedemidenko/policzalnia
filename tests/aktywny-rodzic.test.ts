import { describe, it, expect } from 'vitest';
import { aktywnyRodzic, najlepsze, warunekPracy } from '../src/lib/aktywny-rodzic';

const etat = (podstawa: number) => ({ tytul: 'skladki' as const, podstawa });

describe('aktywny rodzic', () => {
  it('oboje na etacie – 1500 zł', () => {
    const w = aktywnyRodzic({ wiekMies: 14, a: etat(6000), b: etat(5000) });
    expect(najlepsze(w)).toMatchObject({ kod: 'praca', kwota: 1500 });
  });
  it('drugi rodzic poniżej 50% minimalnej – tylko 500 zł', () => {
    const w = aktywnyRodzic({ wiekMies: 14, a: etat(9000), b: etat(2000) });
    expect(w.find((x) => x.kod === 'praca')!.przysluguje).toBe(false);
    expect(najlepsze(w)).toMatchObject({ kod: 'dom', kwota: 500 });
  });
  it('urlop wychowawczy drugiego rodzica nie liczy się', () => {
    expect(warunekPracy({ wiekMies: 14, a: etat(9000), b: { tytul: 'brak' } }).ok).toBe(false);
  });
  it('JDG preferencyjna 30% + etat – wystarcza, gdy łącznie ≥ 100%', () => {
    expect(warunekPracy({ wiekMies: 20, a: etat(3500), b: { tytul: 'preferencyjne', podstawa: 1441.8 }, rok: 2026 }).ok).toBe(true);
    expect(warunekPracy({ wiekMies: 20, a: etat(3000), b: { tytul: 'ulga-na-start' }, rok: 2026 }).ok).toBe(false);
  });
  it('rok 2027 – minimalna 4950 zł', () => {
    expect(warunekPracy({ wiekMies: 20, a: etat(4900), samodzielnie: true, rok: 2027 }).ok).toBe(false);
    expect(warunekPracy({ wiekMies: 20, a: etat(4900), samodzielnie: true, rok: 2026 }).ok).toBe(true);
  });
  it('rolnik KRUS = 100%', () => {
    expect(warunekPracy({ wiekMies: 20, a: { tytul: 'krus' }, samodzielnie: true }).ok).toBe(true);
  });
  it('żłobek – nie więcej niż opłata, limit 2200 zł', () => {
    expect(najlepsze(aktywnyRodzic({ wiekMies: 8, zlobek: true, oplata: 1200, a: etat(6000), b: etat(6000) }))).toMatchObject({ kod: 'zlobek', kwota: 1200 });
    const drogi = aktywnyRodzic({ wiekMies: 20, zlobek: true, oplata: 2500, a: etat(6000), b: etat(6000) });
    expect(drogi.find((x) => x.kod === 'zlobek')!.przysluguje).toBe(false);
    expect(najlepsze(drogi)).toMatchObject({ kod: 'dom', kwota: 500 });
  });
  it('wiek poza 12–35 miesiącami', () => {
    expect(najlepsze(aktywnyRodzic({ wiekMies: 11, a: etat(6000), b: etat(6000) }))).toBeNull();
    expect(najlepsze(aktywnyRodzic({ wiekMies: 36, a: etat(6000), b: etat(6000) }))).toBeNull();
  });
  it('opieka naprzemienna i niepełnosprawność', () => {
    expect(najlepsze(aktywnyRodzic({ wiekMies: 24, niepelnosprawne: true, naprzemienna: true, samodzielnie: true, a: etat(6000) }))).toMatchObject({ kwota: 950 });
  });
});
