// Potrącenia z wynagrodzenia i kwoty wolne od zajęcia komorniczego.
// Pensja: Kodeks pracy art. 87 (kolejność i granice 3/5, 1/2), art. 87¹ (kwoty wolne), art. 91 (potrącenia za zgodą),
// art. 108 § 3 (kary – 1/10 wypłaty po potrąceniach z art. 87 § 1 pkt 1–3).
// Zlecenie i inne świadczenia powtarzające się, które są jedynym źródłem dochodu albo służą utrzymaniu: KPC art. 833 § 2¹.
// Emerytury i renty: ustawa o FUS art. 139–141 (granice od kwoty brutto – art. 140 ust. 7; kwoty wolne – komunikat ZUS).
// Zasiłki z ubezpieczenia chorobowego (chorobowy, opiekuńczy, macierzyński): KPC art. 833 § 5 – jak emerytury.
// Konto bankowe: Prawo bankowe art. 54 ust. 1 (75% płacy minimalnej w miesiącu), alimenty – KPC art. 1083 § 2.
import { r2 } from './format';
import { obliczMiesiac, placaMinimalna } from './wynagrodzenie';
import { nettoEmerytury } from './emerytura';

/** Kwoty emerytur i rent wolne od egzekucji i potrąceń – komunikat Prezesa ZUS z 17.02.2026 (M.P. 2026 poz. 220),
 *  obowiązują od 1.03.2026 do 28.02.2027. Od 1 marca co roku waloryzacja (art. 141 ust. 1a ustawy o FUS). */
export const KWOTY_WOLNE_ZUS = { od: '2026-03-01', do: '2027-02-28', alimenty: 849.42, egzekucja: 1401.57 };

export interface UstawieniaKwotyWolnej {
  rok: number;
  /** PIT-2 złożony – kwota zmniejszająca 300 zł */
  pit2?: boolean;
  /** koszty 300 zł (dojazd z innej miejscowości) */
  podwyzszoneKoszty?: boolean;
  /** uczestnik PPK (2% pracownika, 1,5% pracodawcy) */
  ppk?: boolean;
  /** ulga dla młodych (zerowy PIT) */
  mlodzi?: boolean;
}

const daneMiesiaca = (u: UstawieniaKwotyWolnej, brutto: number) => ({
  rok: u.rok,
  brutto,
  pit2: u.pit2 === false ? 0 : 300,
  podwyzszoneKoszty: !!u.podwyzszoneKoszty,
  ppk: !!u.ppk,
  ppkPracownik: 0.02,
  ppkPracodawca: 0.015,
  zwolnienie: u.mlodzi ? ('mlodzi' as const) : ('brak' as const),
});

/** Płaca minimalna na rękę przy pełnym etacie – podstawa kwot wolnych z art. 87¹ § 1 KP.
 *  Odliczamy składki społeczne, zdrowotną, zaliczkę PIT i wpłatę do PPK – tak jak przy zwykłej wypłacie. */
export const minimalnaNetto = (u: UstawieniaKwotyWolnej) => obliczMiesiac(daneMiesiaca(u, placaMinimalna(u.rok))).netto;

/** Pensja na rękę dla podanego brutto przy tych samych ustawieniach. */
export const nettoPensji = (brutto: number, u: UstawieniaKwotyWolnej) => obliczMiesiac(daneMiesiaca(u, brutto)).netto;

/** Kwota wolna na rachunku bankowym w miesiącu – 75% płacy minimalnej brutto (art. 54 ust. 1 Prawa bankowego). */
export const kwotaWolnaKonta = (rok: number) => r2(placaMinimalna(rok) * 0.75);

