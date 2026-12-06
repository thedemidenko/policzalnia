// Jak wypłacić pieniądze ze spółki na estońskim CIT: pensja zarządu z powołania + dywidenda.
// Pensja z powołania (art. 13 pkt 7 PIT): koszty 250 zł miesięcznie (art. 22 ust. 9 pkt 5 i ust. 2 pkt 1), skala 12%/32%
//   z kwotą zmniejszającą 3600 zł i progiem 120 000 zł (art. 27 ust. 1), zdrowotna 9% od przychodu, bez składek
//   społecznych (powołanie bez umowy o pracę). W spółce pensja jest kosztem – obniża zysk, od którego płaci się ryczałt.
// Ukryte zyski (art. 28m ust. 3–4 CIT): pensja ponad 5-krotność średniego wynagrodzenia w spółce (max 5 × przeciętne
//   w sektorze przedsiębiorstw) to ukryty zysk – ryczałt 10%/20% płatny do 20. dnia następnego miesiąca (art. 28t).
// Dywidenda – estonskiCit z estonski-cit.ts.
import { estonskiCit } from './estonski-cit';

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export function pensjaZarzadu(brutto: number) {
  const b = Math.max(0, brutto);
  const zdrowotna = r2(b * 0.09);
  const podstawa = Math.max(0, Math.round(b - Math.min(b, 3000)));
  const pit = Math.max(0, Math.round(podstawa <= 120000 ? podstawa * 0.12 - 3600 : 10800 + (podstawa - 120000) * 0.32));
  return { brutto: b, zdrowotna, pit, netto: r2(b - zdrowotna - pit) };
}

export function wyplataZeSpolki(x: { pula: number; pensjaRocznie: number; maly: boolean }) {
  const pula = Math.max(0, x.pula);
  const pensja = pensjaZarzadu(Math.min(pula, Math.max(0, x.pensjaRocznie)));
  const dyw = estonskiCit({ zysk: pula - pensja.brutto, maly: x.maly });
  const naReke = r2(pensja.netto + dyw.naReke);
  return { pensja, dywidenda: dyw, naReke, podatki: r2(pula - naReke), obciazenie: pula ? r2(((pula - naReke) / pula) * 100) : 0 };
}

/** Pensja roczna (krok 1000 zł) dająca najwięcej na rękę przy danej puli. */
export function najlepszaPensja(pula: number, maly: boolean) {
  let best = { pensja: 0, naReke: wyplataZeSpolki({ pula, pensjaRocznie: 0, maly }).naReke };
  for (let p = 1000; p <= pula; p += 1000) {
    const n = wyplataZeSpolki({ pula, pensjaRocznie: p, maly }).naReke;
    if (n > best.naReke + 0.5) best = { pensja: p, naReke: n };
  }
  return best;
}
