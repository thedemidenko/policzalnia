// Zasiłek rodzinny – ustawa o świadczeniach rodzinnych (t.j. Dz.U. 2026 poz. 1240) + kwoty z rozporządzenia RM
// z 13.08.2024 (Dz.U. 2024 poz. 1238) obowiązujące od 1.11.2024; weryfikacja co 3 lata (art. 18) – nowe kwoty możliwe
// od 1.11.2027. Złotówka za złotówkę: art. 5 ust. 3–3c – przekroczenie liczone od kryterium × liczba członków rodziny,
// dodatki jednorazowe i art. 15 dzielone przez 12, minimum 20 zł.
export const KRYTERIUM_ZR = 674;
export const KRYTERIUM_ZR_ORZ = 764;
export const ZASILEK = { do5: 95, do18: 124, do24: 135 };
export const DODATKI = { urodzenie: 1000, wychowawczy: 400, samotne: 193, samotneMaks: 386, samotneOrz: 80, wielodzietnosc: 95, rehabDo5: 90, rehab: 110, rokSzkolny: 100, poza: 113, dojazd: 69 };

export interface Rodzina { do5: number; do18: number; do24: number; osoby: number; dochod: number; orzeczenie?: boolean; samotne?: boolean; szkolne?: number }

export function zasilekRodzinny(r: Rodzina) {
  const dzieci = r.do5 + r.do18 + r.do24;
  const zasilki = r.do5 * ZASILEK.do5 + r.do18 * ZASILEK.do18 + r.do24 * ZASILEK.do24;
  const wielo = Math.max(0, dzieci - 2) * DODATKI.wielodzietnosc;
  const samotne = r.samotne ? Math.min(dzieci * DODATKI.samotne, DODATKI.samotneMaks) : 0;
  const szkolne = r.szkolne ?? r.do18 + r.do24;
  const rokSzkolny = szkolne * DODATKI.rokSzkolny; // raz w roku
  const miesiecznie = zasilki + wielo + samotne;
  const kryterium = r.orzeczenie ? KRYTERIUM_ZR_ORZ : KRYTERIUM_ZR;
  const limit = kryterium * r.osoby;
  const przekroczenie = Math.max(0, Math.round((r.dochod - limit) * 100) / 100);
  const laczna = Math.round((miesiecznie + rokSzkolny / 12) * 100) / 100;
  if (dzieci === 0) return { miesiecznie: 0, rokSzkolny: 0, rocznie: 0, przekroczenie, limit, kryterium, pomniejszone: false };
  if (przekroczenie === 0) return { miesiecznie, rokSzkolny, rocznie: miesiecznie * 12 + rokSzkolny, przekroczenie, limit, kryterium, pomniejszone: false };
  const po = Math.round((laczna - przekroczenie) * 100) / 100;
  if (po < 20) return { miesiecznie: 0, rokSzkolny: 0, rocznie: 0, przekroczenie, limit, kryterium, pomniejszone: true };
  return { miesiecznie: po, rokSzkolny: 0, rocznie: Math.round(po * 12 * 100) / 100, przekroczenie, limit, kryterium, pomniejszone: true };
}
