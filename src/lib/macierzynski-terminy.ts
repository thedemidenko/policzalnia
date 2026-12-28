// Terminy przy urlopie macierzyńskim – Kodeks pracy (Dz.U. 2026 poz. 1245): art. 180 § 1–3 (wymiar, do 6 tygodni przed porodem),
// § 4 i 8 (powrót po 14 tygodniach po porodzie, wniosek 7 dni wcześniej), § 9 (wniosek taty 14 dni wcześniej), art. 182¹d (rodzicielski –
// wniosek 21 dni wcześniej), art. 183¹ (tydzień = 7 dni, pierwszy dzień urlopu to dzień porodu). Ustawa zasiłkowa art. 30a: 21 dni po porodzie.
// Wniosek o część przed porodem: ZUS podaje najpóźniej 14 dni przed startem.
import { MACIERZYNSKI } from './macierzynski';
import { dodajDni } from './kalendarz';

export interface Termin { id: string; data: string; nazwa: string; typ: 'wniosek' | 'urlop' }

export function terminyMacierzynskiego(d: { porod: string; dzieci: 1 | 2 | 3 | 4 | 5; przed: number }) {
  const przed = Math.min(6, Math.max(0, Math.floor(d.przed))), tygodnie = MACIERZYNSKI[d.dzieci];
  const start = dodajDni(d.porod, -7 * przed);
  const poPorodzie = tygodnie - przed;
  const koniec = dodajDni(d.porod, poPorodzie * 7 - 1);
  const rodzicielski = dodajDni(koniec, 1);
  const powrot = dodajDni(d.porod, 14 * 7);
  const terminy: Termin[] = [
    ...(przed ? [{ id: 'wniosek-przed', data: dodajDni(start, -14), nazwa: 'Wniosek o urlop przed porodem – najpóźniej', typ: 'wniosek' as const }] : []),
    { id: 'start', data: start, nazwa: 'Pierwszy dzień urlopu macierzyńskiego', typ: 'urlop' },
    { id: 'wniosek-815', data: dodajDni(d.porod, 21), nazwa: 'Wniosek o 81,5% za cały urlop – najpóźniej', typ: 'wniosek' },
    // przy 6 tygodniach przed porodem i jednym dziecku urlop kończy się razem z 14 tygodniami – nie ma czego oddać tacie
    ...(poPorodzie > 14 ? [
      { id: 'wniosek-taty', data: dodajDni(powrot, -14), nazwa: 'Wniosek taty, jeśli przejmuje resztę urlopu', typ: 'wniosek' as const },
      { id: 'powrot', data: powrot, nazwa: 'Najwcześniejszy powrót mamy do pracy', typ: 'urlop' as const },
    ] : []),
    { id: 'wniosek-rodz', data: dodajDni(rodzicielski, -21), nazwa: 'Wniosek o urlop rodzicielski – najpóźniej', typ: 'wniosek' },
    { id: 'koniec', data: koniec, nazwa: 'Ostatni dzień urlopu macierzyńskiego', typ: 'urlop' },
  ];
  terminy.sort((a, b) => a.data.localeCompare(b.data));
  return { start, koniec, rodzicielski, powrot, tygodnie, poPorodzie, terminy };
}
