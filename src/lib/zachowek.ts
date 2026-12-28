// Dziedziczenie ustawowe i zachowek – Kodeks cywilny (tekst jednolity Dz.U. 2026 poz. 795):
// art. 931 (dzieci i małżonek po równo, małżonek ≥ 1/4; zstępni zmarłego dziecka – jego część), art. 932 (bez zstępnych:
// małżonek i rodzice – rodzic 1/4; udział zmarłego rodzica → rodzeństwo; § 6 – brak rodzeństwa: rodzic w zbiegu z małżonkiem 1/2),
// art. 933 (małżonek 1/2 z rodzicami i rodzeństwem, sam – całość), art. 934 (dziadkowie – poza zakresem kalkulatora),
// art. 991 (zachowek: 1/2 udziału, 2/3 dla małoletniego zstępnego lub trwale niezdolnego do pracy; uprawnieni: zstępni,
// małżonek, rodzice), art. 993–995 (doliczanie darowizn), art. 996 (zaliczenie darowizn na zachowek), art. 1007 (5 lat).
export interface Rodzina {
  malzonek: boolean;
  /** żyjące dzieci */
  dzieci: number;
  /** liczba wnuków po każdym zmarłym dziecku, np. [2, 1] */
  wnukiPoZmarlych?: number[];
  /** żyjący rodzice (0–2) – liczą się tylko bez zstępnych */
  rodzice?: number;
  /** żyjące rodzeństwo */
  rodzenstwo?: number;
}

export interface Spadkobierca { kto: string; udzial: number; zachowekUprawniony: boolean }

export function dziedziczenie(r: Rodzina): { spadkobiercy: Spadkobierca[]; uwaga?: string } {
  const lin = r.dzieci + (r.wnukiPoZmarlych ?? []).filter((n) => n > 0).length;
  const out: Spadkobierca[] = [];
  if (lin > 0) {
    const m = r.malzonek ? Math.max(1 / 4, 1 / (lin + 1)) : 0;
    const naLinie = (1 - m) / lin;
    if (r.malzonek) out.push({ kto: 'Małżonek', udzial: m, zachowekUprawniony: true });
    for (let i = 0; i < r.dzieci; i++) out.push({ kto: `Dziecko ${i + 1}`, udzial: naLinie, zachowekUprawniony: true });
    (r.wnukiPoZmarlych ?? []).filter((n) => n > 0).forEach((n, j) => {
      for (let k = 0; k < n; k++) out.push({ kto: `Wnuk ${k + 1} po zmarłym dziecku ${j + 1}`, udzial: naLinie / n, zachowekUprawniony: true });
    });
    return { spadkobiercy: out };
  }
  const rodzice = Math.min(2, Math.max(0, r.rodzice ?? 0)), rodz = Math.max(0, r.rodzenstwo ?? 0);
  if (!rodzice && !rodz) {
    if (r.malzonek) return { spadkobiercy: [{ kto: 'Małżonek', udzial: 1, zachowekUprawniony: true }] };
    return { spadkobiercy: [], uwaga: 'Bez małżonka, zstępnych, rodziców i rodzeństwa dziedziczą dziadkowie, ich zstępni, pasierbowie, a na końcu gmina – to wykracza poza ten kalkulator.' };
  }
  // udział „rodziców” łącznie: 1/2 przy małżonku, całość bez małżonka
  const pula = r.malzonek ? 1 / 2 : 1;
  if (r.malzonek) out.push({ kto: 'Małżonek', udzial: 1 / 2, zachowekUprawniony: true });
  const naRodzica = pula / 2;
  let rodzenstwu = 0;
  const zmarli = 2 - rodzice;
  if (rodz > 0) {
    for (let i = 0; i < rodzice; i++) out.push({ kto: `Rodzic ${i + 1}`, udzial: naRodzica, zachowekUprawniony: true });
    rodzenstwu = naRodzica * zmarli;
    for (let i = 0; i < rodz; i++) out.push({ kto: `Rodzeństwo ${i + 1}`, udzial: rodzenstwu / rodz, zachowekUprawniony: false });
  } else {
    // brak rodzeństwa – żyjący rodzic przejmuje część zmarłego (art. 932 § 6 przy małżonku; bez małżonka – cały spadek)
    for (let i = 0; i < rodzice; i++) out.push({ kto: `Rodzic ${i + 1}`, udzial: pula / rodzice, zachowekUprawniony: true });
  }
  return { spadkobiercy: out };
}

export interface DaneZachowku {
  /** czysta wartość spadku: majątek minus długi */
  spadek: number;
  /** darowizny doliczane do spadku (art. 993–994) */
  darowizny?: number;
  udzial: number;
  /** małoletni zstępny albo trwale niezdolny do pracy – 2/3 */
  dwieTrzecie?: boolean;
  /** co uprawniony już dostał: darowizny, zapis windykacyjny, wartość odziedziczona */
  otrzymal?: number;
}

export function zachowek(x: DaneZachowku) {
  const substrat = Math.max(0, x.spadek) + Math.max(0, x.darowizny ?? 0);
  const ulamek = x.dwieTrzecie ? 2 / 3 : 1 / 2;
  const nalezny = Math.round(substrat * x.udzial * ulamek * 100) / 100;
  const doZaplaty = Math.max(0, Math.round((nalezny - Math.max(0, x.otrzymal ?? 0)) * 100) / 100);
  return { substrat, ulamek, nalezny, doZaplaty };
}

export const ulamekTekst = (u: number) => {
  for (let m = 1; m <= 48; m++) { const l = Math.round(u * m); if (Math.abs(l / m - u) < 1e-9) return `${l}/${m}`; }
  return `${(u * 100).toFixed(2).replace(".", ",")}%`;
};
