// Koszty zakupu mieszkania lub domu.
// Taksa notarialna: rozporządzenie MS w sprawie maksymalnych stawek taksy notarialnej (Dz.U. 2024 poz. 1566,
//   zm. Dz.U. 2026 poz. 1370 – od 5.11.2026): § 3 (skala), § 6 pkt 15a–19 (½ – sprzedaż lokalu mieszkalnego, domu,
//   działki budowlanej, ustanowienie odrębnej własności, umowa deweloperska), § 7 ust. 1 pkt 1 (¼ – hipoteka pod kredyt
//   mieszkaniowy), § 12 (wypisy 12/10/8 zł za stronę), § 15c (wniosek o wpis w KW 300 zł). Do taksy dolicza się VAT 23%.
// PCC: ustawa o PCC (Dz.U. 2026 poz. 191) art. 7 ust. 1 pkt 1 lit. a (2%), pkt 7 lit. b (hipoteka – 19 zł),
//   art. 9 pkt 17 (pierwsze mieszkanie / dom – zwolnienie), art. 2 pkt 4 (sprzedaż z VAT – bez PCC).
// Opłaty sądowe: ustawa o kosztach sądowych w sprawach cywilnych art. 42 (wpis własności, hipoteki – 200 zł),
//   art. 44 (założenie księgi – 100 zł).
// Hipoteka bez notariusza: Prawo bankowe art. 95 ust. 4 – oświadczenie właściciela w formie pisemnej.
import { r2 } from './format';

export const VAT = 0.23;
export const WNIOSEK_KW = 300;
export const OPLATA_WPIS = 200;
export const OPLATA_ZALOZENIE_KW = 100;
export const PCC_HIPOTEKA = 19;

/** Maksymalna stawka z § 3 (pełna). `grupaI` – czynność między osobami z I grupy podatkowej (niższy limit). */
export function taksaPelna(wartosc: number, grupaI = false): number {
  const v = Math.max(0, wartosc);
  let t: number;
  if (v <= 3000) t = 100;
  else if (v <= 10000) t = 100 + 0.03 * (v - 3000);
  else if (v <= 30000) t = 310 + 0.02 * (v - 10000);
  else if (v <= 60000) t = 710 + 0.01 * (v - 30000);
  else if (v <= 1000000) t = 1010 + 0.004 * (v - 60000);
  else if (v <= 2000000) t = 4770 + 0.002 * (v - 1000000);
  else if (v <= 5000000) t = 6770 + 0.0025 * (v - 2000000);
  else t = Math.min(14270 + 0.0015 * (v - 5000000), grupaI ? 15000 : 25000);
  return r2(t);
}

/** Wypis z aktu: 12 zł za strony 1–10, 10 zł za 11–20, 8 zł od 21. (§ 12 ust. 1, od 5.11.2026). */
export const kosztWypisu = (strony: number) => {
  const s = Math.max(0, Math.ceil(strony));
  return Math.min(s, 10) * 12 + Math.min(Math.max(s - 10, 0), 10) * 10 + Math.max(s - 20, 0) * 8;
};

export type Rynek = 'wtorny' | 'pierwotny';

export interface DaneZakupu {
  cena: number;
  rynek: Rynek;
  /** pierwsze mieszkanie lub dom – zwolnienie z PCC (art. 9 pkt 17) */
  pierwsze?: boolean;
  kredyt?: number;
  /** suma hipoteki – zwykle 150–200% kredytu; domyślnie 150% */
  sumaHipoteki?: number;
  /** oświadczenie o hipotece w akcie notarialnym (taksa ¼) – albo pisemnie, bez notariusza */
  hipotekaUNotariusza?: boolean;
  wypisy?: number;
  stronAktu?: number;
  /** prowizja pośrednika w % ceny (netto, doliczamy VAT) */
  posrednik?: number;
  prowizjaBanku?: number;
  wycena?: number;
}

export interface Pozycja { nazwa: string; kwota: number; grupa: 'notariusz' | 'podatki' | 'sad' | 'posrednik' | 'bank'; opis?: string; /** płatne poza kancelarią */ osobno?: boolean }

