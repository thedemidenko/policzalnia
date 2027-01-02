// Strony kalkulatorów i poradników: podświetlanie bieżącej sekcji w spisie treści i pasek postępu czytania.
export function spisTresci() {
  const linki = [...document.querySelectorAll<HTMLAnchorElement>('.sidebar-spis a[href^="#"]')];
  if (!linki.length || !('IntersectionObserver' in window)) return;
  const cele = linki.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1)))).filter((x): x is HTMLElement => !!x);
  const ustaw = () => {
    // aktywna = ostatni nagłówek, który minął górną krawędź ekranu
    let akt: HTMLElement | undefined;
    for (const c of cele) if (c.getBoundingClientRect().top < 140) akt = c;
    linki.forEach((a) => a.toggleAttribute('aria-current', !!akt && decodeURIComponent(a.hash.slice(1)) === akt.id));
  };
  const io = new IntersectionObserver(ustaw, { rootMargin: '0px 0px -60% 0px' });
  cele.forEach((c) => io.observe(c));
  addEventListener('scroll', ustaw, { passive: true });
  ustaw();
}

export function postepCzytania(tresc: HTMLElement | null) {
  const pasek = document.querySelector<HTMLElement>('.postep span');
  if (!pasek || !tresc) return;
  let czeka = false;
  const licz = () => {
    czeka = false;
    const r = tresc.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * 0.35 - r.top) / Math.max(1, r.height - innerHeight * 0.3)));
    pasek.style.transform = `scaleX(${p})`;
  };
  addEventListener('scroll', () => { if (!czeka) { czeka = true; requestAnimationFrame(licz); } }, { passive: true });
  licz();
}

/** Telefon: przycisk „Spis treści” przy dolnej krawędzi – tylko w treści poradnika i przy przewijaniu w górę. */
export function spisPodReka(tresc: HTMLElement | null) {
  const btn = document.querySelector<HTMLButtonElement>('[data-otworz-spis]');
  const okno = document.getElementById('spis-okno') as HTMLDialogElement | null;
  const zrodlo = document.querySelector('.spis-tresci ol');
  if (!btn || !okno || !tresc || !zrodlo) return;
  const lista = okno.querySelector('ol')!;
  lista.innerHTML = zrodlo.innerHTML;
  const linki = [...lista.querySelectorAll<HTMLAnchorElement>('a')];
  const cel = (a: HTMLAnchorElement) => document.getElementById(decodeURIComponent(a.hash.slice(1)));
  let y0 = scrollY, wGore = false;
  addEventListener('scroll', () => {
    if (Math.abs(scrollY - y0) > 8) { wGore = scrollY < y0; y0 = scrollY; }
    const r = tresc.getBoundingClientRect();
    btn.classList.toggle('widoczny', wGore && r.top < -300 && r.bottom > innerHeight);
  }, { passive: true });
  btn.addEventListener('click', () => {
    let akt: HTMLAnchorElement | undefined;
    linki.forEach((a) => { a.removeAttribute('aria-current'); if ((cel(a)?.getBoundingClientRect().top ?? 1e9) < 160) akt = a; });
    akt?.setAttribute('aria-current', 'true');
    okno.showModal();
    akt?.scrollIntoView({ block: 'center' });
  });
  okno.addEventListener('click', (e) => { if (e.target === okno || (e.target as HTMLElement).closest('a')) okno.close(); });
}
