// Zwrot podatku albo dopłata w zeznaniu PIT-37/PIT-36 (skala) jednej osoby – ustawa o PIT (Dz.U. 2026 poz. 592):
// art. 27 – skala 12% / 32%, kwota zmniejszająca 3600 zł; art. 26 ust. 1 – odliczenia od dochodu: składki społeczne (pkt 2),
// internet do 760 zł (pkt 6a, za 2026 r. ostatni raz), darowizny do 6% dochodu (pkt 9), IKZE (art. 26 ust. 1 pkt 2b, limit
// ustawy o IKE/IKZE), rehabilitacyjna i inne; art. 27f – ulga na dzieci z limitem dochodu przy 1 dziecku (56 000 zł; 112 000 zł
// – małżonkowie przez cały rok łącznie i samotny rodzic) i zwrotem niewykorzystanej części do sumy składek społecznych
// i zdrowotnej (ust. 8–9). Podstawa i podatek w pełnych złotych (art. 63 Ordynacji). Termin zwrotu (art. 77 § 1 Ordynacji):
// 45 dni od złożenia elektronicznego, 3 miesiące – papierowego; zeznanie złożone przed 15 lutego uznaje się za złożone 15 lutego
// (art. 45 ust. 1 ustawy o PIT).
import { pit, podatekSkala } from './ikze';
import { limit as limitIk } from './ike';
import { kwotaUlgi } from './wspolne-rozliczenie';

export interface Zrodlo { przychod: number; koszty?: number; spoleczne?: number; zdrowotna?: number; zaliczki?: number }
export type Sytuacja = 'sam' | 'malzenstwo' | 'samotnyRodzic';
export interface DaneZwrotu {
  rok: number;
  zrodla: Zrodlo[];
  ikze?: number;
  internet?: number;
  darowizny?: number;
  /** inne odliczenia od dochodu: rehabilitacyjna, termomodernizacyjna… */
  inne?: number;
  dzieci?: number;
  sytuacja?: Sytuacja;
  /** dochód małżonka (do limitu ulgi na jedno dziecko) */
  dochodMalzonka?: number;
}

const r2 = (n: number) => Math.round(n * 100) / 100;

export function obliczZwrot(d: DaneZwrotu) {
  const p = pit(d.rok);
  const uwagi: string[] = [];
  const z = d.zrodla.filter((x) => x.przychod > 0 || (x.zaliczki ?? 0) > 0);
  const przychod = r2(z.reduce((s, x) => s + x.przychod, 0));
  const koszty = r2(z.reduce((s, x) => s + Math.min(x.koszty ?? 0, x.przychod), 0));
  const spoleczne = r2(z.reduce((s, x) => s + (x.spoleczne ?? 0), 0));
  const zdrowotna = r2(z.reduce((s, x) => s + (x.zdrowotna ?? 0), 0));
  const zaliczki = r2(z.reduce((s, x) => s + (x.zaliczki ?? 0), 0));
  const dochod = r2(Math.max(0, przychod - koszty - spoleczne));
  // odliczenia od dochodu z limitami
  const limIkze = limitIk(d.rok, 'ikze');
  const internet = Math.min(Math.max(0, d.internet ?? 0), d.rok >= 2027 ? 0 : 760);
  const ikze = Math.min(Math.max(0, d.ikze ?? 0), limIkze);
  const inne = Math.max(0, d.inne ?? 0);
  const poInnych = Math.max(0, dochod - internet - ikze - inne);
  const darowizny = Math.min(Math.max(0, d.darowizny ?? 0), r2(dochod * 0.06), poInnych);
  if ((d.ikze ?? 0) > limIkze) uwagi.push(`Odliczenie IKZE ograniczone do limitu wpłat ${limIkze.toLocaleString('pl-PL')} zł.`);
  if ((d.internet ?? 0) > 760 && d.rok < 2027) uwagi.push('Ulga na internet – najwyżej 760 zł rocznie.');
  if ((d.darowizny ?? 0) > darowizny) uwagi.push('Darowizny (pożytek publiczny, kult religijny, krwiodawstwo) odliczysz do 6% dochodu.');
  const odliczenia = r2(internet + ikze + inne + darowizny);
  const podstawa = Math.round(Math.max(0, dochod - odliczenia));
  const podatekSkali = Math.round(podatekSkala(podstawa, p));

  // ulga na dzieci
  const dzieci = Math.max(0, Math.floor(d.dzieci ?? 0));
  let ulga = kwotaUlgi(dzieci);
  if (dzieci === 1) {
    const syt = d.sytuacja ?? 'sam';
    const lim = syt === 'sam' ? 56000 : 112000;
    const doch = syt === 'malzenstwo' ? dochod + Math.max(0, d.dochodMalzonka ?? 0) : dochod;
    if (doch > lim) { ulga = 0; uwagi.push(`Ulga na jedno dziecko przysługuje przy dochodzie do ${lim.toLocaleString('pl-PL')} zł${syt === 'malzenstwo' ? ' (łącznie z małżonkiem)' : ''} – tu ${Math.round(doch).toLocaleString('pl-PL')} zł.`); }
  }
  const ulgaOdliczona = Math.min(ulga, podatekSkali);
  const ulgaZwrot = r2(Math.min(ulga - ulgaOdliczona, spoleczne + zdrowotna));
  const podatek = Math.max(0, Math.round(podatekSkali - ulgaOdliczona));
  const saldo = r2(zaliczki - podatek + ulgaZwrot); // + zwrot, − dopłata

  const prog = p.progi[0].do ?? 120000;
  if (podstawa > prog) uwagi.push(`Część dochodu (${(podstawa - prog).toLocaleString('pl-PL')} zł) jest w drugim progu – 32%.`);
  if (saldo < 0 && z.length > 1) uwagi.push('Dopłata wynika najczęściej z kilku płatników – każdy pobiera zaliczki tak, jakby był jedynym, a PIT-2 złożony u kilku zmniejsza zaliczki kilka razy.');
  if (podstawa <= p.kwota_wolna && zaliczki > 0) uwagi.push(`Dochód mieści się w kwocie wolnej (${p.kwota_wolna.toLocaleString('pl-PL')} zł) – wracają wszystkie zaliczki.`);
  return { przychod, koszty, spoleczne, zdrowotna, dochod, internet, ikze, inne, darowizny, odliczenia, podstawa, podatekSkali, ulga, ulgaOdliczona, ulgaZwrot, podatek, zaliczki, saldo, uwagi, niepewne: p.niepewne };
}

/** Najpóźniejszy dzień zwrotu: 45 dni (elektronicznie) albo 3 miesiące (papier) od złożenia; przed 15.02 liczy się od 15.02. */
export function terminZwrotu(zlozenie: string, elektronicznie: boolean): string {
  const [y] = zlozenie.split('-').map(Number);
  const start = zlozenie < `${y}-02-15` ? `${y}-02-15` : zlozenie;
  const d = new Date(start + 'T12:00:00Z');
  if (elektronicznie) d.setUTCDate(d.getUTCDate() + 45);
  else d.setUTCMonth(d.getUTCMonth() + 3);
  return d.toISOString().slice(0, 10);
}
