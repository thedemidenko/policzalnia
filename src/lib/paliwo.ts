// Koszt paliwa i spalanie: koszt trasy (także na osobę), średnie spalanie z tankowań, zasięg za budżet,
// roczny koszt benzyny, diesla, LPG i auta elektrycznego oraz zwrot instalacji LPG.
// Domyślne ceny: e-petrol.pl, średnie ogólnopolskie z 30.12.2026 (Pb95 5,87, ON 6,85, LPG 3,69 zł/l);
// prąd w domu (G11 z dystrybucją) ok. 1,10 zł/kWh – wartości przykładowe, użytkownik wpisuje własne.

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export const CENY_DOMYSLNE = { data: '2026-12-30', pb95: 5.87, on: 6.85, lpg: 3.69, prad: 1.1 };

export function kosztTrasy(x: { km: number; obieStrony?: boolean; spalanie: number; cena: number; osoby?: number; inne?: number }) {
  const km = Math.max(0, x.km) * (x.obieStrony ? 2 : 1);
  const litry = (km * Math.max(0, x.spalanie)) / 100;
  const paliwo = r2(litry * Math.max(0, x.cena));
  const razem = r2(paliwo + Math.max(0, x.inne ?? 0));
  const osoby = Math.max(1, Math.round(x.osoby ?? 1));
  return { km, litry: Math.round(litry * 100) / 100, paliwo, razem, naOsobe: r2(razem / osoby), naKm: km > 0 ? razem / km : 0, na100: r2((Math.max(0, x.spalanie) * Math.max(0, x.cena))) };
}

export interface Tankowanie { km: number; litry: number; cena?: number }

/** średnie spalanie z kilku tankowań do pełna: suma litrów / suma km × 100 (ważone przebiegiem) */
export function spalanie(t: Tankowanie[]) {
  const ok = t.filter((x) => x.km > 0 && x.litry > 0);
  const km = ok.reduce((s, x) => s + x.km, 0), litry = ok.reduce((s, x) => s + x.litry, 0);
  const zCena = ok.filter((x) => x.cena && x.cena > 0);
  const koszt = zCena.reduce((s, x) => s + x.litry * x.cena!, 0);
  const kmZCena = zCena.reduce((s, x) => s + x.km, 0);
  return {
    km, litry: r2(litry),
    na100: km > 0 ? (litry / km) * 100 : NaN,
    pozycje: ok.map((x) => ({ ...x, na100: (x.litry / x.km) * 100 })),
    koszt: r2(koszt),
    kosztNaKm: kmZCena > 0 ? koszt / kmZCena : NaN,
  };
}

/** ile km przejedziesz za kwotę albo na litrach w baku */
export const zasieg = (litry: number, spalanie100: number) => (spalanie100 > 0 ? (litry / spalanie100) * 100 : 0);

export type Naped = 'benzyna' | 'diesel' | 'lpg' | 'prad';
export interface Wariant { naped: Naped; zuzycie: number; cena: number }

/** koszt energii na 100 km i rocznie */
export function kosztRoczny(w: Wariant, przebieg: number) {
  const na100 = w.zuzycie * w.cena;
  return { na100: r2(na100), naKm: na100 / 100, rocznie: r2((na100 * przebieg) / 100) };
}

/** zwrot instalacji LPG: po ilu km i miesiącach oszczędność pokryje koszt instalacji */
export function zwrotLpg(koszt: number, benzyna: Wariant, lpg: Wariant, przebiegRoczny: number) {
  const oszczNaKm = (benzyna.zuzycie * benzyna.cena - lpg.zuzycie * lpg.cena) / 100;
  if (oszczNaKm <= 0) return { oszczNaKm, km: Infinity, miesiace: Infinity, rocznie: r2(oszczNaKm * przebiegRoczny) };
  const km = koszt / oszczNaKm;
  return { oszczNaKm, km: Math.ceil(km), miesiace: przebiegRoczny > 0 ? Math.ceil((km / przebiegRoczny) * 12) : Infinity, rocznie: r2(oszczNaKm * przebiegRoczny) };
}

/** linie „km litry [cena]” – liczby w zapisie polskim lub angielskim */
export function parsujTankowania(tekst: string): { tankowania: Tankowanie[]; bledy: number[] } {
  const tankowania: Tankowanie[] = [], bledy: number[] = [];
  tekst.split(/\r?\n/).forEach((l, i) => {
    if (!l.trim()) return;
    const liczby = (l.match(/\d+(?:[.,]\d+)?/g) ?? []).map((x) => parseFloat(x.replace(',', '.')));
    if (liczby.length < 2 || !(liczby[0] > 0) || !(liczby[1] > 0)) { bledy.push(i + 1); return; }
    tankowania.push({ km: liczby[0], litry: liczby[1], cena: liczby[2] });
  });
  return { tankowania, bledy };
}
