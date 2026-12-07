// Podatek od dywidendy (stan prawny XII 2026):
// PIT (t.j. Dz.U. 2026 poz. 592) art. 30a ust. 1 pkt 4 – 19% od dywidend i udziału w zyskach osób prawnych, bez kosztów
// (ust. 6); ust. 6a–6b – komplementariusz spółki komandytowej pomniejsza podatek o (udział w zysku × CIT należny spółki),
// najwyżej do kwoty podatku; art. 21 ust. 1 pkt 51a – komandytariusz: zwolnione 50% przychodu, max 60 000 zł rocznie
// z każdej spółki (wyłączenia – art. 21 ust. 40); ust. 9 – od dywidend z zagranicy odlicza się podatek zapłacony za granicą
// (najwyżej 19%); art. 41 ust. 4 i art. 42 – płatnik pobiera podatek przy wypłacie, wpłaca do 20. dnia następnego miesiąca.
// Danina solidarnościowa (art. 30h) nie obejmuje dywidend.
// CIT (t.j. Dz.U. 2026 poz. 554) art. 19 ust. 1 – 19% albo 9% (mały podatnik i przychody w roku ≤ 2 mln euro).
// Ordynacja podatkowa (t.j. Dz.U. 2026 poz. 622) art. 63 § 1 – podstawę i podatek zaokrągla się do pełnych złotych.

export const PIT = 0.19;
export const LIMIT_KOMANDYTARIUSZA = 60000;

/** zaokrąglenie do pełnych złotych (art. 63 § 1 Ordynacji): < 50 gr w dół, ≥ 50 gr w górę */
export const zl0 = (n: number) => Math.sign(n) * Math.round(Math.abs(n) + 1e-9);
const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

/** zryczałtowany PIT od dywidendy wypłacanej przez polską spółkę */
export const podatekOdDywidendy = (brutto: number) => zl0(zl0(Math.max(0, brutto)) * PIT);

export interface Wspolnik { udzial: number; brutto: number; podatek: number; netto: number }

export interface WynikSpolki {
  zysk: number;
  cit: number;
  zyskNetto: number;
  doPodzialu: number;
  zatrzymane: number;
  wspolnicy: Wspolnik[];
  podatekWspolnikow: number;
  naReke: number;
  /** łączne obciążenie zysku (CIT + PIT) – ułamek; NaN gdy liczone od dywidendy */
  obciazenie: number;
}

/**
 * Spółka z o.o. (i akcyjna): z zysku przed opodatkowaniem albo z kwoty dywidendy brutto.
 * udzialy – w procentach (suma 100), wyplata – jaka część zysku netto idzie na dywidendę (0–1).
 */
export function spolkaZoo(x: { zysk?: number; dywidenda?: number; stawkaCit: number; udzialy: number[]; wyplata?: number }): WynikSpolki {
  const odZysku = x.dywidenda === undefined;
  const zysk = Math.max(0, x.zysk ?? 0);
  const cit = odZysku ? zl0(zysk * x.stawkaCit) : 0;
  const zyskNetto = odZysku ? r2(zysk - cit) : 0;
  const doPodzialu = odZysku ? r2(zyskNetto * Math.min(1, Math.max(0, x.wyplata ?? 1))) : Math.max(0, x.dywidenda!);
  const suma = x.udzialy.reduce((s, u) => s + Math.max(0, u), 0) || 100;
  const wspolnicy = (x.udzialy.length ? x.udzialy : [100]).map((u) => {
    const brutto = r2((doPodzialu * Math.max(0, u)) / suma);
    const podatek = podatekOdDywidendy(brutto);
    return { udzial: u, brutto, podatek, netto: r2(brutto - podatek) };
  });
  const podatekWspolnikow = wspolnicy.reduce((s, w) => s + w.podatek, 0);
  const naReke = r2(wspolnicy.reduce((s, w) => s + w.netto, 0));
  return {
    zysk, cit, zyskNetto, doPodzialu, zatrzymane: odZysku ? r2(zyskNetto - doPodzialu) : 0,
    wspolnicy, podatekWspolnikow, naReke,
    obciazenie: odZysku && doPodzialu > 0 && zysk > 0 ? (cit * (doPodzialu / zyskNetto) + podatekWspolnikow) / (zysk * (doPodzialu / zyskNetto)) : NaN,
  };
}

