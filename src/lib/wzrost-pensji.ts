// Ranking „Gdzie pensje rosną najszybciej”: średnia z sześciu miesięcznych median brutto (I–VI), rok do roku, wg miejsca zamieszkania (GUS).
import dane from '../data/wzrost-pensji.json';
import infl from '../data/inflacja.json';
import med from '../data/mediana.json';

export const ROK = dane.rok;
export interface PowiatW {
  t: string; nazwa: string; miasto: boolean; woj: string;
  /** mediana brutto w I–VI: bieżący rok, rok temu, dwa lata temu */
  teraz: number; rokTemu: number; dwaLata: number; miesiecy: number;
  /** zmiana rok do roku w %, po odjęciu inflacji i w zł */
  proc: number; realnie: number; zl: number; proc2: number; miejsce: number;
}
const sr = (x: number[]) => x.reduce((a, b) => a + b, 0) / x.length;
const polrocze = (r: number) => ['01', '02', '03', '04', '05', '06'].map((m) => (med.mediana as unknown as Record<string, number[]>)[`${r}-${m}`][0]);
/** Średnia inflacja rok do roku w I–VI. */
export const INFLACJA_POLROCZA = sr((infl.rr as Record<string, (number | null)[]>)[ROK].slice(0, 6) as number[]) - 100;
export const zmianaProc = (teraz: number, dawniej: number) => (teraz / dawniej - 1) * 100;
/** Wzrost ponad inflację, w %. */
export const realnie = (proc: number, inflacja = INFLACJA_POLROCZA) => ((1 + proc / 100) / (1 + inflacja / 100) - 1) * 100;
export const POLSKA = { teraz: sr(polrocze(ROK)), rokTemu: sr(polrocze(ROK - 1)), proc: zmianaProc(sr(polrocze(ROK)), sr(polrocze(ROK - 1))) };

export const RANKING: PowiatW[] = (dane.powiaty as [string, string, string, number, number, number, number][]).map(([t, nazwa, woj, teraz, rokTemu, dwaLata, miesiecy]) => {
  const proc = zmianaProc(teraz, rokTemu);
  return { t, nazwa, miasto: +t.slice(2) >= 61, woj, teraz, rokTemu, dwaLata, miesiecy, proc, realnie: realnie(proc), zl: teraz - rokTemu, proc2: zmianaProc(teraz, dwaLata), miejsce: 0 };
}).sort((a, b) => b.proc - a.proc);
RANKING.forEach((p, i) => (p.miejsce = i + 1));
export const powiat = (t: string) => RANKING.find((p) => p.t === t)!;

export const KLASY: [number, string][] = [[5, 'poniżej 5%'], [6, '5–6%'], [6.5, '6–6,5%'], [7, '6,5–7%'], [7.5, '7–7,5%'], [Infinity, '7,5% i więcej']];
/** Klasa po zaokrągleniu do 0,1 – tak jak liczba pokazana czytelnikowi. */
export const klasa = (proc: number) => { const p = Math.round(proc * 10) / 10; return KLASY.findIndex(([g]) => p < g); };
export const WOJEWODZKIE = ['1465', '1261', '0264', '3064', '2261', '1061', '3262', '0663', '2469', '2061', '1863', '1661', '2862', '2661', '0461', '0463', '0861', '0862'].map(powiat).sort((a, b) => b.proc - a.proc);
const mediana = (x: number[]) => { const s = [...x].sort((a, b) => a - b), i = s.length >> 1; return s.length % 2 ? s[i] : (s[i - 1] + s[i]) / 2; };
/** Środkowy wynik powiatów w każdym województwie. */
export const WOJEWODZTWA = [...new Set(RANKING.map((p) => p.woj))].map((woj) => { const l = RANKING.filter((p) => p.woj === woj); return { woj, proc: mediana(l.map((p) => p.proc)), n: l.length, naj: l[0], ost: l[l.length - 1] }; }).sort((a, b) => b.proc - a.proc);

export const pr = (x: number) => `${x < -0.05 ? '−' : ''}${Math.abs(x).toLocaleString('pl-PL', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
export const zl = (x: number) => `${Math.round(x).toLocaleString('pl-PL', { useGrouping: 'always' } as unknown as Intl.NumberFormatOptions)}\u00a0zł`;
export const pelna = (p: Pick<PowiatW, 'nazwa' | 'miasto'>) => (p.miasto ? p.nazwa : `powiat ${p.nazwa}`);
export const dymek = (t: string) => { const p = powiat(t); return [`+${pr(p.proc)}`, `${pelna(p)}, woj. ${p.woj}`, `mediana ${zl(p.teraz)} brutto, o ${zl(p.zl)} więcej niż rok temu`]; };
export const cytat = (p: PowiatW) => `${p.miasto ? p.nazwa : `Powiat ${p.nazwa}`} (woj. ${p.woj}): mediana pensji w pierwszej połowie ${ROK} r. wyniosła ${zl(p.teraz)} brutto i była o ${pr(p.proc)} wyższa niż rok wcześniej (w Polsce o ${pr(POLSKA.proc)}) – wynika z rankingu Policzalnia.pl na podstawie danych GUS.`;

const l2 = (x: number) => x.toFixed(2).replace('.', ',');
export const csvWzrost = () => '\ufeff' + [
  ['miejsce', 'teryt', 'powiat', 'wojewodztwo', `mediana_brutto_I-VI_${ROK}_zl`, `mediana_brutto_I-VI_${ROK - 1}_zl`, 'wzrost_proc', 'wzrost_ponad_inflacje_proc', 'wzrost_zl', `mediana_brutto_I-VI_${ROK - 2}_zl`, 'wzrost_przez_2_lata_proc', 'uwaga'],
  ...RANKING.map((p) => [p.miejsce, p.t, p.nazwa, p.woj, l2(p.teraz), l2(p.rokTemu), l2(p.proc), l2(p.realnie), l2(p.zl), l2(p.dwaLata), l2(p.proc2), p.miesiecy < 6 ? 'bez lutego – GUS nie podał danych' : '']),
].map((w) => w.join(';')).join('\r\n') + '\r\n';
