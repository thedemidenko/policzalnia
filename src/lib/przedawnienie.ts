// Przedawnienie roszczeń – Kodeks cywilny (t.j. Dz.U. 2026 poz. 795): art. 117 (po przedawnieniu nie można żądać zapłaty od
// konsumenta, art. 117¹ – wyjątki), art. 118 (6 lat; 3 lata – świadczenia okresowe i działalność gospodarcza; koniec terminu
// w ostatnim dniu roku, chyba że termin krótszy niż 2 lata), art. 120 (bieg od wymagalności), art. 123–124 (przerwanie –
// czynność przed sądem/komornikiem, uznanie długu; biegnie na nowo), art. 125 (wyrok, ugoda sądowa – 6 lat), art. 554
// (sprzedaż w działalności – 2 lata), art. 646 (dzieło – 2 lata), art. 751 (zlecenie w działalności – 2 lata);
// Kodeks pracy art. 291 (3 lata od wymagalności); Ordynacja podatkowa art. 70 § 1 (5 lat od końca roku terminu płatności).
export type Roszczenie = 'ogolne' | 'firma' | 'okresowe' | 'sprzedaz' | 'dzielo' | 'wyrok' | 'praca' | 'podatek';

export const TERMINY: Record<Roszczenie, { lata: number; nazwa: string; koniecRoku: boolean; podstawa: string }> = {
  ogolne: { lata: 6, nazwa: 'pożyczka od osoby prywatnej, inne roszczenia', koniecRoku: true, podstawa: 'art. 118 KC' },
  firma: { lata: 3, nazwa: 'roszczenia firmy: kredyt, pożyczka, faktura B2B, abonament', koniecRoku: true, podstawa: 'art. 118 KC' },
  okresowe: { lata: 3, nazwa: 'świadczenia okresowe: czynsz, odsetki, raty', koniecRoku: true, podstawa: 'art. 118 KC' },
  sprzedaz: { lata: 2, nazwa: 'sprzedaż w sklepie lub przez firmę, rzemieślnik', koniecRoku: true, podstawa: 'art. 554 KC' },
  dzielo: { lata: 2, nazwa: 'umowa o dzieło, zlecenie wykonywane zawodowo', koniecRoku: true, podstawa: 'art. 646, 751 KC' },
  wyrok: { lata: 6, nazwa: 'dług stwierdzony wyrokiem, nakazem zapłaty, ugodą sądową', koniecRoku: true, podstawa: 'art. 125 KC' },
  praca: { lata: 3, nazwa: 'roszczenia ze stosunku pracy (np. zaległa pensja)', koniecRoku: false, podstawa: 'art. 291 KP' },
  podatek: { lata: 5, nazwa: 'zaległy podatek (zobowiązanie podatkowe)', koniecRoku: true, podstawa: 'art. 70 Ordynacji' },
};

// Dz.U. 2018 poz. 1104 art. 5: nowe terminy dla roszczeń nieprzedawnionych 9.07.2018; skrócony (10 → 6 lat) biegnie
// od 9.07.2018, chyba że dawny upływa wcześniej. Ust. 3 (roszczenia konsumentów – dawne zasady) opisuje komponent.
const NOWELA = '2018-07-09';
const iso = (d: Date) => d.toISOString().slice(0, 10);

/** Data przedawnienia. `od` – dzień wymagalności (podatek: termin płatności); przerwanie – dzień, od którego biegnie na nowo. */
export function dataPrzedawnienia(rodzaj: Roszczenie, od: string): string | null {
  const t = TERMINY[rodzaj];
  const d = new Date(`${od}T12:00:00Z`);
  if (Number.isNaN(+d)) return null;
  if (rodzaj === 'podatek') return `${d.getUTCFullYear() + 5}-12-31`;
  if (od < NOWELA && rodzaj !== 'praca') {
    const dziesiec = rodzaj === 'ogolne' || rodzaj === 'wyrok';
    const p = new Date(d); p.setUTCFullYear(p.getUTCFullYear() + (dziesiec ? 10 : t.lata));
    const dawny = iso(p);
    if (dawny < NOWELA) return dawny;
    if (dziesiec) return dawny < '2024-12-31' ? dawny : '2024-12-31';
  }
  if (t.koniecRoku && t.lata >= 2) return `${d.getUTCFullYear() + t.lata}-12-31`;
  const k = new Date(d); k.setUTCFullYear(k.getUTCFullYear() + t.lata);
  return iso(k);
}

export function przedawnienie(rodzaj: Roszczenie, wymagalnosc: string, dzis: string, przerwanie?: string) {
  // podatek: przerwanie (art. 70 § 4) liczy 5 lat od dnia po środku egzekucyjnym – tu go pomijamy
  const start = przerwanie && przerwanie > wymagalnosc && rodzaj !== 'podatek' ? przerwanie : wymagalnosc;
  const data = dataPrzedawnienia(rodzaj, start);
  const dni = data ? Math.round((Date.parse(`${data}T12:00:00Z`) - Date.parse(`${dzis}T12:00:00Z`)) / 864e5) : 0;
  return { data, przedawnione: !!data && dzis > data, start, dni };
}
