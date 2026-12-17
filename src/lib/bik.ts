// BIK – jak długo bank widzi spłacony kredyt: Prawo bankowe (t.j. Dz.U. 2026 poz. 38) art. 105a ust. 2–2a (zgoda,
// odwołalna w każdym czasie), ust. 3 (bez zgody: zwłoka powyżej 60 dni i 30 dni od powiadomienia), ust. 5 (najwyżej
// 5 lat od wygaśnięcia zobowiązania; 12 lat dla metod wewnętrznych/statystyki – ust. 4).
// Ocena punktowa BIK 1–100 i przedziały – bik.pl/dla-ciebie/ocena-punktowa-bik; cennik konsumencki BIK od 1.07.2026.

export const LATA_BEZ_ZGODY = 5;
export const LATA_STATYSTYKA = 12;
export const PROG_DNI = 60;
export const DNI_PO_POWIADOMIENIU = 30;

export const CENY = { raport: 59, dwaRaporty3m: 89, alerty: 48, pakiet: 139, pakietDodatkowy: 29, pakietMax: 239, pakietRaporty: 6 };

export interface DaneKredytu {
  splata: string; // data spłaty (wygaśnięcia zobowiązania), RRRR-MM-DD
  opoznienie: number; // najdłuższe opóźnienie w dniach
  powiadomiono: boolean; // bank uprzedził o przetwarzaniu bez zgody (min. 30 dni wcześniej)
  zgoda: boolean; // zgoda na przetwarzanie po spłacie
}

const dodajLata = (iso: string, lata: number) => {
  const d = new Date(iso + 'T12:00:00Z');
  if (Number.isNaN(d.getTime())) return '';
  d.setUTCFullYear(d.getUTCFullYear() + lata);
  return d.toISOString().slice(0, 10);
};

export function widocznoscWBik(k: DaneKredytu) {
  const negatywne = k.opoznienie > PROG_DNI && k.powiadomiono;
  const statystykaDo = dodajLata(k.splata, LATA_STATYSTYKA);
  if (negatywne) {
    return { tryb: 'bez-zgody' as const, bankiWidzaDo: dodajLata(k.splata, LATA_BEZ_ZGODY), statystykaDo, podstawa: 'art. 105a ust. 3 i 5 Prawa bankowego',
      opis: 'Zwłoka ponad 60 dni i powiadomienie – banki widzą kredyt do 5 lat po spłacie, zgoda nie jest potrzebna i nie da się jej odwołać.' };
  }
  if (k.zgoda) {
    return { tryb: 'zgoda' as const, bankiWidzaDo: '', statystykaDo, podstawa: 'art. 105a ust. 2 Prawa bankowego',
      opis: 'Spłacony kredyt buduje historię, dopóki obowiązuje zgoda. Można ją odwołać w każdej chwili w banku, który udzielił kredytu.' };
  }
  return { tryb: 'znika' as const, bankiWidzaDo: k.splata, statystykaDo, podstawa: 'art. 105a ust. 2 i 4 Prawa bankowego',
    opis: k.opoznienie > PROG_DNI
      ? 'Zwłoka ponad 60 dni bez powiadomienia nie wystarcza – bez zgody kredyt znika z widoku banków po spłacie.'
      : 'Bez zgody spłacony kredyt znika z widoku banków w dniu spłaty – zostaje w danych historycznych, widocznych tylko dla Ciebie.' };
}

export type Przedzial = { od: number; do: number; nazwa: string };
export const PRZEDZIALY: Przedzial[] = [
  { od: 81, do: 100, nazwa: 'bardzo dobra' },
  { od: 66, do: 80, nazwa: 'dobra' },
  { od: 41, do: 65, nazwa: 'umiarkowana' },
  { od: 6, do: 40, nazwa: 'niska' },
  { od: 1, do: 5, nazwa: 'bardzo niska' },
];
export const ocenaPunktowa = (pkt: number) => PRZEDZIALY.find((p) => pkt >= p.od && pkt <= p.do)?.nazwa ?? '–';

/** Koszt raportów BIK w roku w różnych wariantach (cennik od 1.07.2026). */
export function kosztRaportow(raportow: number, alerty: boolean) {
  const n = Math.max(0, Math.round(raportow));
  const a = alerty ? CENY.alerty : 0;
  return [
    { wariant: 'Pojedyncze raporty', koszt: n * CENY.raport + a },
    { wariant: '2 raporty w 3 miesiące', koszt: Math.ceil(n / 2) * CENY.dwaRaporty3m + a },
    { wariant: 'Pakiet BIK (6 raportów + alerty)', koszt: CENY.pakiet + Math.max(0, n - CENY.pakietRaporty) * CENY.pakietDodatkowy },
    { wariant: 'Pakiet BIK Max', koszt: CENY.pakietMax },
  ].sort((x, y) => x.koszt - y.koszt);
}