export interface WynikZakupu {
  pozycje: Pozycja[];
  razem: number;
  procentCeny: number;
  uNotariusza: number;
  /** ile oszczędza ustanowienie hipoteki bez notariusza (taksa + VAT), gdy wybrano notariusza */
  oszczednoscHipoteka: number;
}

export function kosztyZakupu(x: DaneZakupu): WynikZakupu {
  const p: Pozycja[] = [];
  const add = (nazwa: string, kwota: number, grupa: Pozycja['grupa'], opis?: string, osobno = false) => { if (kwota > 0) p.push({ nazwa, kwota: r2(kwota), grupa, opis, ...(osobno ? { osobno } : {}) }); };
  const hipSama = x.hipotekaUNotariusza === false;
  const cena = Math.max(0, x.cena), kredyt = Math.max(0, x.kredyt ?? 0);

  const taksa = r2(taksaPelna(cena) / 2);
  add('Taksa notarialna – umowa sprzedaży', taksa, 'notariusz', '½ stawki maksymalnej');
  add('VAT od taksy', r2(taksa * VAT), 'notariusz');
  const strony = x.stronAktu ?? 8, ile = x.wypisy ?? 4;
  const wypisy = r2(kosztWypisu(strony) * ile);
  add('Wypisy aktu', r2(wypisy * (1 + VAT)), 'notariusz', `${ile} × ${strony} stron, z VAT`);
  add('Wniosek do księgi wieczystej', r2(WNIOSEK_KW * (1 + VAT)), 'notariusz', '300 zł + VAT');

  let oszczednoscHipoteka = 0;
  if (kredyt > 0) {
    const suma = x.sumaHipoteki && x.sumaHipoteki > 0 ? x.sumaHipoteki : r2(kredyt * 1.5);
    const th = r2(taksaPelna(suma) / 4);
    if (x.hipotekaUNotariusza !== false) {
      add('Taksa – oświadczenie o hipotece', th, 'notariusz', `¼ stawki od ${Math.round(suma).toLocaleString('pl-PL')} zł`);
      add('VAT od taksy za hipotekę', r2(th * VAT), 'notariusz');
      oszczednoscHipoteka = r2(th * (1 + VAT));
    }
  }

  if (x.rynek === 'wtorny' && !x.pierwsze) add('PCC 2% od ceny', Math.floor(Math.floor(cena + 0.5) * 0.02 + 0.5), 'podatki'); // pełne złote – art. 63 § 1 Ordynacji
  if (kredyt > 0) add('PCC od hipoteki', PCC_HIPOTEKA, 'podatki', hipSama ? 'płacisz sam w urzędzie skarbowym' : undefined, hipSama);

  if (x.rynek === 'pierwotny') add('Założenie księgi wieczystej', OPLATA_ZALOZENIE_KW, 'sad');
  add('Wpis własności do księgi', OPLATA_WPIS, 'sad');
  if (kredyt > 0) add('Wpis hipoteki do księgi', OPLATA_WPIS, 'sad', hipSama ? 'płacisz sam przy wniosku do sądu' : undefined, hipSama);

  if (x.posrednik) add('Prowizja pośrednika', r2(cena * x.posrednik / 100 * (1 + VAT)), 'posrednik', `${x.posrednik.toLocaleString('pl-PL')}% + VAT`);
  if (kredyt > 0 && x.prowizjaBanku) add('Prowizja banku', r2(kredyt * x.prowizjaBanku / 100), 'bank');
  if (kredyt > 0 && x.wycena) add('Wycena nieruchomości', x.wycena, 'bank');

  const razem = r2(p.reduce((s, q) => s + q.kwota, 0));
  const uNotariusza = r2(p.filter((q) => q.grupa !== 'posrednik' && q.grupa !== 'bank' && !q.osobno).reduce((s, q) => s + q.kwota, 0));
  return { pozycje: p, razem, procentCeny: cena ? r2((razem / cena) * 100) : 0, uNotariusza, oszczednoscHipoteka };
}