export interface Zobowiazania {
  /** miesięczne alimenty (bieżące i zaległe) z tytułu wykonawczego */
  alimenty?: number;
  /** inne długi egzekwowane przez komornika lub urząd skarbowy – kwota, którą wierzyciel chce ściągnąć */
  egzekucja?: number;
  /** zaliczki pieniężne udzielone przez pracodawcę */
  zaliczki?: number;
  /** kary pieniężne z art. 108 KP */
  kary?: number;
  /** potrącenia za pisemną zgodą na rzecz pracodawcy (np. pożyczka z firmy) */
  zgodaPracodawca?: number;
  /** potrącenia za pisemną zgodą na rzecz innych (np. raty, składki) */
  zgodaInne?: number;
}

export type RodzajPotracenia = keyof Zobowiazania;

export interface Pozycja {
  rodzaj: RodzajPotracenia;
  zadane: number;
  potracone: number;
  /** co ograniczyło potrącenie: 'brak' (pełna kwota), 'granica' (ułamek wynagrodzenia), 'kwotaWolna', 'lacznie' */
  ogranicza: 'brak' | 'granica' | 'kwotaWolna' | 'lacznie';
  /** kwota wolna stosowana przy tym rodzaju potrącenia (0 – brak) */
  kwotaWolna: number;
}

export interface WynikPotracen {
  netto: number;
  pozycje: Pozycja[];
  potracone: number;
  zostaje: number;
  /** kwota wolna przy egzekucji innych długów niż alimenty (po proporcji do etatu) */
  kwotaWolna: number;
  /** maksymalne potrącenia: alimenty / inne długi */
  granice: { alimenty: number; egzekucja: number; lacznie: number };
}

const nieuj = (n: number) => Math.max(0, r2(n));

function pozycja(rodzaj: RodzajPotracenia, zadane: number, limity: [number, Pozycja['ogranicza']][], kwotaWolna: number): Pozycja {
  let potracone = zadane, ogranicza: Pozycja['ogranicza'] = 'brak';
  for (const [l, powod] of limity) if (nieuj(l) < potracone) { potracone = nieuj(l); ogranicza = powod; }
  return { rodzaj, zadane, potracone: r2(potracone), ogranicza, kwotaWolna };
}

/** Potrącenia z pensji (oraz ze stałego zlecenia – art. 833 § 2¹ KPC) według art. 87, 87¹, 91 i 108 KP.
 *  `kwotaWolnaPelna` – płaca minimalna netto przy pełnym etacie; przy niepełnym etacie kwoty maleją proporcjonalnie. */
export function potraceniaZPensji(netto: number, kwotaWolnaPelna: number, z: Zobowiazania, etat = 1): WynikPotracen {
  const N = r2(netto), K = r2(kwotaWolnaPelna * etat);
  const g35 = r2(N * 0.6), g12 = r2(N * 0.5);
  const A = pozycja('alimenty', z.alimenty ?? 0, [[g35, 'granica']], 0);
  const E = pozycja('egzekucja', z.egzekucja ?? 0, [[g12, 'granica'], [g35 - A.potracone, 'lacznie'], [N - A.potracone - K, 'kwotaWolna']], K);
  const kZal = r2(K * 0.75);
  const Z = pozycja('zaliczki', z.zaliczki ?? 0, [[g12 - E.potracone, 'granica'], [g35 - A.potracone - E.potracone, 'lacznie'], [N - A.potracone - E.potracone - kZal, 'kwotaWolna']], kZal);
  const poPkt13 = r2(N - A.potracone - E.potracone - Z.potracone);
  const kKar = r2(K * 0.9);
  const KR = pozycja('kary', z.kary ?? 0, [[r2(poPkt13 / 10), 'granica'], [poPkt13 - kKar, 'kwotaWolna']], kKar);
  const po87 = r2(poPkt13 - KR.potracone);
  const DP = pozycja('zgodaPracodawca', z.zgodaPracodawca ?? 0, [[po87 - K, 'kwotaWolna']], K);
  const kInne = r2(K * 0.8);
  const DI = pozycja('zgodaInne', z.zgodaInne ?? 0, [[po87 - DP.potracone - kInne, 'kwotaWolna']], kInne);
  const pozycje = [A, E, Z, KR, DP, DI].filter((p) => p.zadane > 0);
  const potracone = r2(pozycje.reduce((s, p) => s + p.potracone, 0));
  return { netto: N, pozycje, potracone, zostaje: r2(N - potracone), kwotaWolna: K, granice: { alimenty: g35, egzekucja: g12, lacznie: g35 } };
}

