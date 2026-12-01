// PIT-38 – podatek od zysków kapitałowych (ustawa o PIT, Dz.U. 2026 poz. 592):
// art. 30b ust. 1–2 – 19% od dochodu z akcji, ETF, obligacji, pochodnych (przychody − koszty, FIFO – ust. 7–7a);
// art. 30b ust. 1a–1b, 5d, art. 22 ust. 14–16 – kryptowaluty osobno: 19%, nadwyżka kosztów przechodzi na kolejny rok,
// bez odliczania straty (art. 9 ust. 3a pkt 2); art. 9 ust. 3 – strata z akcji przez 5 lat, max 50% w roku;
// art. 30a ust. 1 pkt 4, ust. 9 i 11 – dywidendy zagraniczne: 19% minus podatek pobrany za granicą (w praktyce do stawki
// z umowy o unikaniu podwójnego opodatkowania, np. 15% USA). Podstawa i podatek w pełnych złotych (art. 63 Ordynacji).
export const STAWKA = 0.19;

export interface DanePit38 {
  /** przychody i koszty z akcji, ETF, obligacji itp. (PIT-8C + zagraniczni brokerzy) */
  przychod: number;
  koszty: number;
  /** strata z tego źródła z poprzednich lat (jedna kwota) – odliczenie max 50% w roku */
  strataWczesniej?: number;
  /** kryptowaluty: przychody, koszty w roku i nadwyżka kosztów z poprzedniego roku */
  kryptoPrzychod?: number;
  kryptoKoszty?: number;
  kryptoNadwyzka?: number;
  /** dywidendy i odsetki zagraniczne brutto (zł) i stawka pobrana za granicą */
  dywidendy?: number;
  pobrano?: number;
  /** stawka z umowy o unikaniu podwójnego opodatkowania – limit odliczenia */
  stawkaUpo?: number;
}

export function obliczPit38(d: DanePit38) {
  const dochod = Math.round(d.przychod - d.koszty);
  const odliczenieStraty = dochod > 0 ? Math.min(dochod, Math.round((d.strataWczesniej ?? 0) * 0.5)) : 0;
  const podstawa = Math.max(0, dochod - odliczenieStraty);
  const podatek = Math.round(podstawa * STAWKA);
  const strata = dochod < 0 ? -dochod : 0;

  const kk = (d.kryptoKoszty ?? 0) + (d.kryptoNadwyzka ?? 0);
  const kryptoDochod = Math.round((d.kryptoPrzychod ?? 0) - kk);
  const kryptoPodatek = Math.round(Math.max(0, kryptoDochod) * STAWKA);
  const kryptoNaKolejnyRok = kryptoDochod < 0 ? -kryptoDochod : 0;

  const dyw = d.dywidendy ?? 0;
  const limit = Math.min(d.pobrano ?? 0, d.stawkaUpo ?? STAWKA, STAWKA);
  const dywidendyDoplata = Math.max(0, Math.round(dyw * STAWKA - dyw * limit));
  const nadwyzkaZagranica = Math.max(0, Math.round(dyw * ((d.pobrano ?? 0) - Math.min(d.pobrano ?? 0, d.stawkaUpo ?? STAWKA))));

  return { dochod, odliczenieStraty, podstawa, podatek, strata, kryptoDochod, kryptoPodatek, kryptoNaKolejnyRok, dywidendyDoplata, nadwyzkaZagranica, razem: podatek + kryptoPodatek + dywidendyDoplata };
}
