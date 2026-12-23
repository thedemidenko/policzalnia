// Urlop rodzicielski łączony z pracą u swojego pracodawcy – Kodeks pracy (Dz.U. 2026 poz. 1245): art. 182¹e (najwyżej 1/2 etatu),
// art. 182¹f § 2 (wydłużenie = tygodnie × wymiar etatu), § 4 (niepełny dzień pomija się), § 7 (praca także w dodanej części:
// dzieli się ją przez 1 − etat), § 1 (limit 82 / 86 tyg.). Ustawa zasiłkowa art. 31 ust. 4a: zasiłek maleje proporcjonalnie do etatu.
// Kwoty brutto. Zasiłek za dzień = 1/30 podstawy × procent.
import { podstawaZasilku, rodzicielskiMaks } from './macierzynski';
import { dodajDni } from './kalendarz';
import { r2 } from './format';

export interface DanePracy { brutto: number; procent: 70 | 81.5; tygodnie: number; etat: number; dalej: boolean }

export function pracaNaRodzicielskim(d: DanePracy) {
  const etat = Math.min(0.5, Math.max(0, d.etat));
  const podst = podstawaZasilku(d.brutto), dzien = (podst * d.procent) / 100 / 30;
  const dni = d.tygodnie * 7;
  // 1e-9: ochrona przed błędem zaokrągleń przy pomijaniu niepełnego dnia
  const dodane = Math.floor(dni * etat + 1e-9);
  const wydluzenie = d.dalej ? Math.floor(dodane / (1 - etat) + 1e-9) : dodane;
  const dniPracy = etat ? dni + (d.dalej ? wydluzenie : 0) : 0;
  const zasilekBezPracy = r2(dzien * dni);
  const zasilek = r2(dzien * (1 - etat) * dni + dzien * (d.dalej ? 1 - etat : 1) * wydluzenie);
  const pensjaMies = r2(d.brutto * etat);
  const pensja = r2((pensjaMies * 12 * dniPracy) / 365);
  return {
    podstawa: podst, dni, wydluzenie, razemDni: dni + wydluzenie, zasilekBezPracy, zasilek,
    zasilekMies: r2(dzien * 30), zasilekMiesPraca: r2(dzien * 30 * (1 - etat)), pensjaMies, pensja, razem: r2(zasilek + pensja),
  };
}

/** „32 tygodnie”, „5 tygodni i 3 dni” */
export function tygodnieDni(dni: number): string {
  const t = Math.floor(dni / 7), d = dni % 7, r10 = t % 10, r100 = t % 100;
  const tt = t === 1 ? '1 tydzień' : `${t} ${r10 >= 2 && r10 <= 4 && (r100 < 12 || r100 > 14) ? 'tygodnie' : 'tygodni'}`;
  const dd = d === 1 ? '1 dzień' : `${d} dni`;
  return !t ? dd : d ? `${tt} i ${dd}` : tt;
}

/** Sprawdzenie wniosku: koniec urlopu, 21 dni przed startem, limit tygodni jednego rodzica, 31 grudnia roku 6. urodzin */
export function sprawdzWniosek(d: { data: string; od: string; tygodnie: number; urodzenie: string; dzieci?: number }) {
  const koniec = dodajDni(d.od, d.tygodnie * 7 - 1);
  const ostatni = `${+d.urodzenie.slice(0, 4) + 6}-12-31`;
  return { koniec, ostatni, wTerminie: d.data <= dodajDni(d.od, -21), najwczesniej: dodajDni(d.data, 21), miesciSie: koniec <= ostatni, zaDlugo: d.tygodnie > rodzicielskiMaks(d.dzieci ?? 1) };
}
