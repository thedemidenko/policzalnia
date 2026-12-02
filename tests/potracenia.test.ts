import { describe, expect, it } from 'vitest';
import {
  kwotaWolnaKonta, miesiaceSplaty, minimalnaNetto, nettoPensji, potraceniaBezOchrony, potraceniaZPensji,
  potraceniaZeSwiadczenia, szacunekNettoZasilku, zajecieKonta,
} from '../src/lib/potracenia';

describe('kwota wolna = płaca minimalna na rękę (art. 87¹ KP)', () => {
  it('2026: 4806 zł brutto → 3605,85 zł (PIT-2, koszty 250 zł, bez PPK)', () => expect(minimalnaNetto({ rok: 2026 })).toBe(3605.85));
  it('2026 z PPK: 3501,73 zł', () => expect(minimalnaNetto({ rok: 2026, ppk: true })).toBe(3501.73));
  it('2026 bez PIT-2: 3305,85 zł; koszty 300 zł: 3611,85 zł; ulga dla młodych: 3773,85 zł', () => {
    expect(minimalnaNetto({ rok: 2026, pit2: false })).toBe(3305.85);
    expect(minimalnaNetto({ rok: 2026, podwyzszoneKoszty: true })).toBe(3611.85);
    expect(minimalnaNetto({ rok: 2026, mlodzi: true })).toBe(3773.85);
  });
  it('2027: 4950 zł brutto → 3703,93 zł', () => expect(minimalnaNetto({ rok: 2027 })).toBe(3703.93));
  it('konto: 75% płacy minimalnej – 3604,50 zł (2026), 3712,50 zł (2027)', () => {
    expect(kwotaWolnaKonta(2026)).toBe(3604.5);
    expect(kwotaWolnaKonta(2027)).toBe(3712.5);
  });
});

describe('pensja – inne długi niż alimenty (zgodność z finwire.pl co do grosza)', () => {
  const K = 3605.85;
  it('9612 zł brutto → 6882,72 netto, komornik 3276,87 zł (połowa ponad kwotę wolną ogranicza kwota wolna)', () => {
    const n = nettoPensji(9612, { rok: 2026 });
    expect(n).toBe(6882.72);
    const w = potraceniaZPensji(n, K, { egzekucja: 100000 });
    expect(w.potracone).toBe(3276.87);
    expect(w.zostaje).toBe(K);
    expect(w.pozycje[0].ogranicza).toBe('kwotaWolna');
  });
  it('12 000 zł brutto: połowa netto 4254,94 zł; alimenty 3/5 = 5105,92 zł', () => {
    const n = nettoPensji(12000, { rok: 2026 });
    expect(potraceniaZPensji(n, K, { egzekucja: 100000 }).potracone).toBe(4254.94);
    expect(potraceniaZPensji(n, K, { alimenty: 100000 }).potracone).toBe(5105.92);
  });
  it('płaca minimalna: przy długach innych niż alimenty 0 zł, przy alimentach 3/5 = 2163,51 zł', () => {
    expect(potraceniaZPensji(K, K, { egzekucja: 5000 }).potracone).toBe(0);
    expect(potraceniaZPensji(K, K, { alimenty: 5000 }).potracone).toBe(2163.51);
  });
  it('pół etatu: kwota wolna 1802,93 zł', () => {
    const w = potraceniaZPensji(3000, K, { egzekucja: 5000 }, 0.5);
    expect(w.kwotaWolna).toBe(1802.93);
    expect(w.potracone).toBe(1197.07);
  });
  it('niski dług – potrąca się tylko tyle, ile wynosi', () => {
    const w = potraceniaZPensji(8000, K, { egzekucja: 700 });
    expect(w.potracone).toBe(700);
    expect(w.pozycje[0].ogranicza).toBe('brak');
  });
});

