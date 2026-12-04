// Leasing czy kredyt na samochód – porównanie łącznego kosztu po VAT i podatku.
// Leasing liczy obliczLeasing (art. 23a–23b, 23 ust. 1 pkt 47a, ust. 5a ustawy o PIT).
// Kredyt w firmie: auto jest środkiem trwałym – amortyzacja liniowa 20% rocznie (5 lat),
// odpis w granicach limitu (art. 23 ust. 1 pkt 4), odsetki od kredytu w kosztach w całości,
// VAT od zakupu odliczany raz (50% przy użytku mieszanym, art. 86a ustawy o VAT).
import { obliczLeasing, rataAnnuitetowa, stawkaOszczednosci, LIMITY, VAT, type Kto, type Naped, type Opodatkowanie } from './leasing';

const r2 = (x: number) => Math.round(x * 100) / 100;

export interface DaneLeasingCzyKredyt {
  kto: Kto;
  /** cena auta brutto (z VAT) */
  cenaBrutto: number;
  /** wpłata własna, % ceny */
  wplata: number;
  okres: number;
  /** wykup w leasingu, % ceny netto */
  wykup: number;
  stopaLeasing: number;
  stopaKredyt: number;
  naped?: Naped;
  podatek?: Opodatkowanie;
  vatowiec?: boolean;
}

export interface Wariant {
  /** wszystkie wpłaty: wpłata + raty (+ wykup) */
  wydatek: number;
  rata: number;
  odsetki: number;
  vat: number;
  /** podatek dochodowy zaoszczędzony dzięki kosztom – łącznie */
  tarcza: number;
  /** ta część tarczy, która przypada na okres spłaty */
  tarczaWOkresie: number;
  koszt: number;
}

export function leasingCzyKredyt(d: DaneLeasingCzyKredyt): { leasing: Wariant; kredyt: Wariant; roznica: number; tanszy: 'leasing' | 'kredyt' | 'remis' } {
  const firma = d.kto === 'firma';
  const naped: Naped = d.naped ?? 'spalinowy';
  const podatek: Opodatkowanie = d.podatek ?? 'liniowy';
  const vatowiec = firma && (d.vatowiec ?? true);
  const n = Math.max(1, Math.round(d.okres));
  const netto = r2(d.cenaBrutto / (1 + VAT));

  // --- leasing ---
  const l = obliczLeasing({
    kto: d.kto, cena: netto, wplata: d.wplata, okres: n, wykup: d.wykup, stopa: d.stopaLeasing,
    naped, vatowiec, podatek, wykupDoFirmy: true,
  }, false);
  const kupWOkresie = l.kup - l.kupWykup;
  const leasing: Wariant = {
    wydatek: l.wydatek,
    rata: l.rataBrutto,
    odsetki: r2(l.odsetki * (1 + VAT)),
    vat: l.vatOdliczony,
    tarcza: l.oszczednosc,
    tarczaWOkresie: r2(kupWOkresie * l.stawka),
    koszt: l.kosztRealny,
  };

  // --- kredyt ---
  const wklad = r2((d.cenaBrutto * d.wplata) / 100);
  const kwota = r2(d.cenaBrutto - wklad);
  const rk = r2(rataAnnuitetowa(kwota, 0, n, d.stopaKredyt / 100 / 12));
  const raty = r2(rk * n);
  const odsetki = r2(raty - kwota);
  const vatOdl = !vatowiec ? 0 : naped === 'ciezarowy' ? 1 : 0.5;
  const vat = r2(netto * VAT * vatOdl);
  const kupOn = firma && podatek !== 'ryczalt';
  const stawka = firma ? stawkaOszczednosci(podatek) : 0;
  const wartosc = r2(d.cenaBrutto - vat);
  const limit = naped === 'ciezarowy' ? Infinity : LIMITY[naped];
  const amortyzacja = kupOn ? Math.min(wartosc, limit) : 0;
  const tarcza = r2((amortyzacja + (kupOn ? odsetki : 0)) * stawka);
  const tarczaWOkresie = r2((amortyzacja * Math.min(1, n / 60) + (kupOn ? odsetki : 0)) * stawka);
  const kredyt: Wariant = {
    wydatek: r2(wklad + raty), rata: rk, odsetki, vat, tarcza, tarczaWOkresie,
    koszt: r2(wklad + raty - vat - tarcza),
  };

  const roznica = r2(leasing.koszt - kredyt.koszt);
  return { leasing, kredyt, roznica, tanszy: Math.abs(roznica) < 1 ? 'remis' : roznica < 0 ? 'leasing' : 'kredyt' };
}