/** Zlecenie, dzieło itp. bez ochrony z art. 833 § 2¹ KPC – komornik może zająć całą wypłatę. */
export function potraceniaBezOchrony(netto: number, z: Zobowiazania): WynikPotracen {
  const N = r2(netto);
  const A = pozycja('alimenty', z.alimenty ?? 0, [[N, 'granica']], 0);
  const E = pozycja('egzekucja', z.egzekucja ?? 0, [[N - A.potracone, 'lacznie']], 0);
  const pozycje = [A, E].filter((p) => p.zadane > 0);
  const potracone = r2(A.potracone + E.potracone);
  return { netto: N, pozycje, potracone, zostaje: r2(N - potracone), kwotaWolna: 0, granice: { alimenty: N, egzekucja: N, lacznie: N } };
}

/** Emerytura, renta albo zasiłek z ubezpieczenia chorobowego (art. 139–141 ustawy o FUS, art. 833 § 5 KPC).
 *  Granice liczy się od kwoty brutto (art. 140 ust. 7), a kwota wolna to minimum, które musi zostać na rękę.
 *  `udzialMiesiaca` – część miesiąca objęta świadczeniem (zasiłek za 12 dni z 30 → 0,4): kwoty wolne proporcjonalnie. */
export function potraceniaZeSwiadczenia(brutto: number, netto: number, z: Zobowiazania, udzialMiesiaca = 1): WynikPotracen {
  const B = r2(brutto), N = r2(netto);
  const kA = r2(KWOTY_WOLNE_ZUS.alimenty * udzialMiesiaca), kE = r2(KWOTY_WOLNE_ZUS.egzekucja * udzialMiesiaca);
  const g60 = r2(B * 0.6), g25 = r2(B * 0.25);
  const A = pozycja('alimenty', z.alimenty ?? 0, [[g60, 'granica'], [N - kA, 'kwotaWolna']], kA);
  const E = pozycja('egzekucja', z.egzekucja ?? 0, [[g25, 'granica'], [g60 - A.potracone, 'lacznie'], [N - A.potracone - kE, 'kwotaWolna']], kE);
  const pozycje = [A, E].filter((p) => p.zadane > 0);
  const potracone = r2(A.potracone + E.potracone);
  return { netto: N, pozycje, potracone, zostaje: r2(N - potracone), kwotaWolna: kE, granice: { alimenty: g60, egzekucja: g25, lacznie: g60 } };
}

/** Netto emerytury (zdrowotna 9%, PIT 12% minus 300 zł) – szacunek, jeśli nie podano kwoty z decyzji ZUS. */
export const szacunekNettoEmerytury = nettoEmerytury;

/** Netto zasiłku: bez składek, zaliczka 12% zaokrąglona do złotych (bez kwoty zmniejszającej). */
export const szacunekNettoZasilku = (brutto: number) => r2(brutto - Math.round(Math.round(brutto) * 0.12));

/** Zajęcie konta: co miesiąc wolne 75% płacy minimalnej, przy alimentach – nic (art. 1083 § 2 KPC). */
export function zajecieKonta(wplywy: number, rok: number, alimentacyjny: boolean) {
  const wolne = alimentacyjny ? 0 : kwotaWolnaKonta(rok);
  const zajete = nieuj(wplywy - wolne);
  return { wolne, zajete, zostaje: r2(wplywy - zajete) };
}

/** Ile miesięcy potrwa spłata długu przy stałym potrąceniu (bez odsetek i kosztów, które dalej narastają). */
export const miesiaceSplaty = (dlug: number, miesiecznie: number) => (dlug > 0 && miesiecznie > 0 ? Math.ceil(r2(dlug / miesiecznie)) : null);
