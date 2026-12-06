// Dział spadku – mieszkanie przejmuje jeden spadkobierca, pozostałych spłaca.
// KC art. 1035 (do działu stosuje się przepisy o współwłasności), art. 1037 (umowa – przy nieruchomości akt notarialny –
//   albo sąd), art. 212 § 2–3 (spłaty; raty łącznie max 10 lat), art. 1039–1042 (zaliczenie darowizn na schedę).
// PCC (Dz.U. 2026 poz. 191): art. 1 ust. 1 pkt 1 lit. f (dział – w części dotyczącej spłat i dopłat), art. 4 pkt 5
//   (płaci ten, kto nabywa ponad udział), art. 6 ust. 1 pkt 5 (podstawa – wartość rynkowa nabyta ponad udział),
//   art. 7 ust. 1 pkt 2 lit. a (2% – nieruchomości).
// Podatek od spadków i darowizn: art. 1 ust. 1 pkt 4 i art. 7 ust. 6 (nieodpłatne zniesienie współwłasności – nadwyżka
//   ponad udział), art. 4 ust. 1 pkt 15 (I grupa – zwolnienie bez zgłoszenia).
// PIT: art. 10 ust. 7 (dział do wysokości udziału to nie nabycie ani zbycie), art. 10 ust. 5 (spadek – 5 lat liczone
//   od nabycia przez spadkodawcę).
// UKSC art. 51 (wniosek o dział 500 zł, zgodny projekt 300 zł; ze zniesieniem współwłasności 1000/600 zł), art. 42 (wpis
//   własności w KW 200 zł). Taksa: § 2 ust. 3 pkt 2 rozporządzenia (przy działach – wartość całego majątku).
import { r2 } from './format';
import { kosztWypisu, taksaPelna, VAT, WNIOSEK_KW, OPLATA_WPIS } from './koszty-mieszkania';

export type Tryb = 'notariusz' | 'sadZgodny' | 'sadSporny';

export interface DaneDzialu {
  /** wartość rynkowa mieszkania */
  wartosc: number;
  /** udział osoby przejmującej mieszkanie w %, np. 50 */
  udzial: number;
  /** liczba pozostałych spadkobierców (do podziału spłat po równo) */
  pozostali: number;
  tryb: Tryb;
  /** bez spłat – pozostali oddają udziały za darmo */
  bezSplat?: boolean;
  /** pozostali to osoby z I grupy podatkowej (rodzeństwo, rodzic, małżonek…) */
  grupaI?: boolean;
  /** część mieszkania należy do kogoś z innego tytułu (np. żyjący rodzic – połowa z małżeńskiej wspólności) */
  zeZniesieniem?: boolean;
  /** rok działu – do liczenia 5 lat w PIT */
  rok: number;
}

export interface WynikDzialu {
  nadwyzka: number;
  splaty: number;
  splataNaOsobe: number;
  pcc: number;
  notariusz: number;
  sad: number;
  ksiega: number;
  razem: number;
  /** od 1 stycznia tego roku sprzedaż części dokupionej w dziale bez PIT */
  pitWolneOd: number;
  sdUwaga: string;
}

/** PCC i podatek liczone do pełnych złotych (Ordynacja podatkowa art. 63 § 1). */
const pelne = (x: number) => Math.floor(x + 0.5);

export function dzialSpadku(d: DaneDzialu): WynikDzialu {
  const w = Math.max(0, d.wartosc);
  const u = Math.min(100, Math.max(0, d.udzial)) / 100;
  const nadwyzka = r2(w * (1 - u));
  const splaty = d.bezSplat ? 0 : nadwyzka;
  const pozostali = Math.max(1, Math.round(d.pozostali));
  const pcc = splaty > 0 ? pelne(pelne(nadwyzka) * 0.02) : 0;

  let notariusz = 0, sad = 0;
  if (d.tryb === 'notariusz') {
    const t = taksaPelna(w, !!d.grupaI);
    const wypisy = kosztWypisu(8) * (pozostali + 2);
    notariusz = r2((t + wypisy + WNIOSEK_KW) * (1 + VAT));
  } else {
    const zgodny = d.tryb === 'sadZgodny';
    sad = d.zeZniesieniem ? (zgodny ? 600 : 1000) : (zgodny ? 300 : 500);
  }
  const ksiega = nadwyzka > 0 ? OPLATA_WPIS : 0;

  const sdUwaga = !d.bezSplat || nadwyzka === 0 ? ''
    : d.grupaI ? 'Bez spłat od najbliższej rodziny – zwolnienie z podatku od spadków i darowizn, bez zgłoszenia do urzędu.'
      : 'Bez spłat od osób spoza I grupy – od nadwyżki ponad udział należy się podatek od spadków i darowizn.';

  return {
    nadwyzka, splaty, splataNaOsobe: r2(splaty / pozostali), pcc, notariusz, sad, ksiega,
    razem: r2(pcc + notariusz + sad + ksiega),
    pitWolneOd: d.rok + 6,
    sdUwaga,
  };
}
