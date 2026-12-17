import { describe, expect, test } from 'vitest';
import { oplataRezerwacyjnaMaks, procentCeny, rozliczenie } from '../src/lib/zadatek';

describe('zadatek a zaliczka', () => {
  test('zadatek – wina kupującego: przepada', () => {
    const w = rozliczenie('zadatek', 'wina-kupujacego', 50000);
    expect(w.sprzedajacyZatrzymuje).toBe(50000);
    expect(w.kupujacyOdzyskuje).toBe(0);
  });
  test('zadatek – wina sprzedającego: dwukrotność', () => {
    const w = rozliczenie('zadatek', 'wina-sprzedajacego', 50000);
    expect(w.kupujacyOdzyskuje).toBe(100000);
    expect(w.nadwyzka).toBe(50000);
  });
  test('zadatek – bez winy i wykonanie umowy', () => {
    expect(rozliczenie('zadatek', 'bez-winy', 50000).kupujacyOdzyskuje).toBe(50000);
    const w = rozliczenie('zadatek', 'wykonana', 50000, 600000);
    expect(w.doZaplaty).toBe(550000);
    expect(w.podstawa).toBe('art. 394 § 2 KC');
  });
  test('zaliczka – zawsze wraca, odszkodowanie przy winie', () => {
    const w = rozliczenie('zaliczka', 'wina-kupujacego', 50000);
    expect(w.kupujacyOdzyskuje).toBe(50000);
    expect(w.odszkodowanie).toBe(true);
    expect(rozliczenie('zaliczka', 'bez-winy', 50000).odszkodowanie).toBe(false);
  });
  test('procent ceny i opłata rezerwacyjna', () => {
    expect(procentCeny(60000, 600000)).toBe(10);
    expect(oplataRezerwacyjnaMaks(650000)).toBe(6500);
  });
});
