// Urlop bezpłatny – Kodeks pracy (t.j. Dz.U. 2026 poz. 1245): art. 174 (wniosek, brak wliczania do stażu),
// art. 155¹–155³ (urlop wypoczynkowy po powrocie: 1/12 za miesiąc, zaokrąglenie w górę).
// Pensja za część miesiąca: § 12 rozporządzenia z 29.05.1996 (t.j. Dz.U. 2017 poz. 927) – stawka ÷ godziny miesiąca × godziny nieobecności.
// Prawo do leczenia: art. 69 ust. 3 ustawy o świadczeniach opieki zdrowotnej – 30 dni od rozpoczęcia urlopu.
import { zakres, rokPracy } from './dni-robocze';
import { r2 } from './format';

const DZIEN = 86400000;
const t = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const ostatni = (r: number, m: number) => new Date(Date.UTC(r, m, 0)).getUTCDate();

/** Pełne miesiące urlopu: pełne miesiące kalendarzowe, a reszta dni po 30 (przeważający pogląd). */
export function pelneMiesiace(od: string, doD: string): number {
  if (doD < od) return 0;
  let pelne = 0, reszta = 0;
  let r = +od.slice(0, 4), m = +od.slice(5, 7);
  for (;;) {
    const mm = `${r}-${String(m).padStart(2, '0')}`;
    if (`${mm}-01` > doD) break;
    const a = `${mm}-01` > od ? `${mm}-01` : od;
    const kon = `${mm}-${ostatni(r, m)}`;
    const b = kon < doD ? kon : doD;
    if (a === `${mm}-01` && b === kon) pelne++;
    else reszta += (t(b) - t(a)) / DZIEN + 1;
    m++; if (m > 12) { m = 1; r++; }
  }
  return pelne + Math.floor(reszta / 30);
}

/** Urlop wypoczynkowy w roku powrotu do pracy. */
export function wypoczynkowyPoPowrocie(od: string, doD: string, wymiar: number) {
  const powrot = iso(t(doD) + DZIEN);
  const rok = +powrot.slice(0, 4);
  if (pelneMiesiace(od, doD) < 1) return { rok, dni: wymiar, minus: 0 };
  // urlop zaczął się w poprzednim roku albo 1 stycznia: liczy się tylko czas od powrotu do końca roku (art. 155² § 1)
  const miesiace = od <= `${rok}-01-01` ? 13 - +powrot.slice(5, 7) : 12 - pelneMiesiace(od, doD);
  const dni = Math.min(wymiar, Math.ceil(r2((wymiar * Math.max(0, miesiace)) / 12)));
  return { rok, dni, minus: wymiar - dni };
}

/** Pensja brutto utracona przez urlop bezpłatny; dni robocze pon.–pt. po 8 godzin. */
export function utraconaPensja(brutto: number, od: string, doD: string) {
  if (doD < od) return { kwota: 0, dniRobocze: 0 };
  let kwota = 0, dniRobocze = 0;
  let r = +od.slice(0, 4), m = +od.slice(5, 7);
  for (;;) {
    const mm = `${r}-${String(m).padStart(2, '0')}`;
    if (`${mm}-01` > doD) break;
    const a = `${mm}-01` > od ? `${mm}-01` : od;
    const kon = `${mm}-${ostatni(r, m)}`;
    const b = kon < doD ? kon : doD;
    const nieob = zakres(a, b).dniRobocze;
    dniRobocze += nieob;
    const godziny = rokPracy(r).miesiace[m - 1].godziny;
    const caly = a === `${mm}-01` && b === kon;
    kwota += caly ? brutto : Math.min(brutto, r2(r2(brutto / godziny) * nieob * 8));
    m++; if (m > 12) { m = 1; r++; }
  }
  return { kwota: r2(kwota), dniRobocze };
}

/** Ostatni dzień prawa do leczenia na NFZ z tytułu tej pracy, jeśli urlop trwa dłużej niż 30 dni. */
export function koniecPrawaDoLeczenia(od: string, doD: string): string | null {
  const k = iso(t(od) + 30 * DZIEN);
  return doD > k ? k : null;
}
