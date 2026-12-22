import { describe, expect, test } from 'vitest';
import { estTarif2026, estSplitting2026, estZProgresja, soli, kosztyPracy, zwrotNiemcy, LIMIT_PL_SAMOTNIE, LIMIT_PL_MALZENSTWO } from '../src/lib/podatek-niemcy';

describe('niemiecki podatek dochodowy 2026', () => {
  test('taryfa §32a: Grundfreibetrag 12 348 €, ciągłość na granicach stref', () => {
    expect(estTarif2026(12348)).toBe(0);
    expect(estTarif2026(17799)).toBe(1034);
    expect(estTarif2026(30000)).toBe(4217);
    expect(estTarif2026(69878)).toBe(18213);
    expect(estTarif2026(100000)).toBe(30864);
    expect(estSplitting2026(60000)).toBe(2 * estTarif2026(30000));
  });

  test('Progressionsvorbehalt podnosi stawkę, Soli dopiero ponad Freigrenze', () => {
    expect(estZProgresja(30000, 0, false)).toBe(4217);
    expect(estZProgresja(30000, 10000, false)).toBeGreaterThan(4217);
    expect(soli(20000, false)).toBe(0);
    expect(soli(21000, false)).toBeCloseTo(77.35, 2);
    expect(soli(40000, true)).toBe(0);
  });

  test('koszty pracy: 0,38 €/km, jeden przejazd do domu tygodniowo, nocleg do 1000 €, minimum 1230 €', () => {
    expect(kosztyPracy({}).przyjete).toBe(1230);
    expect(kosztyPracy({ kmDojazd: 15, dniPracy: 220 }).dojazd).toBe(1254);
    expect(kosztyPracy({ kmDom: 450, przejazdyDom: 44 }).dom).toBe(7524);
    expect(kosztyPracy({ noclegMies: 1500, miesiaceNoclegu: 12 }).nocleg).toBe(12000);
  });

  test('limity §1 ust. 3 dla Polski (3/4 Grundfreibetrag)', () => {
    expect(LIMIT_PL_SAMOTNIE).toBe(9261);
    expect(LIMIT_PL_MALZENSTWO).toBe(18522);
    expect(zwrotNiemcy({ brutto: 36000, malzenstwo: true, dochodPlMalzonka: 25000 }).splitting).toBe(false);
    expect(zwrotNiemcy({ brutto: 36000, malzenstwo: true, dochodPlMalzonka: 8000 }).splitting).toBe(true);
  });

  test('zwrot: podwójne gospodarstwo, Splitting z małżonkiem w Polsce, praca przez pół roku', () => {
    expect(zwrotNiemcy({ brutto: 36000 }).zwrot).toBe(0);
    expect(zwrotNiemcy({ brutto: 36000, kmDojazd: 5, dniPracy: 220, kmDom: 450, przejazdyDom: 44, noclegMies: 450, miesiaceNoclegu: 12 }).zwrot).toBe(3029);
    expect(zwrotNiemcy({ brutto: 36000, malzenstwo: true, klasa: 'I' }).zwrot).toBe(3123);
    expect(zwrotNiemcy({ brutto: 18000, miesiace: 6 }).zwrot).toBe(1662);
    expect(zwrotNiemcy({ brutto: 36000, pobrany: 4000 }).zwrot).toBe(419);
    // §32b ust. 1 pkt 5: polski dochód podnosi stawkę także bez Splittingu, a dochód małżonka bez Splittingu się nie liczy
    const zPl = zwrotNiemcy({ brutto: 36000, dochodPl: 5000 });
    expect(zPl.podatek).toBeGreaterThan(3581);
    expect(zwrotNiemcy({ brutto: 36000, malzenstwo: true, dochodPlMalzonka: 25000 }).podatek).toBe(3581);
  });
});
