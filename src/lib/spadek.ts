// Spadki: termin na odrzucenie, koszty u notariusza i w sądzie, skuteczność wydziedziczenia.
// Kodeks cywilny (t.j. Dz.U. 2026 poz. 795): art. 1012, 1015 (6 miesięcy od dowiedzenia się o tytule powołania; brak
// oświadczenia = przyjęcie z dobrodziejstwem inwentarza), art. 1018 § 3 (przed sądem lub notariuszem), art. 1020,
// art. 1025–1027 (stwierdzenie nabycia spadku / akt poświadczenia dziedziczenia; nie przed upływem 6 miesięcy od śmierci,
// chyba że wszyscy złożyli oświadczenia), art. 949–952 (formy testamentu), art. 1008–1011 (wydziedziczenie), art. 991.
// Terminy: art. 112 (koniec terminu w miesiącach), art. 115 (dzień wolny → następny dzień roboczy, sobota też wolna).
// Opłaty sądowe: ustawa o kosztach sądowych w sprawach cywilnych (t.j. Dz.U. 2025 poz. 1228) art. 49 ust. 1 – 100 zł.
// Taksa notarialna: rozporządzenie MS (Dz.U. 2024 poz. 1566, zm. Dz.U. 2026 poz. 1370 – od 5.11.2026): § 8 pkt 3–4a, 9,
// § 10a, § 12 (wypisy). Do taksy dolicza się VAT 23%.
import { terminRoboczy } from './kalendarz';

const r2 = (x: number) => Math.round(x * 100) / 100;
const VAT = 0.23;

/** Ostatni dzień 6-miesięcznego terminu (art. 112 i 115 KC). */
export function terminSpadku(odIso: string, miesiecy = 6): { koniec: string; przesuniety: boolean } {
  const [y, m, d] = odIso.split('-').map(Number);
  const mc = m - 1 + miesiecy;
  const rok = y + Math.floor(mc / 12), mies = (mc % 12) + 1;
  const ostatni = new Date(Date.UTC(rok, mies, 0)).getUTCDate();
  const iso = `${rok}-${String(mies).padStart(2, '0')}-${String(Math.min(d, ostatni)).padStart(2, '0')}`;
  const koniec = terminRoboczy(iso);
  return { koniec, przesuniety: koniec !== iso };
}

export const TAKSA = {
  oswiadczenie: 100, testament: 200, testamentWydziedziczenie: 300, testamentWindykacyjny: 400,
  aktPoswiadczenia: 200, aktWindykacyjny: 300, protokol: 200, projekt: 200, zgoda: 100, otwarcieTestamentu: 100,
  stronaWypisu: 12,
} as const;
export const OPLATA_SAD = 100;

/** Koszt oświadczeń o odrzuceniu spadku: notariusz (taksa + VAT + wypis) albo sąd (100 zł od wniosku). */
export function kosztOdrzucenia(osoby: number, gdzie: 'notariusz' | 'sad', stronWypisu = 2) {
  const n = Math.max(1, Math.round(osoby));
  if (gdzie === 'sad') return { naOsobe: OPLATA_SAD, razem: OPLATA_SAD * n };
  const naOsobe = r2((TAKSA.oswiadczenie + TAKSA.stronaWypisu * stronWypisu) * (1 + VAT));
  return { naOsobe, razem: r2(naOsobe * n) };
}

export interface DaneStwierdzenia {
  spadkobiercy: number;
  testament: 'brak' | 'zwykly' | 'windykacyjny';
  /** czy wszyscy przyjdą razem do notariusza – jeśli nie, projekt protokołu i zgody (art. 95ca) */
  razem: boolean;
  /** ile wypisów aktu (np. dla każdego spadkobiercy) */
  wypisy?: number;
}

export function kosztStwierdzenia(d: DaneStwierdzenia) {
  const n = Math.max(1, Math.round(d.spadkobiercy));
  const pozycje: { nazwa: string; kwota: number }[] = [];
  pozycje.push({ nazwa: 'Protokół dziedziczenia', kwota: TAKSA.protokol });
  if (!d.razem && n > 1) {
    pozycje.push({ nazwa: 'Projekt protokołu', kwota: TAKSA.projekt });
    pozycje.push({ nazwa: `Zgody na projekt (${n - 1} os.)`, kwota: TAKSA.zgoda * (n - 1) });
  }
  if (d.testament !== 'brak') pozycje.push({ nazwa: 'Otwarcie i ogłoszenie testamentu', kwota: TAKSA.otwarcieTestamentu });
  pozycje.push({ nazwa: 'Akt poświadczenia dziedziczenia', kwota: d.testament === 'windykacyjny' ? TAKSA.aktWindykacyjny : TAKSA.aktPoswiadczenia });
  const wypisy = Math.max(1, Math.round(d.wypisy ?? n));
  pozycje.push({ nazwa: `Wypisy (${wypisy} × ok. 4 str.)`, kwota: wypisy * 4 * TAKSA.stronaWypisu });
  const netto = pozycje.reduce((s, p) => s + p.kwota, 0);
  const notariusz = r2(netto * (1 + VAT));
  return { pozycje, netto, vat: r2(netto * VAT), notariusz, sad: OPLATA_SAD };
}

export interface DaneWydziedziczenia {
  forma: 'wlasnoreczny' | 'notarialny' | 'komputer' | 'brak';
  przyczynaWpisana: boolean;
  przyczyna: 'zasady' | 'przestepstwo' | 'obowiazki' | 'inna';
  przebaczenie: boolean;
  /** wydziedziczany ma dzieci (wnuki spadkodawcy) */
  maDzieci: boolean;
}

/** Czy wydziedziczenie ma szansę się utrzymać (art. 949–950, 958, 1008–1011). */
export function testWydziedziczenia(d: DaneWydziedziczenia) {
  const bledy: string[] = [];
  if (d.forma === 'brak') bledy.push('Wydziedziczyć można tylko w testamencie (art. 1008) – samo pominięcie w testamencie albo brak testamentu nie odbiera zachowku.');
  if (d.forma === 'komputer') bledy.push('Testament wydrukowany i tylko podpisany jest nieważny – własnoręczny musi być w całości napisany ręcznie (art. 949, 958).');
  if (!d.przyczynaWpisana) bledy.push('Przyczyna wydziedziczenia musi wynikać z treści testamentu (art. 1009).');
  if (d.przyczyna === 'inna') bledy.push('Powód spoza katalogu z art. 1008 (np. brak kontaktu bez winy, zła relacja z jedną stroną) nie wystarczy.');
  if (d.przebaczenie) bledy.push('Przebaczenie po sporządzeniu testamentu przekreśla wydziedziczenie (art. 1010).');
  const uwagi: string[] = [];
  if (d.maDzieci) uwagi.push('Nawet skuteczne wydziedziczenie dziecka nie zamyka sprawy: jego dzieci mają prawo do zachowku (art. 1011).');
  if (!bledy.length) uwagi.push('Spór i tak może trafić do sądu – to spadkobiercy będą musieli udowodnić, że przyczyna była prawdziwa.');
  return { skuteczne: bledy.length === 0, bledy, uwagi };
}
