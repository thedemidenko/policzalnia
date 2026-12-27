// Waloryzacja czynszu najmu wskaźnikiem inflacji (CPI, GUS):
// – roczna: o średnioroczny wskaźnik cen za poprzedni rok (komunikat Prezesa GUS w M.P., zwykle ok. 15 stycznia;
//   art. 8a ust. 4e ustawy o ochronie praw lokatorów – podwyżka do tego wskaźnika jest uzasadniona),
// – miesięczna: o wskaźnik r/r za wybrany miesiąc,
// – narastająco: o inflację od miesiąca ustalenia czynszu do ostatniego dostępnego miesiąca.
import { inflacjaRoczna, inflacjaRr, OST_MIES, OST_ROK, przelicz } from './inflacja';

const gr = (x: number) => Math.round(x * 100) / 100;

/** Średnioroczny wskaźnik za rok (w %). Dla bieżącego roku – szacunek ze średniej dostępnych miesięcy. */
export function wskaznikRoczny(rok: number): { proc: number; szacunek: boolean } | null {
  const v = inflacjaRoczna(rok);
  if (v != null) return { proc: Math.round(v * 10) / 10, szacunek: false };
  if (rok !== OST_ROK) return null;
  // średnia odczytów rok do roku – daje to samo co wskaźnik narastający GUS (I–XI 2026: 3,0%); porównanie z całym poprzednim rokiem zaniżałoby wynik
  const rr = Array.from({ length: OST_MIES }, (_, i) => inflacjaRr(rok, i + 1)).filter((x): x is number => x != null);
  if (!rr.length) return null;
  return { proc: Math.round((rr.reduce((s, x) => s + x, 0) / rr.length) * 10) / 10, szacunek: true }; // GUS podaje z dokładnością do 0,1
}

export interface KrokWaloryzacji { rok: number; zaRok: number; proc: number; szacunek: boolean; przed: number; po: number }
export interface WynikWaloryzacji { przed: number; po: number; podwyzka: number; proc: number; kroki: KrokWaloryzacji[]; szacunek: boolean }

/** Coroczna waloryzacja od roku ustalenia czynszu do roku podwyżki (włącznie). */
export function waloryzacjaRoczna(czynsz: number, rokUstalenia: number, rokPodwyzki: number, bezObnizki = true): WynikWaloryzacji | null {
  const kroki: KrokWaloryzacji[] = [];
  let k = czynsz;
  for (let r = rokUstalenia + 1; r <= rokPodwyzki; r++) {
    const w = wskaznikRoczny(r - 1);
    if (!w) return null;
    const p = bezObnizki ? Math.max(0, w.proc) : w.proc;
    const po = gr(k * (1 + p / 100));
    kroki.push({ rok: r, zaRok: r - 1, proc: p, szacunek: w.szacunek, przed: k, po });
    k = po;
  }
  if (!kroki.length) return null;
  return { przed: czynsz, po: k, podwyzka: gr(k - czynsz), proc: czynsz > 0 ? (k / czynsz - 1) * 100 : 0, kroki, szacunek: kroki.some((x) => x.szacunek) };
}

/** Waloryzacja o wskaźnik r/r za wybrany miesiąc. */
export function waloryzacjaMiesiac(czynsz: number, rok: number, mies: number, bezObnizki = true): WynikWaloryzacji | null {
  const v = inflacjaRr(rok, mies);
  if (v == null) return null;
  const p = Math.round((bezObnizki ? Math.max(0, v) : v) * 10) / 10;
  const po = gr(czynsz * (1 + p / 100));
  return { przed: czynsz, po, podwyzka: gr(po - czynsz), proc: p, kroki: [], szacunek: false };
}

/** Narastająco – od miesiąca ustalenia czynszu do ostatniego miesiąca z danymi GUS. */
export function waloryzacjaNarastajaco(czynsz: number, rok: number, mies: number, bezObnizki = true) {
  const p = przelicz({ kwota: czynsz, od: { rok, mies }, do: { rok: OST_ROK, mies: OST_MIES } });
  if (!p) return null;
  const proc = bezObnizki ? Math.max(0, p.skumulowana * 100) : p.skumulowana * 100;
  const po = gr(czynsz * (1 + proc / 100));
  return { przed: czynsz, po, podwyzka: gr(po - czynsz), proc, kroki: [], szacunek: false, doRok: OST_ROK, doMies: OST_MIES } as WynikWaloryzacji & { doRok: number; doMies: number };
}

export { OST_MIES, OST_ROK };
