// Zaliczka na poczet pensji: przychód w dniu wypłaty, składki i PIT jak od pensji. Koszty (250 zł) i 300 zł z PIT-2 stosuje się
// raz w miesiącu – przyjmujemy, że przy głównej wypłacie. Suma na rękę w miesiącu nie zmienia się przez zaliczkę.
import { r2 } from './format';
import { nettoPensji } from './potracenia';
import { zakres } from './dni-robocze';

export function zaliczkaNaReke(brutto: number): number {
  const spol = r2(brutto * 0.0976) + r2(brutto * 0.015) + r2(brutto * 0.0245), p = r2(brutto - spol);
  return r2(p - r2(p * 0.09) - Math.round(Math.round(p) * 0.12));
}

export function podzialPensji(rok: number, pensja: number, zaliczka: number) {
  const z = Math.min(Math.max(0, zaliczka), pensja), razem = nettoPensji(pensja, { rok }), naReke = Math.min(razem, zaliczkaNaReke(z));
  return { razem, naReke, reszta: r2(razem - naReke) };
}

/** Część pensji wypracowana od początku miesiąca do podanego dnia włącznie (dni robocze). */
export function wypracowane(pensja: number, dzien: string): number {
  const [r, m] = dzien.split('-').map(Number), pierwszy = `${dzien.slice(0, 8)}01`, ostatni = new Date(Date.UTC(r, m, 0)).toISOString().slice(0, 10);
  const wszystkie = zakres(pierwszy, ostatni).dniRobocze;
  return wszystkie ? r2((pensja * zakres(pierwszy, dzien).dniRobocze) / wszystkie) : 0;
}