describe('zbieg potrąceń – kolejność art. 87 § 2 i granice § 3–4', () => {
  const K = 3605.85;
  it('alimenty 1000 + komornik: razem do 3/5, komornik sprawdza kwotę wolną po alimentach', () => {
    // netto 8000: 3/5 = 4800, 1/2 = 4000; po alimentach 7000 – kwota wolna pozwala na 3394,15
    const w = potraceniaZPensji(8000, K, { alimenty: 1000, egzekucja: 50000 });
    expect(w.pozycje.map((p) => p.potracone)).toEqual([1000, 3394.15]);
    expect(w.zostaje).toBe(K);
  });
  it('wysokie alimenty zjadają limit 3/5 – na inne długi zostaje różnica', () => {
    // netto 10 000: 3/5 = 6000, alimenty 5000 → komornik najwyżej 1000
    const w = potraceniaZPensji(10000, K, { alimenty: 5000, egzekucja: 50000 });
    expect(w.pozycje[1]).toMatchObject({ potracone: 1000, ogranicza: 'lacznie' });
  });
  it('zaliczka: razem z egzekucją do 1/2, kwota wolna 75%', () => {
    // netto 6000: komornik 2394,15 (kwota wolna), zaliczka: 1/2 = 3000 − 2394,15 = 605,85; kwota wolna 75% → 6000 − 2394,15 − 2704,39 = 901,46
    const w = potraceniaZPensji(6000, K, { egzekucja: 50000, zaliczki: 2000 });
    expect(w.pozycje.map((p) => p.potracone)).toEqual([2394.15, 605.85]);
  });
  it('kara pieniężna: najwyżej 1/10 wypłaty po potrąceniach z pkt 1–3 i kwota wolna 90%', () => {
    const w = potraceniaZPensji(6000, K, { kary: 900 });
    expect(w.pozycje[0]).toMatchObject({ potracone: 600, ogranicza: 'granica' });
    const niska = potraceniaZPensji(3700, K, { kary: 300 });
    expect(niska.pozycje[0]).toMatchObject({ potracone: 300, ogranicza: 'brak' });
  });
  it('potrącenia za zgodą (art. 91): na rzecz pracodawcy kwota wolna 100%, innych – 80%', () => {
    const w = potraceniaZPensji(4000, K, { zgodaPracodawca: 1000, zgodaInne: 1000 });
    expect(w.pozycje[0].potracone).toBe(394.15);
    // po pierwszym: 3605,85; wolne 80% = 2884,68 → 721,17
    expect(w.pozycje[1].potracone).toBe(721.17);
  });
});

describe('emerytura, renta, zasiłek (ustawa o FUS art. 140–141)', () => {
  it('inne długi: 25% brutto, ale zostaje 1401,57 zł', () => {
    expect(potraceniaZeSwiadczenia(3000, 2670, { egzekucja: 50000 }).potracone).toBe(750);
    const niska = potraceniaZeSwiadczenia(1978.49, 1800.43, { egzekucja: 50000 });
    expect(niska.potracone).toBe(398.86);
    expect(niska.pozycje[0].ogranicza).toBe('kwotaWolna');
  });
  it('alimenty: 60% brutto, zostaje 849,42 zł; razem z innymi długami do 60%', () => {
    expect(potraceniaZeSwiadczenia(3000, 2670, { alimenty: 5000 }).potracone).toBe(1800);
    const zbieg = potraceniaZeSwiadczenia(5000, 4300, { alimenty: 2500, egzekucja: 50000 });
    // 60% = 3000, po alimentach zostaje 500, ale na rękę musi zostać 1401,57 zł → 398,43
    expect(zbieg.pozycje.map((p) => p.potracone)).toEqual([2500, 398.43]);
  });
  it('zasiłek za 12 dni: kwoty wolne proporcjonalnie (12/30)', () => {
    const w = potraceniaZeSwiadczenia(1284, szacunekNettoZasilku(1284), { egzekucja: 5000 }, 12 / 30);
    expect(szacunekNettoZasilku(1284)).toBe(1130);
    expect(w.kwotaWolna).toBe(560.63);
    expect(w.potracone).toBe(321);
  });
});

describe('zlecenie bez ochrony, konto, czas spłaty', () => {
  it('jednorazowe zlecenie – komornik może zająć całość', () => {
    expect(potraceniaBezOchrony(3000, { egzekucja: 10000 }).potracone).toBe(3000);
  });
  it('konto: wolne 3604,50 zł, alimenty – bez kwoty wolnej', () => {
    expect(zajecieKonta(5000, 2026, false)).toEqual({ wolne: 3604.5, zajete: 1395.5, zostaje: 3604.5 });
    expect(zajecieKonta(5000, 2026, true).zajete).toBe(5000);
  });
  it('miesiące spłaty', () => {
    expect(miesiaceSplaty(10000, 1495.82)).toBe(7);
    expect(miesiaceSplaty(10000, 0)).toBeNull();
  });
});
