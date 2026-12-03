import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import d from '../src/data/wskazniki.json';
import med from '../src/data/mediana.json';
import dec from '../src/data/mediana-decyle.json';
import hist from '../src/data/stopy-nbp-historia.json';
import stopy from '../src/data/stopy-nbp.json';
import stawki from '../src/data/stawki.json';
import zus from '../src/data/odsetki-zus.json';
import { BLOKI, TOKENY, WYKRESY, csvTekst, inflacjaMm, kwota, percentyl, podstaw, podstawHtml, przekroczenie30, rataPrzy, realnie } from '../src/lib/wskazniki';

describe('wskaźniki – spójność z innymi danymi serwisu', () => {
  it('historia stóp NBP zgodna ze stopy-nbp.json od 2015 r.', () => {
    const a = hist.zmiany.filter((z) => (z[0] as string) >= '2015-03-05').map((z) => [z[0], z[1], z[2]]);
    expect(a).toEqual(stopy.zmiany.map((z) => [z.od, z.ref, z.lomb]));
  });
  it('płaca minimalna, stawka godzinowa i 30-krotność zgodne ze stawki.json', () => {
    for (const r of ['2026', '2027'] as const) {
      expect(d.placa_minimalna.find((x) => x[0] === `${r}-01-01`)![1]).toBe(stawki.lata[r].placa_minimalna.wartosc);
      expect(d.stawka_godzinowa.find((x) => x[0] === `${r}-01-01`)![1]).toBe(stawki.lata[r].stawka_godzinowa_min.wartosc);
      expect(d.limit30[r]).toBe(stawki.lata[r].limit_30_krotnosci.wartosc);
    }
    for (const p of zus.placa_minimalna) expect(d.placa_minimalna.find((x) => x[0] === p.od)![1]).toBe(p.kwota);
  });
  it('limity dorabiania = 70% i 130% III kw.', () => {
    const k = d.przecietne_kwartalne['2026'][2]!;
    expect(Math.abs(k * 0.7 - d.dorabianie.dolny)).toBeLessThan(0.5);
    expect(Math.abs(k * 1.3 - d.dorabianie.gorny)).toBeLessThan(0.5);
  });
  it('mediana: 16 województw, 380 powiatów, 9 rosnących decyli', () => {
    expect(med.wojewodztwa.length).toBe(16);
    expect(med.powiaty.length).toBe(380);
    expect(dec.decyle.map((x) => x[0])).toEqual([...dec.decyle.map((x) => x[0])].sort((a, b) => a - b));
    expect(dec.miesiac).toBe(med.miesiac);
    expect(dec.decyle[4][0]).toBe((med.mediana as Record<string, number[]>)[med.miesiac][0]);
  });
  it('GUS: mediana +6,1% r/r, średnia +5,5% r/r w czerwcu 2026', () => {
    expect((7574.76 / med.mediana['2025-06'][0] - 1) * 100).toBeCloseTo(6.1, 1);
    expect((med.srednia['2026-06'][0] / med.srednia['2025-06'][0] - 1) * 100).toBeCloseTo(5.5, 1);
  });
});

describe('wskaźniki – wyliczenia', () => {
  it('percentyl', () => {
    expect(percentyl(7574.76).od).toBeCloseTo(50, 5);
    expect(percentyl(15000).od).toBe(90);
    expect(percentyl(4000).do).toBe(10);
  });
  it('30-krotność: 30 000 zł w 2027 r.', () => {
    // 300 990 / 30 000 = 10,03 → 11. miesiąc; nadwyżka 59 010 zł × 11,26% = 6644,53
    expect(przekroczenie30(30000, 2027)).toEqual({ miesiac: 11, nadwyzka: 59010, skladki: 6644.53, firma: 9595.03 });
    expect(przekroczenie30(25000, 2027)).toBeNull();
  });
  it('rata i realna zmiana', () => {
    expect(rataPrzy(500000, 25, 6)).toBeCloseTo(3221.51, 1);
    expect(realnie(3.1, 3.1)).toBe(0);
    expect(realnie(0, 3.1)).toBeCloseTo(-3.01, 2);
  });
  it('inflacja m/m jak w GUS (wrzesień +0,7, październik −0,4)', () => {
    expect(inflacjaMm(2026, 9)).toBeCloseTo(0.7, 1);
    expect(inflacjaMm(2026, 10)).toBeCloseTo(-0.4, 1);
  });
  it('format', () => { expect(kwota(9317.01)).toBe('9 317,01 zł'); expect(kwota(300990)).toBe('300 990 zł'); });
});

describe('wskaźniki – treść', () => {
  it('każdy token i blok w treści istnieje, każdy wskaźnik ma wykres i CSV', () => {
    const k = 'src/content/wskazniki/';
    for (const f of readdirSync(k)) {
      const t = readFileSync(k + f, 'utf8');
      expect(() => podstaw(t)).not.toThrow();
      for (const m of t.matchAll(/\{\{blok:([a-z0-9_]+)\}\}/g)) expect(BLOKI[m[1]], `${f}: ${m[1]}`).toBeTruthy();
      const slug = f.replace('.md', '');
      expect(WYKRESY[slug], f).toBeTruthy();
      expect(csvTekst(slug).split('\r\n').length).toBeGreaterThan(10);
    }
  });
  it('tokeny nie zawierają NaN ani undefined', () => { for (const [k, v] of Object.entries(TOKENY)) expect(v, k).not.toMatch(/NaN|undefined/); for (const [k, v] of Object.entries(BLOKI)) expect(v, k).not.toMatch(/NaN|undefined/); });
  it('nieznany token przerywa budowanie', () => { expect(() => podstawHtml('{{nie_ma}}')).toThrow(); });
});
