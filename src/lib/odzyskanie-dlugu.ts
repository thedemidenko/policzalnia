// Ile kosztuje i co daje dochodzenie długu: odsetki ustawowe za opóźnienie (art. 481 KC), opłata od pozwu
// (ustawa o kosztach sądowych: pełna opłata, 1/4 w postępowaniu nakazowym i EPU – art. 19), przedawnienie (art. 118 KC),
// opłata egzekucyjna komornika (art. 27–28 ustawy o kosztach komorniczych – obciąża dłużnika).
import { obliczOdsetki } from './odsetki';
import { oplataSadowa } from './oplata-sadowa';
import { dataPrzedawnienia, type Roszczenie } from './przedawnienie';
import { oplataEgzekucyjna } from './koszty-komornicze';

export interface DaneDlugu { kwota: number; /** dzień, w którym dług stał się wymagalny */ wymagalnosc: string; dzis: string; rodzaj: Extract<Roszczenie, 'ogolne' | 'firma'> }

export function kosztyDlugu(d: DaneDlugu) {
  const ods = obliczOdsetki(d.kwota, d.wymagalnosc, d.dzis, 'opoznienie');
  const odsetki = d.dzis > d.wymagalnosc ? ods.odsetki : 0;
  const przedawnienie = dataPrzedawnienia(d.rodzaj, d.wymagalnosc);
  return {
    odsetki,
    razem: Math.round((d.kwota + odsetki) * 100) / 100,
    epu: oplataSadowa(d.kwota, 'epu').oplata,
    nakazowe: oplataSadowa(d.kwota, 'nakazowe').oplata,
    pozew: oplataSadowa(d.kwota, 'pozew').oplata,
    przedawnienie,
    przedawnione: !!przedawnienie && d.dzis > przedawnienie,
    komornikMiesiac: oplataEgzekucyjna(d.kwota, 'miesiac').oplata,
    komornik: oplataEgzekucyjna(d.kwota, 'pensja').oplata,
  };
}
