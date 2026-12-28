// Dymek i wybór powiatu na mapach powiatów. `opis` zwraca wiersze dymka – pierwszy jest wyróżniony.
export function ozywMape(fig: HTMLElement, opis: (t: string) => string[], wybor?: (t: string) => void) {
  const plotno = fig.querySelector<HTMLElement>('.ml-plotno')!, dymek = fig.querySelector<HTMLElement>('.ml-dymek')!;
  const pokaz = (e: PointerEvent | MouseEvent) => {
    const t = (e.target as Element).getAttribute?.('data-t');
    if (!t) { dymek.hidden = true; return; }
    const r = plotno.getBoundingClientRect();
    dymek.replaceChildren(...opis(t).map((tekst, i) => Object.assign(document.createElement(i ? 'span' : 'b'), { textContent: tekst })));
    dymek.hidden = false;
    const x = e.clientX - r.left, y = e.clientY - r.top;
    dymek.style.left = `${Math.max(0, Math.min(x + 14, r.width - dymek.offsetWidth))}px`;
    dymek.style.top = `${y + 18 + dymek.offsetHeight > r.height ? Math.max(0, y - dymek.offsetHeight - 12) : y + 18}px`;
  };
  plotno.addEventListener('pointermove', pokaz);
  plotno.addEventListener('pointerleave', () => (dymek.hidden = true));
  plotno.addEventListener('click', (e) => { pokaz(e); const t = (e.target as Element).getAttribute?.('data-t'); if (t) wybor?.(t); });
  return (t: string | null) => {
    fig.querySelector('.wybrany')?.classList.remove('wybrany');
    if (t) fig.querySelector(`[data-t="${t}"]`)?.classList.add('wybrany');
  };
}

export const bezOgonkow = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l').trim();
/** Szuka powiatu po tym, co wpisano: „Rzeszow”, „powiat krakowski”, „brzeski, opolskie”. Przy kilku trafieniach wygrywa miasto. */
export function znajdzPowiat<T extends { nazwa: string; woj: string; miasto: boolean }>(lista: T[], q: string): T | undefined {
  const [n, w] = bezOgonkow(q).replace(/^powiat /, '').split(',').map((x) => x.trim());
  if (!n) return undefined;
  const pasuje = lista.filter((x) => !w || bezOgonkow(x.woj).startsWith(w));
  return pasuje.find((x) => bezOgonkow(x.nazwa) === n) ?? (n.length > 2 ? pasuje.filter((x) => bezOgonkow(x.nazwa).startsWith(n)).sort((a, b) => +b.miasto - +a.miasto)[0] : undefined);
}
/** Przycisk kopiujący tekst do schowka. */
export function kopiuj(przycisk: HTMLElement, tekst: () => string) {
  przycisk.addEventListener('click', async () => {
    const stary = przycisk.textContent;
    try { await navigator.clipboard.writeText(tekst()); przycisk.textContent = 'Skopiowano'; } catch { przycisk.textContent = 'Zaznacz i skopiuj ręcznie'; }
    setTimeout(() => (przycisk.textContent = stary), 2000);
  });
}
/** Tabela wszystkich powiatów: szukanie po nazwie; pełna nazwa województwa pokazuje tylko to województwo. */
export function szukajWTabeli(pole: HTMLInputElement, tabela: string, kolWoj: number) {
  const wiersze = [...document.querySelectorAll<HTMLElement>(`${tabela} tbody tr`)].map((tr) => ({ tr, t: bezOgonkow(tr.textContent ?? ''), w: bezOgonkow(tr.children[kolWoj].textContent ?? '') }));
  pole.addEventListener('input', () => { const q = bezOgonkow(pole.value), woj = wiersze.some((x) => x.w === q); wiersze.forEach(({ tr, t, w }) => (tr.hidden = !!q && (woj ? w !== q : !t.includes(q)))); });
}
