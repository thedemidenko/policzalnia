// Plik kalendarza (RFC 5545): zdarzenia całodniowe z przypomnieniem dwa dni wcześniej. Używane w buildzie i w przeglądarce.
export interface Zdarzenie { id: string; data: string; tytul: string; opis: string; href?: string }
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
const zwykly = (iso: string) => iso.replace(/-/g, '');
/** linia do 75 bajtów – polskie litery liczą się podwójnie */
function zawin(l: string): string {
  const enc = new TextEncoder();
  let wynik = '', linia = '', n = 0;
  for (const z of l) {
    const b = enc.encode(z).length;
    if (n + b > 73) { wynik += linia + '\r\n '; linia = ''; n = 1; }
    linia += z; n += b;
  }
  return wynik + linia;
}
export function ics(nazwa: string, lista: Zdarzenie[], stempel = '20261203T000000Z'): string {
  const l = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Policzalnia//Terminarz//PL', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', `X-WR-CALNAME:${esc(nazwa)}`];
  for (const t of lista) {
    const k = new Date(Date.parse(t.data) + 864e5).toISOString().slice(0, 10);
    l.push('BEGIN:VEVENT', `UID:${t.id}-${t.data.slice(0, 4)}@policzalnia.pl`, `DTSTAMP:${stempel}`, `DTSTART;VALUE=DATE:${zwykly(t.data)}`, `DTEND;VALUE=DATE:${zwykly(k)}`, `SUMMARY:${esc(t.tytul)}`, `DESCRIPTION:${esc(t.opis)}`, `URL:https://policzalnia.pl${t.href ?? '/terminarz/'}`, 'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(t.tytul)}`, 'TRIGGER:-P2D', 'END:VALARM', 'END:VEVENT');
  }
  return [...l, 'END:VCALENDAR'].map(zawin).join('\r\n') + '\r\n';
}