export type Rola = 'komplementariusz' | 'komandytariusz';
export interface WspolnikSK { rola: Rola; udzial: number; bezZwolnienia?: boolean }
export interface WynikWspolnikaSK extends Wspolnik { rola: Rola; podatek19: number; pomniejszenie: number; zwolnione: number }

/** Spółka komandytowa: CIT spółki, potem podatek wspólników od wypłaconego zysku (cały zysk netto do podziału). */
export function komandytowa(x: { zysk: number; stawkaCit: number; wspolnicy: WspolnikSK[] }) {
  const zysk = Math.max(0, x.zysk);
  const cit = zl0(zysk * x.stawkaCit);
  const zyskNetto = r2(zysk - cit);
  const suma = x.wspolnicy.reduce((s, w) => s + Math.max(0, w.udzial), 0) || 100;
  const wspolnicy: WynikWspolnikaSK[] = x.wspolnicy.map((w) => {
    const udzial = Math.max(0, w.udzial) / suma;
    const brutto = r2(zyskNetto * udzial);
    if (w.rola === 'komplementariusz') {
      const podatek19 = podatekOdDywidendy(brutto);
      const pomniejszenie = Math.min(podatek19, r2(udzial * cit));
      const podatek = zl0(podatek19 - pomniejszenie);
      return { rola: w.rola, udzial: w.udzial, brutto, podatek19, pomniejszenie, zwolnione: 0, podatek, netto: r2(brutto - podatek) };
    }
    const zwolnione = w.bezZwolnienia ? 0 : r2(Math.min(brutto * 0.5, LIMIT_KOMANDYTARIUSZA));
    const podatek = zl0(zl0(brutto - zwolnione) * PIT);
    return { rola: w.rola, udzial: w.udzial, brutto, podatek19: podatekOdDywidendy(brutto), pomniejszenie: 0, zwolnione, podatek, netto: r2(brutto - podatek) };
  });
  const podatekWspolnikow = wspolnicy.reduce((s, w) => s + w.podatek, 0);
  return { zysk, cit, zyskNetto, wspolnicy, podatekWspolnikow, naReke: r2(zyskNetto - podatekWspolnikow), obciazenie: zysk > 0 ? (cit + podatekWspolnikow) / zysk : NaN };
}

/** Dywidenda z akcji: polska (19% pobiera dom maklerski) albo zagraniczna (podatek u źródła + dopłata w PIT-38). */
export function zAkcji(x: { liczba: number; naAkcje: number; cena?: number; zagraniczna?: boolean; pobrano?: number; upo?: number }) {
  const brutto = r2(Math.max(0, x.liczba) * Math.max(0, x.naAkcje));
  let zaGranica = 0, wPolsce: number;
  if (x.zagraniczna) {
    zaGranica = r2(brutto * Math.max(0, x.pobrano ?? 0));
    const odliczenie = Math.min(zaGranica, r2(brutto * Math.min(PIT, Math.max(0, x.upo ?? PIT))));
    wPolsce = r2(Math.max(0, brutto * PIT - odliczenie));
  } else wPolsce = podatekOdDywidendy(brutto);
  const netto = r2(brutto - zaGranica - wPolsce);
  const wartosc = x.cena ? x.cena * x.liczba : 0;
  return {
    brutto, zaGranica, wPolsce, netto,
    stopaBrutto: x.cena ? x.naAkcje / x.cena : NaN,
    stopaNetto: wartosc ? netto / wartosc : NaN,
    /** ile z podatku pobranego za granicą nie da się odliczyć (do odzyskania tylko za granicą) */
    nadplataZaGranica: x.zagraniczna ? r2(Math.max(0, zaGranica - brutto * Math.min(PIT, x.upo ?? PIT))) : 0,
  };
}
