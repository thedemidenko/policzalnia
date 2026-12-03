// Formularz pisma: podgląd na żywo, plik Word, druk do PDF. Dane zostają w przeglądarce.
import { PISMA, type Dane, type Pole } from './pisma';
import { docx, type Akapit } from './docx';

export function akapity(cel: HTMLElement, lista: Akapit[]): void {
  cel.replaceChildren(...lista.map((a) => {
    const p = document.createElement(a.s === 'tytul' ? 'h2' : 'p');
    p.className = `pi-${a.s ?? 'tekst'}${a.b ? ' pi-b' : ''}`;
    p.textContent = a.t;
    return p;
  }));
}
export function uruchomPismo(form: HTMLFormElement): void {
  const pismo = PISMA[form.dataset.pismo!], cel = document.querySelector<HTMLElement>('[data-podglad]')!, uw = document.querySelector<HTMLElement>('[data-uwagi]')!;
  const pola = pismo.grupy.flatMap(([, x]) => x);
  const el = (f: Pole) => form.elements.namedItem(f.k) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
  const czytaj = (): Dane => {
    const d: Dane = {};
    for (const f of pola) { const e = el(f); d[f.k] = f.typ === 'checkbox' ? ((e as HTMLInputElement).checked ? '1' : '') : e.value; }
    for (const f of pola) if (f.gdy && !f.gdy(d) && f.typ === 'checkbox') d[f.k] = '';
    return d;
  };
  const odswiez = () => {
    const d = czytaj();
    pola.forEach((f) => { if (f.gdy) el(f).closest<HTMLElement>('label')!.hidden = !f.gdy(d); });
    akapity(cel, pismo.tresc(d));
    const u = pismo.uwagi?.(d) ?? [];
    uw.hidden = !u.length;
    uw.textContent = u.join(' ');
  };
  const teraz = new Date(), iso = `${teraz.getFullYear()}-${String(teraz.getMonth() + 1).padStart(2, '0')}-${String(teraz.getDate()).padStart(2, '0')}`;
  pola.filter((f) => f.k === 'data').forEach((f) => { if (!el(f).value) el(f).value = iso; });
  form.addEventListener('input', odswiez);
  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('reset', () => setTimeout(odswiez));
  document.querySelector('[data-word]')?.addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([docx(pismo.nazwa, pismo.tresc(czytaj()))], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }));
    a.download = `${pismo.plik}.docx`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  });
  document.querySelector('[data-druk]')?.addEventListener('click', () => print());
  odswiez();
}
