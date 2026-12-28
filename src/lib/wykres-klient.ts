// Interaktywny wykres liniowy działu /wskazniki/: zakresy, oś czasu z dat, podpowiedź po najechaniu, dotknięciu i strzałkami.
import type { Wykres } from './wskazniki';

const W = 720, H = 330, R = 14, T = 14, B = 32;
const MIES = ['sty', 'lut', 'mar', 'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paź', 'lis', 'gru'];
const kl = (i: number) => `var(--w${i})`;

export function rysujWykres(el: HTMLElement) {
  const w = JSON.parse(el.dataset.wykres!) as Wykres;
  const plotno = el.querySelector<HTMLElement>('.wsk-plotno')!, legenda = el.querySelector<HTMLElement>('.wl-legenda')!;
  const serie = w.serie.map((s) => ({ ...s, p: s.pkt.map(([t, v]) => [Date.parse(t), v] as [number, number]) }));
  const kon = Math.max(...serie.flatMap((s) => s.p.map((x) => x[0])), serie.some((s) => s.schodki) && serie.every((s) => s.schodki) ? Date.now() : 0);
  const dz = w.jednostka === '%' ? 2 : 2;
  const fm = (v: number) => `${v.toLocaleString('pl-PL', { maximumFractionDigits: dz, useGrouping: 'always' } as Intl.NumberFormatOptions)}${w.jednostka === '%' ? '%' : ` ${w.jednostka}`}`;
  // roczne serie (wszystkie punkty 1 stycznia) podpisujemy samym rokiem
  const roczna = serie.some((s) => !s.schodki && s.pkt.every(([t]) => t.endsWith('-01-01')));
  const dzienna = serie.every((s) => s.schodki);
  const podpis = (t: number) => { const d = new Date(t); return roczna ? String(d.getUTCFullYear()) : dzienna ? d.toLocaleDateString('pl-PL', { timeZone: 'UTC' }) : `${MIES[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
  const wart = (s: (typeof serie)[number], t: number): number | null => {
    let v: number | null = null;
    if (s.schodki) { for (const [x, y] of s.p) { if (x > t) break; v = y; } return v; }
    for (const [x, y] of s.p) if (x === t) return y;
    return null;
  };
  const L = el.clientWidth < 480 ? (w.jednostka === '%' ? 76 : 104) : 66;
  let xs: number[] = [], x0 = 0, i0 = 0;
  const X = (t: number) => L + ((t - x0) / (kon - x0 || 1)) * (W - L - R);
  let Y = (v: number) => v;

  const rysuj = (lata: number) => {
    const pocz = Math.min(...serie.map((s) => s.p[0][0]));
    x0 = lata ? Math.max(pocz, kon - lata * 365.25 * 864e5) : pocz;
    const widok = serie.map((s) => {
      const w0 = s.p.filter(([t]) => t >= x0);
      const przed = wart({ ...s, schodki: true }, x0);
      const p = s.schodki && przed != null && (!w0[0] || w0[0][0] > x0) ? [[x0, przed] as [number, number], ...w0] : w0;
      return s.schodki && p.length ? [...p, [kon, p[p.length - 1][1]] as [number, number]] : p;
    });
    const vs = widok.flat().map((p) => p[1]);
    const maxV = Math.max(...vs), minV = Math.min(...vs);
    const dol = minV < 0 ? minV : minV > 0.55 * maxV ? minV - (maxV - minV) * 0.15 : 0;
    const zakr = maxV - dol || 1, rzad = Math.pow(10, Math.floor(Math.log10(zakr / 5)));
    const krok = [1, 2, 2.5, 5, 10].map((k) => k * rzad).find((k) => zakr / k <= 6)!;
    const lo = Math.floor(dol / krok) * krok, hi = Math.ceil(maxV / krok) * krok;
    Y = (v) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
    let g = '';
    for (let v = lo; v <= hi + krok / 2; v += krok) g += `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" class="wl-siatka"/><text x="${L - 8}" y="${Y(v) + 4}" class="wl-os" text-anchor="end">${(Math.round(v * 100) / 100).toLocaleString('pl-PL', { useGrouping: 'always' } as Intl.NumberFormatOptions)}${w.jednostka === '%' ? '%' : ''}</text>`;
    const ra = new Date(x0).getUTCFullYear(), rb = new Date(kon).getUTCFullYear(), ile = rb - ra;
    if (ile <= 2) { const d = new Date(x0); const n = Math.round((kon - x0) / 2.63e9), co = Math.max(1, Math.ceil(n / 6)); for (let m = 0; m <= n; m += co) { const t = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + m, 1); if (t >= x0 - 864e5 && t <= kon) g += `<text x="${Math.min(W - 34, Math.max(L + 14, X(t)))}" y="${H - 8}" class="wl-os" text-anchor="middle">${MIES[new Date(t).getUTCMonth()]} ${String(new Date(t).getUTCFullYear()).slice(2)}</text>`; } }
    else { const co = Math.max(1, Math.ceil(ile / 7)); for (let r = rb; r >= ra; r -= co) { const t = Date.UTC(r, 0, 1); if (t >= x0 - 864e5) g += `<text x="${Math.min(W - 22, Math.max(L + 10, X(t)))}" y="${H - 8}" class="wl-os" text-anchor="middle">${r}</text>`; } }
    const linie = widok.map((p, i) => {
      let dd = '';
      p.forEach(([t, v], j) => { dd += j === 0 ? `M${X(t).toFixed(1)} ${Y(v).toFixed(1)}` : serie[i].schodki ? `H${X(t).toFixed(1)}V${Y(v).toFixed(1)}` : `L${X(t).toFixed(1)} ${Y(v).toFixed(1)}`; });
      return `<path d="${dd}" class="wsk-linia" style="--k:${kl(i)}"/>`;
    }).join('');
    plotno.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" tabindex="0" aria-label="${w.tytul}. Strzałkami w lewo i w prawo przejdziesz po punktach.">${g}${linie}<g class="wsk-kursor" visibility="hidden"><line y1="${T}" y2="${H - B}"/>${serie.map((_, i) => `<circle r="5" style="--k:${kl(i)}"/>`).join('')}</g></svg><div class="wsk-dymek" role="status" hidden></div>`;
    xs = [...new Set([...widok.flatMap((p, i) => (roczna && serie[i].schodki ? [] : p.map((q) => q[0])))])].sort((a, b) => a - b);
    i0 = xs.length - 1;
    el.querySelectorAll<HTMLButtonElement>('[data-lata]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.lata! === lata)));
    legenda.innerHTML = serie.map((s, i) => `<span style="--k:${kl(i)}"><i></i>${s.nazwa}: <b>${fm(s.p[s.p.length - 1][1])}</b></span>`).join('');
    const svg = plotno.querySelector('svg')!, kur = svg.querySelector<SVGGElement>('.wsk-kursor')!, dym = plotno.querySelector<HTMLElement>('.wsk-dymek')!;
    const pokaz = (i: number) => {
      i0 = Math.max(0, Math.min(xs.length - 1, i));
      const t = xs[i0], x = X(t);
      kur.setAttribute('visibility', 'visible');
      const ln = kur.querySelector('line')!; ln.setAttribute('x1', String(x)); ln.setAttribute('x2', String(x));
      let h = `<b>${podpis(t)}</b>`;
      kur.querySelectorAll('circle').forEach((c, j) => { const v = wart(serie[j], t); c.setAttribute('visibility', v == null ? 'hidden' : 'inherit'); if (v != null) { c.setAttribute('cx', String(x)); c.setAttribute('cy', String(Y(v))); h += `<span style="--k:${kl(j)}"><i></i>${serie[j].nazwa}: <b>${fm(v)}</b></span>`; } });
      dym.innerHTML = h; dym.hidden = false;
      const szer = plotno.clientWidth, px = (x / W) * szer, dw = dym.offsetWidth;
      dym.style.left = `${Math.max(0, Math.min(szer - dw, px > szer / 2 ? px - dw - 14 : px + 14))}px`;
    };
    const schowaj = () => { kur.setAttribute('visibility', 'hidden'); dym.hidden = true; };
    svg.addEventListener('pointermove', (e) => { const r = svg.getBoundingClientRect(), t = x0 + (((e.clientX - r.left) / r.width) * W - L) / (W - L - R) * (kon - x0); let b = 0; xs.forEach((v, i) => { if (Math.abs(v - t) < Math.abs(xs[b] - t)) b = i; }); pokaz(b); });
    svg.addEventListener('pointerleave', schowaj);
    svg.addEventListener('blur', schowaj);
    svg.addEventListener('keydown', (e) => { const k = (e as KeyboardEvent).key; if (k === 'ArrowLeft' || k === 'ArrowRight') { e.preventDefault(); pokaz(dym.hidden ? i0 : i0 + (k === 'ArrowLeft' ? -1 : 1)); } });
  };
  el.querySelectorAll<HTMLButtonElement>('[data-lata]').forEach((b) => b.addEventListener('click', () => rysuj(+b.dataset.lata!)));
  rysuj(w.zakresy.length > 2 ? w.zakresy[1][1] : w.zakresy[w.zakresy.length - 1][1]);
  el.querySelector('[data-png]')?.addEventListener('click', () => void pobierzPng(el, w, serie.map((x) => `${x.nazwa}: ${fm(x.p[x.p.length - 1][1])}`)));
}

