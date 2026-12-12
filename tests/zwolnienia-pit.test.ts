import { describe, it, expect } from 'vitest';
import { POZYCJE, ocen } from '../src/lib/zwolnienia-pit';

describe('Dochody zwolnione z PIT', () => {
  it('identyfikatory są unikalne, limity tylko tam, gdzie trzeba', () => {
    expect(new Set(POZYCJE.map((p) => p.id)).size).toBe(POZYCJE.length);
    for (const p of POZYCJE) if (p.rodzaj === 'limit') expect(p.limit && p.okres).toBeTruthy();
  });

  it('800 plus zwolnione bez limitu', () => {
    const o = ocen('800-plus', 9600);
    expect(o.zwolnione).toBe(9600);
    expect(o.opodatkowane).toBe(0);
  });

  it('ZFŚS: 1000 zł rocznie, nadwyżka opodatkowana', () => {
    expect(ocen('zfss', 800).opodatkowane).toBe(0);
    const o = ocen('zfss', 1500);
    expect(o.zwolnione).toBe(1000);
    expect(o.opodatkowane).toBe(500);
  });

  it('wygrana do 2280 zł, alimenty do 700 zł miesięcznie', () => {
    expect(ocen('wygrana', 2280).opodatkowane).toBe(0);
    expect(ocen('wygrana', 2281).opodatkowane).toBe(1);
    expect(ocen('alimenty-inne', 1000).opodatkowane).toBe(300);
  });

  it('bony z ZFŚS i 13. emerytura opodatkowane w całości', () => {
    expect(ocen('bony-zfss', 300).opodatkowane).toBe(300);
    expect(ocen('emerytura-13', 1978.49).zwolnione).toBe(0);
  });

  it('darowizna poza PIT', () => {
    expect(ocen('darowizna', 50000).werdykt).toBe('Nie wpisujesz do PIT');
  });
});
