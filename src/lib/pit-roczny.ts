// Rozliczenie roczne PIT za 2026 r. – proste wyliczenia do poradników (bez ulg i wspólnego rozliczenia).
// Ordynacja podatkowa (Dz.U. 2026 poz. 622, zm. poz. 846): art. 54 § 1 pkt 5, 56, 56a (stawka 50% przy korekcie), 57 (opłata
// prolongacyjna = stawka obniżona z dnia decyzji), 63. PIT (Dz.U. 2026 poz. 592): art. 27 ust. 1, 8, 9, 9a, 27g, 30c.
// Ryczałt (Dz.U. 2025 poz. 843): art. 11 ust. 1 i 1a (składki społeczne i 50% zapłaconej zdrowotnej).
import dane from '../data/stawki.json';
import { pit, podatekSkala } from './ikze';
import { PROG, doZlotych, stawkaPodatkowa } from './odsetki-podatkowe';
import { r2 } from './format';

const plus = (n: number) => Math.max(0, n || 0);
const zl = (n: number) => Math.round(plus(n));

/** Odsetki od dopłaty po `dni` dniach od terminu – stawka podstawowa i obniżona (korekta); 0 przy kwocie do progu. */
export function kosztOpoznienia(kwota: number, dni: number, dzien = '2027-05-01') {
  const licz = (s: number) => { const o = (plus(kwota) * plus(dni) * s) / 36500; return o <= PROG ? 0 : doZlotych(o); };
  const stawka = stawkaPodatkowa(dzien), obnizona = stawkaPodatkowa(dzien, 'obnizona');
  return { stawka, obnizona, podstawowe: licz(stawka), polowa: licz(obnizona) };
}

/** Równe raty co 30 dni od terminu płatności: opłata prolongacyjna od każdej raty za czas do jej terminu. */
export function ratyPodatku(kwota: number, rat: number, dzien = '2027-05-01') {
  const n = Math.max(1, Math.round(rat)), stawka = stawkaPodatkowa(dzien, 'obnizona');
  const rata = r2(plus(kwota) / n);
  let oplata = 0;
  for (let k = 1; k <= n; k++) oplata += doZlotych((rata * 30 * k * stawka) / 36500);
  return { rata, oplata, razem: r2(plus(kwota) + oplata), stawka };
}

export const LIMIT_ABOLICYJNA = 1360;

/** Dochody z Polski i z zagranicy: wyłączenie z progresją (art. 27 ust. 8) i odliczenie proporcjonalne (ust. 9, 9a) z ulgą z art. 27g. */
export function dochodyZagraniczne(x: { polska: number; zagranica: number; podatekZagraniczny: number }, rok = 2026) {
  const pl = zl(x.polska), zg = zl(x.zagranica), suma = pl + zg, p = pit(rok);
  const odSumy = Math.round(podatekSkala(suma, p));
  // ust. 8: bez dochodu w Polsce podatek = 0
  const stopa = suma ? Math.round((odSumy / suma) * 10000) / 10000 : 0;
  const progresja = Math.round(stopa * pl);
  const limit = suma ? (odSumy * zg) / suma : 0;
  const odliczenie = r2(Math.min(plus(x.podatekZagraniczny), limit));
  const proporcjonalne = Math.round(odSumy - odliczenie);
  const roznica = Math.max(0, proporcjonalne - progresja);
  const ulga = Math.min(roznica, LIMIT_ABOLICYJNA);
  return { suma, odSumy, stopa, progresja, limit: r2(limit), odliczenie, proporcjonalne, roznica, ulga, poUldze: proporcjonalne - ulga };
}

type Rok = { zdrowotna_liniowy_limit_odliczenia?: { wartosc: number | null } };

/** Podatek firmy za rok: skala (PIT-36) i liniowy (PIT-36L) – dochód przed składkami, społeczne i zdrowotna spoza kosztów. */
export function firmaRocznie(x: { dochod: number; spoleczne: number; zdrowotna: number }, rok = 2026) {
  const limit = (dane.lata as Record<string, Rok>)[String(rok)]?.zdrowotna_liniowy_limit_odliczenia?.wartosc ?? 0;
  const poSpolecznych = plus(x.dochod - plus(x.spoleczne));
  const skalaPodstawa = Math.round(poSpolecznych);
  const odliczona = Math.min(plus(x.zdrowotna), limit);
  const linPodstawa = Math.round(plus(poSpolecznych - odliczona));
  return {
    limit, odliczona, skalaPodstawa, linPodstawa,
    skala: Math.round(podatekSkala(skalaPodstawa, pit(rok))),
    liniowy: Math.round(linPodstawa * 0.19),
  };
}

/** PIT-28 z jedną stawką: przychód − składki społeczne − 50% zapłaconej zdrowotnej. */
export function pit28(x: { przychod: number; stawka: number; spoleczne: number; zdrowotna: number; wplacone: number }) {
  const polowa = r2(plus(x.zdrowotna) / 2);
  const podstawa = Math.round(plus(x.przychod - plus(x.spoleczne) - polowa));
  const podatek = Math.round((podstawa * x.stawka) / 100);
  return { polowa, podstawa, podatek, wynik: Math.round(plus(x.wplacone)) - podatek };
}
