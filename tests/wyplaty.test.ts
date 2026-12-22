import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DNI_800, DNI_EMERYTURA, najblizsza, rokWyplat, roboczyPrzed, wyplata } from '../src/lib/wyplaty';
import { czyRoboczy } from '../src/lib/kalendarz';
const m = (r: number, mi: number, dni: number[]) => dni.map((d) => wyplata(r, mi, d).przelew.slice(5));
describe('terminy wypłat z ZUS', () => {
  it('emerytury: grudzień 2026 jak w komunikacie ZUS (1, 4, 10, 15, 18 i 23 grudnia)', () => {
    expect(m(2026, 12, DNI_EMERYTURA)).toEqual(['12-01', '12-04', '12-10', '12-15', '12-18', '12-23']);
  });
  it('emerytury: marzec 2026 – 1 marca wypłacono 27 lutego, 15 marca – 13 marca (komunikat ZUS)', () => {
    expect(m(2026, 3, DNI_EMERYTURA)).toEqual(['02-27', '03-06', '03-10', '03-13', '03-20', '03-25']);
  });
  it('emerytury: styczeń 2027 – 31 grudnia, 5 i 8 stycznia', () => {
    expect(rokWyplat(1)[0].przelew).toBe('2026-12-31'); expect(m(2027, 1, DNI_EMERYTURA).slice(1)).toEqual(['01-05', '01-08', '01-15', '01-20', '01-25']);
  });
  it('800 plus: lipiec i sierpień 2026 jak w opublikowanym harmonogramie', () => {
    expect(m(2026, 7, DNI_800)).toEqual(['07-02', '07-03', '07-07', '07-09', '07-10', '07-14', '07-16', '07-17', '07-20', '07-22']);
    expect(m(2026, 8, DNI_800)).toEqual(['07-31', '08-04', '08-07', '08-07', '08-12', '08-14', '08-14', '08-18', '08-20', '08-21']);
  });
  it('800 plus: 2 stycznia 2027 → 31 grudnia 2026', () => {
    expect(wyplata(2027, 1, 2)).toMatchObject({ przelew: '2026-12-31', wczesniej: true, powod: 'sobota' });
  });
  it('każdy przelew w dzień roboczy, nigdy po terminie', () => {
    for (let d = 1; d <= 28; d++) for (const w of rokWyplat(d)) { expect(czyRoboczy(w.przelew)).toBe(true); expect(w.przelew <= w.termin).toBe(true); }
  });
  it('Aktywny rodzic: ostatni dzień roboczy miesiąca', () => {
    expect(rokWyplat(0).map((w) => w.przelew.slice(5))).toEqual(['01-29', '02-26', '03-31', '04-30', '05-31', '06-30', '07-30', '08-31', '09-30', '10-29', '11-30', '12-31']);
  });
  it('najbliższa wypłata pomija miniony przelew wysłany wcześniej', () => {
    expect(najblizsza(20, '2026-12-19').przelew).toBe('2027-01-20');
    expect(najblizsza(2, '2026-12-22').przelew).toBe('2026-12-31');
    expect(najblizsza(2, '2027-01-01').przelew).toBe('2027-02-02');
    expect(roboczyPrzed('2027-03-28')).toBe('2027-03-26');
  });
  it('tabele na stronie wypłat i w poradniku 800 plus zgadzają się z wyliczeniem', () => {
    const wiersze = (plik: string, kol: number) => readFileSync(plik, 'utf8').split('\n').filter((l) => /^\| (styczeń|luty|marzec|kwiecień|maj|czerwiec|lipiec|sierpień|wrzesień|październik|listopad|grudzień) \|/.test(l) && l.split('|').length === kol + 3).map((l) => l.split('|').slice(2, -1).map((c) => parseInt(c.replace(/\*/g, ''), 10)));
    const oczek = (dni: number[]) => Array.from({ length: 12 }, (_, i) => dni.map((d) => +wyplata(2027, i + 1, d).przelew.slice(8)));
    expect(wiersze('src/content/terminarz/wyplaty-swiadczen.md', 6)).toEqual(oczek(DNI_EMERYTURA));
    expect(wiersze('src/content/poradniki/800-plus.md', 10)).toEqual(oczek(DNI_800));
  });
});
