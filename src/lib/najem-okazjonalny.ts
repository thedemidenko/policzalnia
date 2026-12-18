// Najem okazjonalny – ustawa o ochronie praw lokatorów (t.j. Dz.U. 2023 poz. 725):
// art. 19a ust. 1 (właściciel – osoba fizyczna bez działalności w zakresie najmu, czas oznaczony do 10 lat),
// ust. 2 (oświadczenie o poddaniu się egzekucji w akcie notarialnym, lokal zastępczy, zgoda jego właściciela),
// ust. 4–5 (kaucja do 6-krotności czynszu, zwrot w miesiąc od opróżnienia), ust. 7 (taksa za oświadczenie
// najwyżej 1/10 minimalnego wynagrodzenia); art. 19b (zgłoszenie do urzędu skarbowego w 14 dni od rozpoczęcia najmu);
// art. 19d (żądanie opróżnienia – termin min. 7 dni, potem klauzula wykonalności); art. 19e w zw. z art. 6 ust. 3
// (waloryzacja kaucji przy zwrocie); art. 6 ust. 1 (zwykły najem – kaucja do 12-krotności).
// Koszty: taksa – rozporządzenie MS w sprawie maksymalnych stawek taksy notarialnej (§ 12 wypisy, § 13 pkt 1 lit. b
// poświadczenie podpisu), VAT 23%; klauzula – art. 71 pkt 1 u.k.s.c. (50 zł); komornik – art. 34 ust. 1 ustawy
// o kosztach komorniczych (1500 zł od wniosku o opróżnienie lokalu mieszkalnego).
import { kosztWypisu, VAT } from './koszty-mieszkania';

const r2 = (x: number) => Math.round(Math.round(x * 1e6) / 1e4) / 100;

/** Minimalne wynagrodzenie – 2026: 4806 zł, 2027: 4950 zł (Dz.U. 2026 poz. 1213). */
export const PLACA_MINIMALNA: Record<number, number> = { 2026: 4806, 2027: 4950 };
export const KAUCJA_OKAZJONALNY = 6;
export const KAUCJA_ZWYKLY = 12;
export const PODPIS = 60;
export const KLAUZULA = 50;
export const KOMORNIK_EKSMISJA = 1500;
export const DNI_ZGLOSZENIA = 14;
export const MAKS_LAT = 10;

/** Najwyższa taksa netto za oświadczenie o poddaniu się egzekucji (art. 19a ust. 7). */
export const taksaOswiadczenia = (rok: number) => r2((PLACA_MINIMALNA[rok] ?? PLACA_MINIMALNA[2026]) / 10);

export interface DaneNajmu {
  czynsz: number; // miesięczny czynsz najmu (bez opłat niezależnych od właściciela)
  krotnosc: number; // ile czynszów kaucji (0–6)
  rok: number; // rok wizyty u notariusza
  wypisy: number; // liczba wypisów aktu (zwykle 2: dla właściciela i najemcy)
  stronAktu: number; // strony aktu (zwykle 2–4)
  podpisWlasciciela: boolean; // poświadczenie podpisu właściciela lokalu zastępczego (na żądanie wynajmującego)
  start: string; // data rozpoczęcia najmu, RRRR-MM-DD
}

export interface Pozycja { nazwa: string; netto: number; brutto: number }

export function najemOkazjonalny(d: DaneNajmu) {
  const czynsz = Math.max(0, d.czynsz);
  const krotnosc = Math.min(KAUCJA_OKAZJONALNY, Math.max(0, d.krotnosc));
  const pozycje: Pozycja[] = [];
  const dodaj = (nazwa: string, netto: number) => pozycje.push({ nazwa, netto: r2(netto), brutto: r2(netto * (1 + VAT)) });
  dodaj('Oświadczenie o poddaniu się egzekucji (maks.)', taksaOswiadczenia(d.rok));
  const wypisy = Math.max(0, Math.round(d.wypisy));
  if (wypisy > 0) dodaj(`Wypisy aktu (${wypisy} × ${Math.max(1, Math.ceil(d.stronAktu))} str.)`, wypisy * kosztWypisu(Math.max(1, d.stronAktu)));
  if (d.podpisWlasciciela) dodaj('Poświadczenie podpisu właściciela lokalu zastępczego', PODPIS);
  const notariusz = r2(pozycje.reduce((s, p) => s + p.brutto, 0));

  const t = new Date(d.start + 'T12:00:00Z');
  const ok = !Number.isNaN(t.getTime());
  const plus = (dni: number) => { const x = new Date(t); x.setUTCDate(x.getUTCDate() + dni); return x.toISOString().slice(0, 10); };
  const koniecMaks = () => { const x = new Date(t); x.setUTCFullYear(x.getUTCFullYear() + MAKS_LAT); x.setUTCDate(x.getUTCDate() - 1); return x.toISOString().slice(0, 10); };

  return {
    pozycje,
    notariusz,
    kaucja: r2(czynsz * krotnosc),
    kaucjaMaks: r2(czynsz * KAUCJA_OKAZJONALNY),
    kaucjaMaksZwykly: r2(czynsz * KAUCJA_ZWYKLY),
    terminUS: ok ? plus(DNI_ZGLOSZENIA) : '',
    najdluzejDo: ok ? koniecMaks() : '',
  };
}

/** Zwrot kaucji po waloryzacji (art. 6 ust. 3 w zw. z art. 19e): czynsz z dnia zwrotu × krotność, nie mniej niż pobrano. */
export function zwrotKaucji(kaucja: number, czynszPrzyWplacie: number, czynszPrzyZwrocie: number, potracenia = 0) {
  const krot = czynszPrzyWplacie > 0 ? kaucja / czynszPrzyWplacie : 0;
  const zwaloryzowana = r2(Math.max(kaucja, czynszPrzyZwrocie * krot));
  return { zwaloryzowana, doZwrotu: r2(Math.max(0, zwaloryzowana - Math.max(0, potracenia))) };
}

/** Szacunek kosztów wyegzekwowania wyprowadzki (art. 19d): żądanie z poświadczonym podpisem, klauzula, komornik. */
export function kosztyOproznienia() {
  const zadanie = r2(PODPIS * (1 + VAT));
  return { zadanie, klauzula: KLAUZULA, komornik: KOMORNIK_EKSMISJA, razem: r2(zadanie + KLAUZULA + KOMORNIK_EKSMISJA) };
}
