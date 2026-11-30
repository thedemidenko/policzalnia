// Samochód osobowy w firmie (zakup na własność) – roczne koszty podatkowe i VAT.
// Ustawa o PIT (Dz.U. 2026 poz. 592): art. 23 ust. 1 pkt 4 – odpisy kosztem do wartości 100 000 / 150 000 / 225 000 zł,
// pkt 46a – przy użytku mieszanym 75% wydatków eksploatacyjnych, ust. 5a – nieodliczony VAT wlicza się do wydatków,
// art. 22g ust. 3 – nieodliczony VAT zwiększa wartość początkową; stawka amortyzacji samochodu 20% (KŚT 741).
// Ustawa o VAT (Dz.U. 2026 poz. 1263): art. 86a – 50% VAT przy użytku mieszanym, 100% przy wyłącznym użytku firmowym
// (ewidencja przebiegu + VAT-26) albo przy konstrukcji wykluczającej użytek prywatny (np. N1 z jednym rzędem siedzeń i przegrodą).
import { LIMITY_AUTA } from './amortyzacja';

export const VAT = 0.23;
export type NapedAuta = keyof typeof LIMITY_AUTA | 'ciezarowy';
export type Uzytek = 'mieszany' | 'firma';

export interface DaneAuta {
  cena: number; // netto
  naped: NapedAuta;
  uzytek: Uzytek;
  eksploatacja: number; // roczne wydatki netto z VAT 23% (paliwo, serwis, opony)
  stawka: number; // krańcowa oszczędność podatku i składki (np. 0.21)
}

export interface WynikAuta {
  vatZakup: number; // VAT odliczony przy zakupie
  wartosc: number; // wartość początkowa (netto + nieodliczony VAT)
  odpis: number; // pełny odpis roczny 20%
  odpisKoszt: number; // część odpisu w kosztach
  odpisPoza: number; // część odpisu ponad limit
  eksplKoszt: number; // wydatki eksploatacyjne w kosztach
  vatEkspl: number; // VAT odliczony od eksploatacji (rocznie)
  oszczednosc: number; // roczna oszczędność na podatku i składce
}

const r2 = (n: number) => Math.round(n * 100) / 100;

export function autoWFirmie(d: DaneAuta): WynikAuta {
  const pelnyVat = d.uzytek === 'firma' || d.naped === 'ciezarowy';
  const czVat = pelnyVat ? 1 : 0.5;
  const vat = d.cena * VAT, vatZakup = r2(vat * czVat);
  const wartosc = r2(d.cena + vat - vatZakup);
  const odpis = r2(wartosc * 0.2);
  const limit = d.naped === 'ciezarowy' ? Infinity : LIMITY_AUTA[d.naped];
  const odpisKoszt = r2(Math.min(wartosc, limit) * 0.2);
  const vatE = d.eksploatacja * VAT, vatEkspl = r2(vatE * czVat);
  const eksplKoszt = r2((d.eksploatacja + vatE - vatEkspl) * (pelnyVat ? 1 : 0.75));
  return { vatZakup, wartosc, odpis, odpisKoszt, odpisPoza: r2(odpis - odpisKoszt), eksplKoszt, vatEkspl, oszczednosc: Math.round((odpisKoszt + eksplKoszt) * d.stawka) };
}
