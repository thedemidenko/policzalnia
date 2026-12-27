// Separacja: tryb i koszty. KRO art. 61¹–61⁶ (Dz.U. 2026 poz. 236), KPC art. 567¹–567⁵ (Dz.U. 2026 poz. 468),
// ustawa o kosztach sądowych art. 26, 37, 79 (Dz.U. 2025 poz. 1228).
import { OPLATA_ROZWOD, OPLATA_SEPARACJA_ZGODNA } from './koszty-rozwodu';

export interface DaneSeparacji { dzieci: boolean; zgoda: boolean; wina: boolean; potemRozwod: boolean }

export function separacja(d: DaneSeparacji) {
  const wniosek = d.zgoda && !d.dzieci;
  const wina = !wniosek && d.wina;
  const oplata = wniosek ? OPLATA_SEPARACJA_ZGODNA : OPLATA_ROZWOD;
  // zwrot połowy tylko przy pozwie, gdy obie strony chcą orzeczenia bez winy (art. 79 ust. 1 pkt 3 lit. b)
  const zwrot = !wniosek && d.zgoda && !wina ? oplata / 2 : 0;
  const rozwod = d.potemRozwod ? OPLATA_ROZWOD : 0;
  return { pismo: wniosek ? ('wniosek' as const) : ('pozew' as const), wina, oplata, zwrot, koszt: oplata - zwrot, rozwod, razem: oplata - zwrot + rozwod };
}
