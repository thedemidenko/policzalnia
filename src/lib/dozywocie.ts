// Dożywocie czy darowizna ze służebnością – porównanie kosztów i zachowku.
// Kodeks cywilny (t.j. Dz.U. 2026 poz. 795): art. 296–302 (służebność osobista, mieszkania), art. 888–902 (darowizna,
//   art. 897 niedostatek, art. 898–899 odwołanie), art. 908–916 (dożywocie), art. 991–996 (zachowek: darowizny doliczane,
//   10 lat dla osób spoza kręgu spadkobierców i uprawnionych; art. 995 – stan z chwili darowizny). Dożywocie jest umową
//   odpłatną, więc nie dolicza się go do spadku przy zachowku (SN I NSNc 551/21).
// Taksa: rozporządzenie MS (Dz.U. 2024 poz. 1566 zm. 2026 poz. 1370), § 3 – pełna stawka od wartości (dożywocie,
//   darowizna, służebność); § 12 wypisy; § 15c wniosek do KW 300 zł. Opłaty sądowe: ustawa o kosztach sądowych art. 42 –
//   200 zł od wpisu każdego prawa (art. 45 ust. 2).
// PCC (t.j. Dz.U. 2026 poz. 191): art. 1 ust. 1 pkt 1 lit. e, art. 4 pkt 4, art. 6 ust. 1 pkt 4, art. 7 ust. 1 pkt 2 lit. a –
//   2% wartości rynkowej nieruchomości płaci nabywca; brak zwolnienia dla rodziny. Nieodpłatna służebność nie podlega PCC.
// Podatek od spadków i darowizn (t.j. Dz.U. 2026 poz. 478): art. 4a (grupa zerowa – zwolnienie, przy akcie notarialnym bez
//   zgłoszenia, ust. 4 pkt 2), art. 1 ust. 1 pkt 6 i art. 9 ust. 4 (darczyńca nabywa nieodpłatnie służebność od obdarowanego),
//   art. 7 ust. 1 (ciężary), art. 12 ust. 2 i ust. 1 pkt 1 (od 20.08.2025: 4% wartości rocznie, czas nieokreślony = 10 lat).
import { r2 } from './format';
import { taksaPelna, kosztWypisu, VAT, WNIOSEK_KW, OPLATA_WPIS } from './koszty-mieszkania';
import { obliczDarowizne, type Grupa } from './spadki-darowizny';
import { dziedziczenie } from './zachowek';

/** dziecko, wnuk – grupa zerowa; ziec – zięć/synowa (I grupa); dalsza – np. siostrzeniec, bratanek (II); obcy – III */
export type Kto = 'dziecko' | 'wnuk' | 'ziec' | 'dalsza' | 'obcy';
export const GRUPA: Record<Kto, Grupa> = { dziecko: 'zero', wnuk: 'zero', ziec: 'I', dalsza: 'II', obcy: 'III' };

/** roczna wartość służebności – art. 12 ust. 2 ustawy o podatku od spadków i darowizn */
export const SLUZEBNOSC_ROCZNIE = 0.04;
/** czas nieokreślony – art. 12 ust. 1 pkt 1 */
export const LATA_PODATKOWE = 10;
export const PCC_DOZYWOCIE = 0.02;
const WYPISY = 3, STRON = 8;

export interface DaneDozywocia {
  /** wartość rynkowa nieruchomości */
  wartosc: number;
  kto: Kto;
  /** darowizna z zastrzeżeniem służebności mieszkania dla darczyńcy */
  sluzebnosc?: boolean;
  /** liczba dzieci darczyńcy – łącznie z obdarowanym, jeśli to dziecko */
  dzieci: number;
  /** żyjący małżonek darczyńcy */
  malzonek?: boolean;
  /** ile lat darczyńca może korzystać ze służebności (do wyceny przy zachowku) */
  lataSluzebnosci?: number;
}

