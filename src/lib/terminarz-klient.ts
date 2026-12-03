// Terminarz w przeglądarce: najbliższy termin, filtry (zapisane w adresie), własny plik .ics
import { ics } from './terminy-ics';

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function uruchomTerminarz(): void {
  const wiersze = [...document.querySelectorAll<HTMLElement>('.ter-lista li[data-id]')];
  const dzis = iso(new Date());
  wiersze.forEach((li) => { if (li.dataset.data! < dzis) li.classList.add('minal'); });
  const widoczne = () => wiersze.filter((li) => !li.hidden);
  const tytul = (li: HTMLElement) => li.querySelector('.ter-tytul')!.textContent!.trim();
  const naj = document.querySelector<HTMLElement>('[data-najblizszy]');
  const pokazNaj = () => {
    if (!naj) return;
    const l = widoczne().filter((li) => li.dataset.data! >= dzis);
    naj.hidden = !l.length;
    if (!l.length) return;
    const data = l[0].dataset.data!, dni = Math.round((Date.parse(data) - Date.parse(dzis)) / 864e5);
    const ile = dni === 0 ? 'dziś' : dni === 1 ? 'jutro' : `za ${dni} dni`;
    naj.replaceChildren();
    const g = document.createElement('b'), o = document.createElement('span');
    g.textContent = `${new Date(data).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', timeZone: 'UTC' })} – ${ile}`;
    o.textContent = `Najbliższy termin: ${l.filter((li) => li.dataset.data === data).map(tytul).join('; ')}`;
    naj.append(g, o);
  };
  const form = document.querySelector<HTMLFormElement>('[data-ter-filtry]');
  if (form) {
    const pola = [...form.querySelectorAll<HTMLInputElement>('input')];
    const par = new URLSearchParams(location.search);
    if (par.has('dla')) {
      const dla = par.get('dla')!.split(',');
      pola.filter((p) => p.name === 'kat').forEach((p) => (p.checked = dla.includes(p.value)));
    }
    ['pit', 'vat'].forEach((n) => { const v = par.get(n); if (v) pola.forEach((p) => { if (p.name === n) p.checked = p.value === `${n}-${v}`; }); });
    const licz = document.querySelector<HTMLElement>('[data-ter-ile]');
    const filtruj = (zapisz: boolean) => {
      const kat = pola.filter((p) => p.name === 'kat' && p.checked).map((p) => p.value);
      const war = pola.filter((p) => p.type === 'radio' && p.checked).map((p) => p.value);
      wiersze.forEach((li) => {
        const k = li.dataset.kat!.split(' ');
        li.hidden = (kat.length > 0 && !k.some((x) => kat.includes(x))) || (!!li.dataset.war && !war.includes(li.dataset.war));
      });
      document.querySelectorAll<HTMLElement>('.ter-miesiac').forEach((s) => (s.hidden = !s.querySelector('li:not([hidden])')));
      if (licz) licz.textContent = String(widoczne().length);
      pokazNaj();
      if (zapisz) {
        const q = new URLSearchParams();
        if (kat.length) q.set('dla', kat.join(','));
        war.forEach((v) => { if (v.endsWith('-k')) q.set(v.slice(0, 3), 'k'); });
        history.replaceState(null, '', `${location.pathname}${q.size ? `?${q.toString().replace(/%2C/g, ',')}` : ''}`);
      }
    };
    form.addEventListener('change', () => filtruj(true));
    form.addEventListener('submit', (e) => e.preventDefault());
    filtruj(false);
    document.querySelector('[data-ter-pobierz]')?.addEventListener('click', () => {
      const lista = widoczne().map((li) => ({ id: li.dataset.id!, data: li.dataset.data!, tytul: tytul(li), opis: li.querySelector('p')!.textContent!, href: li.querySelector('.ter-tytul a')?.getAttribute('href') ?? undefined }));
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([ics('Moje terminy – Policzalnia', lista)], { type: 'text/calendar' }));
      a.download = 'terminarz-podatkowy.ics';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    });
  } else pokazNaj();
}