/** Zapisuje widoczny wykres jako obraz PNG z tytułem, legendą i podpisem źródła – zawsze w jasnych kolorach, do użycia w artykule. */
async function pobierzPng(el: HTMLElement, w: Wykres, opisy: string[]) {
  const K = ['#2a3bd1', '#c2410c', '#0e7a56'], SZ = 1440, M = 60;
  const svg = el.querySelector('.wsk-plotno svg')!.cloneNode(true) as SVGElement;
  svg.querySelector('.wsk-kursor')?.remove();
  svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  svg.setAttribute('width', String(SZ - 2 * M)); svg.setAttribute('height', String(((SZ - 2 * M) * H) / W));
  const styl = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  styl.textContent = `:root{${K.map((k, i) => `--w${i}:${k}`).join(';')}}.wl-siatka{stroke:#dcd7c9;stroke-width:1}.wl-os{font:12px system-ui,sans-serif;fill:#5d6072}.wsk-linia{fill:none;stroke:var(--k);stroke-width:2.6;stroke-linejoin:round}`;
  svg.prepend(styl);
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`;
  await img.decode();
  const c = document.createElement('canvas'), x = c.getContext('2d')!, font = getComputedStyle(document.body).fontFamily;
  const lamane = (t: string, f: string) => { x.font = f; const o: string[] = []; let l = ''; for (const s of t.split(' ')) { if (l && x.measureText(`${l} ${s}`).width > SZ - 2 * M) { o.push(l); l = s; } else l = l ? `${l} ${s}` : s; } return [...o, l]; };
  const fT = `700 46px ${font}`, fL = `600 27px ${font}`, fZ = `400 23px ${font}`;
  const tytul = lamane(w.tytul, fT), zr = lamane(`Policzalnia.pl na podstawie danych: ${w.zrodlo}. Stan na ${new Date().toLocaleDateString('pl-PL')}`, fZ);
  const wysW = ((SZ - 2 * M) * H) / W, yW = M + tytul.length * 56 + 10, yL = yW + wysW + 46, yZ = yL + opisy.length * 40 + 22;
  c.width = SZ; c.height = yZ + zr.length * 32 + M - 20;
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = '#17192b'; x.font = fT; tytul.forEach((t, i) => x.fillText(t, M, M + 38 + i * 56));
  x.drawImage(img, M, yW, SZ - 2 * M, wysW);
  x.font = fL; opisy.forEach((t, i) => { x.fillStyle = K[i]; x.fillRect(M, yL + i * 40 - 11, 34, 6); x.fillStyle = '#17192b'; x.fillText(t, M + 48, yL + i * 40); });
  x.font = fZ; x.fillStyle = '#5d6072'; zr.forEach((t, i) => x.fillText(t, M, yZ + i * 32));
  const a = document.createElement('a');
  a.href = c.toDataURL('image/png'); a.download = `policzalnia-${location.pathname.split('/').filter(Boolean).pop()}.png`; a.click();
}
