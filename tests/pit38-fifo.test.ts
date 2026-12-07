import { describe, it, expect } from 'vitest';
import { dataTx, fifo, krypto, liczbaTx, parsujTransakcje, potrzebneKursy, rokFifo, typTx } from '../src/lib/pit38-fifo';
import { obliczPit38 } from '../src/lib/pit38';

// kursy „z dnia roboczego przed transakcją” podane wprost
const KURSY: Record<string, number> = { 'USD|2026-01-05': 4.0, 'USD|2026-03-10': 3.9, 'USD|2026-06-15': 3.8, 'USD|2026-02-02': 3.9 };
const kurs = (w: string, d: string) => KURSY[`${w}|${d}`] ?? null;

describe('PIT-38 z transakcji – FIFO', () => {
  it('liczby, daty i typy z różnych zapisów', () => {
    expect([liczbaTx('1 234,56'), liczbaTx('1,234.56'), liczbaTx('1234.5'), liczbaTx('0,005'), liczbaTx('1.234.567'), liczbaTx('-3')]).toEqual([1234.56, 1234.56, 1234.5, 0.005, 1234567, -3]);
    expect([dataTx('2026-03-02 14:30:00'), dataTx('02.03.2026'), dataTx('2026-02-30'), dataTx('03/02/2026')]).toEqual(['2026-03-02', '2026-03-02', null, null]);
    expect([typTx('Market buy'), typTx('SPRZEDAŻ'), typTx('k'), typTx('Dividend (Ordinary)'), typTx('Deposit')]).toEqual(['K', 'S', 'K', null, null]);
  });
  it('FIFO z prowizjami i kursem NBP – przykład liczony ręcznie', () => {
    const p = parsujTransakcje('2026-01-05 K AAPL 10 200 USD 1\n2026-03-10 K AAPL 10 180 USD 1\n2026-06-15 S AAPL 15 220 USD 1');
    expect(p.bledy).toEqual([]);
    const w = fifo(p.transakcje, kurs);
    const s = w.sprzedaze[0];
    expect(s.przychod).toBeCloseTo(12540, 6);
    expect(s.koszt).toBeCloseTo(8004 + 3511.95 + 3.8, 6);
    expect(s.wynik).toBeCloseTo(1020.25, 6);
    expect(w.otwarte).toEqual([{ rachunek: 'rachunek 1', symbol: 'AAPL', ilosc: 5, koszt: expect.closeTo(3511.95, 6) }]);
    const r = rokFifo(w, 2026);
    expect(obliczPit38({ przychod: r.przychod, koszty: r.koszty }).podatek).toBe(194);
  });
  it('CSV z nagłówkiem w stylu brokera – pomija dywidendy i wpłaty, cena z wartości', () => {
    const csv = 'Action,Time,ISIN,Ticker,No. of shares,Price / share,Currency (Price / share),Total\n'
      + 'Deposit,2026-01-02 10:00:00,,,,,,1000\n'
      + 'Market buy,2026-02-02 15:31:02,US0378331005,AAPL,2.5,"180,00",USD,450\n'
      + 'Dividend (Ordinary),2026-02-20 08:00:00,US0378331005,AAPL,2.5,0.25,USD,0.62\n'
      + 'Market sell,2026-06-15 16:00:00,US0378331005,AAPL,1,,USD,220';
    const p = parsujTransakcje(csv);
    expect(p.naglowek).toBe(true);
    expect(p.pominiete).toBe(2);
    expect(p.transakcje.map((t) => [t.typ, t.data, t.symbol, t.ilosc, t.cena, t.waluta])).toEqual([['K', '2026-02-02', 'AAPL', 2.5, 180, 'USD'], ['S', '2026-06-15', 'AAPL', 1, 220, 'USD']]);
    expect(potrzebneKursy(p.transakcje).get('USD')).toEqual({ od: '2026-02-02', do: '2026-06-15' });
  });
  it('sprzedaż bez zakupu i brak kursu', () => {
    const w = fifo(parsujTransakcje('2026-06-15 S MSFT 1 400 USD\n2026-07-01 K XYZ 1 10 EUR').transakcje, kurs);
    expect(w.bledy[0].tekst).toMatch(/MSFT/);
    expect(w.brakKursu).toEqual([{ waluta: 'EUR', data: '2026-07-01' }]);
  });
  it('osobne rachunki to osobne kolejki FIFO', () => {
    const csv = 'data;typ;symbol;ilość;cena;waluta;rachunek\n2026-01-05;K;CDR;10;100;PLN;mBank\n2026-01-06;K;CDR;10;200;PLN;XTB\n2026-02-01;S;CDR;10;250;PLN;XTB';
    const w = fifo(parsujTransakcje(csv).transakcje, kurs);
    expect(w.sprzedaze[0].koszt).toBe(2000);
    expect(w.otwarte.map((o) => o.rachunek)).toEqual(['mBank']);
  });
  it('kryptowaluty – koszty roku bez FIFO, nadwyżka kosztów na kolejny rok', () => {
    const tx = parsujTransakcje('2026-03-10 K BTC 0,1 300000 PLN 50\n2026-06-15 S BTC 0,05 350000 PLN 30\n2026-06-15 K ETH 1 2000 USD 2\n2025-12-30 K SOL 10 500 PLN').transakcje;
    const k = krypto(tx, kurs, 2026);
    expect(k.przychod).toBe(17500);
    expect(k.koszty).toBeCloseTo(30050 + 30 + 2002 * 3.8, 6);
    const p = obliczPit38({ przychod: 0, koszty: 0, kryptoPrzychod: k.przychod, kryptoKoszty: k.koszty, kryptoNadwyzka: 1000 });
    expect(p.kryptoNaKolejnyRok).toBeCloseTo(30050 + 30 + 7607.6 + 1000 - 17500, 2);
  });
});
