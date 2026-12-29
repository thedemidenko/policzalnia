// Kontrola L4: terminy po zdarzeniu. Ustawa zasiłkowa (Dz.U. 2026 poz. 854): art. 59 ust. 5e (zmiana adresu, 3 dni), art. 59 ust. 6
// (uniemożliwienie badania: L4 traci ważność od następnego dnia), art. 68e (zastrzeżenia do protokołu, 7 dni);
// odwołanie od decyzji ZUS: miesiąc (art. 477⁹ KPC), koniec w sobotę lub święto przechodzi na dzień roboczy (art. 115 KC);
// sprzeciw od orzeczenia w innych sprawach: 14 dni (art. 85f ustawy systemowej).
// Przy 3, 7 i 14 dniach nie przesuwamy końca terminu: wcześniejsza data jest zawsze bezpieczna.
import { dodajDni, terminRoboczy } from './kalendarz';
import { dodajMiesiace } from './daty';

export type Zdarzenie = 'protokol' | 'wezwanie' | 'decyzja' | 'adres' | 'nieobecnosc' | 'inna';

export function terminKontroli(z: Zdarzenie, data: string): string | null {
  switch (z) {
    case 'adres': return dodajDni(data, 3);
    case 'protokol': return dodajDni(data, 7);
    case 'inna': return dodajDni(data, 14);
    case 'decyzja': return terminRoboczy(dodajMiesiace(data, 1));
    case 'wezwanie': return data;
    default: return null;
  }
}