export interface KosztyWariantu {
  notariusz: number;
  sad: number;
  podatek: number;
  /** podatek darczyńcy od nieodpłatnie nabytej służebności (poza grupą zerową) */
  podatekDarczyncy: number;
  razem: number;
}

export interface WynikDozywocia {
  darowizna: KosztyWariantu;
  dozywocie: KosztyWariantu;
  /** wartość służebności przyjmowana podatkowo (4% × 10 lat) */
  wartoscSluzebnosci: number;
  /** wartość darowizny doliczana do spadku przy zachowku */
  doZachowku: number;
  /** zachowek dla każdego pozostałego dziecka, gdy darczyńca nie zostawi innego majątku */
  zachowekDziecka: number;
  zachowekMalzonka: number;
  /** liczba dzieci, które mogą żądać zachowku */
  uprawnieniDzieci: number;
  /** obdarowany spoza kręgu spadkobierców – darowiznę dolicza się tylko przy śmierci w ciągu 10 lat */
  limit10lat: boolean;
}

const notariusz = (wartoscTaksy: number) => {
  const netto = wartoscTaksy + WNIOSEK_KW + WYPISY * kosztWypisu(STRON);
  return r2(netto * (1 + VAT));
};

export function porownaj(x: DaneDozywocia): WynikDozywocia {
  const w = Math.max(0, x.wartosc);
  const sl = x.sluzebnosc !== false;
  const grupa = GRUPA[x.kto];
  const wartoscSluzebnosci = sl ? Math.round(w * SLUZEBNOSC_ROCZNIE * LATA_PODATKOWE) : 0;

  // darowizna (+ służebność ustanawiana w tym samym akcie)
  const nD = notariusz(taksaPelna(w) + (sl ? taksaPelna(wartoscSluzebnosci) : 0));
  const sD = OPLATA_WPIS * (sl ? 2 : 1);
  const pD = grupa === 'zero' ? 0 : obliczDarowizne({ grupa, wartosc: w - wartoscSluzebnosci }).podatek;
  const pDarcz = grupa === 'zero' || !sl ? 0 : obliczDarowizne({ grupa, wartosc: wartoscSluzebnosci }).podatek;
  const darowizna = { notariusz: nD, sad: sD, podatek: pD, podatekDarczyncy: pDarcz, razem: r2(nD + sD + pD + pDarcz) };

  // dożywocie (służebność mieszkania wchodzi w treść prawa dożywocia – art. 908 § 2)
  const nZ = notariusz(taksaPelna(w));
  const sZ = OPLATA_WPIS * 2;
  const pZ = Math.floor(w * PCC_DOZYWOCIE + 0.5);
  const dozywocie = { notariusz: nZ, sad: sZ, podatek: pZ, podatekDarczyncy: 0, razem: r2(nZ + sZ + pZ) };

  // zachowek – darowizna doliczana do spadku (art. 993), obniżona o służebność (art. 995 § 1)
  const lata = Math.max(0, x.lataSluzebnosci ?? LATA_PODATKOWE);
  const doZachowku = Math.round(w * (sl ? Math.max(0, 1 - SLUZEBNOSC_ROCZNIE * lata) : 1));
  const dzieci = Math.max(0, Math.floor(x.dzieci));
  const { spadkobiercy } = dziedziczenie({ malzonek: !!x.malzonek, dzieci });
  const dziecko = spadkobiercy.find((s) => s.kto.startsWith('Dziecko'));
  const malz = spadkobiercy.find((s) => s.kto === 'Małżonek');
  const uprawnieniDzieci = x.kto === 'dziecko' ? Math.max(0, dzieci - 1) : dzieci;
  const zachowekDziecka = uprawnieniDzieci && dziecko ? r2(doZachowku * dziecko.udzial / 2) : 0;
  const zachowekMalzonka = malz ? r2(doZachowku * malz.udzial / 2) : 0;
  return { darowizna, dozywocie, wartoscSluzebnosci, doZachowku, zachowekDziecka, zachowekMalzonka, uprawnieniDzieci, limit10lat: x.kto !== 'dziecko' };
}
