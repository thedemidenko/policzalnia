// Widżety w treści poradników: <div data-widzet="nazwa" data-…> (blok ```widzet w Markdown).
// Każdy widżet buduje mały interaktywny kalkulator i korzysta z tych samych bibliotek co kalkulatory.
export type Widzet = (el: HTMLElement) => void;

const zl = (n: number) => n.toLocaleString('pl-PL', { style: 'currency', currency: 'PLN', maximumFractionDigits: 0, useGrouping: 'always' } as Intl.NumberFormatOptions);

export const WIDZETY: Record<string, () => Promise<Widzet>> = {
  // świadczenie wspierające – od kiedy i ile wyrównania (art. 26 ustawy)
  'wspierajace-od-kiedy': async () => {
    const { odKiedyWspierajace } = await import('./swiadczenie-wspierajace');
    return (el) => {
      const dzis = new Date().toISOString().slice(0, 10);
      const wstecz = (n: number) => { const t = new Date(); t.setUTCDate(1); t.setUTCMonth(t.getUTCMonth() - n); return t.toISOString().slice(0, 8); };
      el.innerHTML = `<h3>Od kiedy dostaniesz świadczenie wspierające?</h3>
        <label>Wniosek do WZON złożony<input type="date" value="${wstecz(4)}10" data-i="w"></label>
        <label>Data wydania decyzji WZON<input type="date" value="${wstecz(1)}15" data-i="d"></label>
        <label>Wniosek do ZUS złożony (lub planowany)<input type="date" value="${dzis}" data-i="z"></label>
        <label>Punkty w decyzji <output data-o="p"></output><input type="range" min="70" max="100" step="1" value="85" data-i="p"></label>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const q = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const data = (iso: string) => new Date(iso + 'T12:00:00Z').toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
      const MIES = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
      const mies = (ym: string) => `${MIES[+ym.slice(5, 7) - 1]} ${ym.slice(0, 4)} r.`;
      const licz = () => {
        const p = +q('p').value; o('p').textContent = `${p} pkt`;
        const w = q('w').value || dzis, d = q('d').value || dzis, z = q('z').value || dzis;
        if (d < w || z < d) { o('werdykt').textContent = 'Sprawdź daty'; o('opis').textContent = 'Decyzja nie może być wcześniejsza niż wniosek do WZON, a wniosek do ZUS – wcześniejszy niż decyzja.'; return; }
        const r = odKiedyWspierajace({ wniosekWzon: w, decyzja: d, wniosekZus: z, punkty: p });
        o('werdykt').textContent = `Od ${mies(r.start)} · ${zl(r.kwota)} miesięcznie`;
        o('opis').textContent = r.wTerminie
          ? `Wniosek do ZUS mieści się w 3 miesiącach od decyzji (termin: ${data(r.termin)}), więc świadczenie przysługuje od miesiąca wniosku do WZON. Za ${r.zaleglych} ${r.zaleglych === 1 ? 'miesiąc' : r.zaleglych < 5 ? 'miesiące' : 'miesięcy'} do miesiąca wniosku do ZUS włącznie to ok. ${zl(r.wyrownanie)} wyrównania.`
          : `Wniosek do ZUS po ${data(r.termin)} – świadczenie przysługuje dopiero od miesiąca wniosku do ZUS. Przepada ${r.utracone} ${r.utracone === 1 ? 'miesiąc' : r.utracone < 5 ? 'miesiące' : 'miesięcy'}, czyli ok. ${zl(r.strata)}.`;
        o('opis').textContent += ' Liczymy według obecnej renty socjalnej – od 1 marca kwoty rosną.';
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // IP Box – ile zwrotu z korekt PIT za lata wstecz i do kiedy
  'ip-box-korekta': async () => {
    const { korektaWstecz } = await import('./ip-box');
    return (el) => {
      const dzis = new Date().toISOString().slice(0, 10);
      const rok = +dzis.slice(0, 4);
      const lata = Array.from({ length: 6 }, (_, i) => rok - 6 + i).filter((r) => r >= 2019);
      el.innerHTML = `<h3>Ile odzyskasz, korygując PIT za lata wstecz?</h3>
        <label>Dochód z praw do programu rocznie (średnio) <output data-o="d"></output><input type="range" min="20000" max="600000" step="10000" value="200000" data-i="d"></label>
        <label>Jak był opodatkowany<select data-i="s"><option value="0.19">podatek liniowy 19%</option><option value="0.32">skala – w progu 32%</option><option value="0.12">skala – w progu 12%</option></select></label>
        <label>Wskaźnik nexus <output data-o="n"></output><input type="range" min="0.3" max="1" step="0.05" value="1" data-i="n"></label>
        <div class="wz-slupki" data-o="b"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const q = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const data = (iso: string) => new Date(iso + 'T12:00:00Z').toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
      const licz = () => {
        const d = +q('d').value, s = +q('s').value, n = +q('n').value;
        o('d').textContent = zl(d); o('n').textContent = n.toLocaleString('pl-PL');
        const r = korektaWstecz({ lata: lata.map((rk) => ({ rok: rk, dochodIp: d })), stawkaZwykla: s, nexus: n, dzis });
        const max = Math.max(...r.wiersze.map((w) => w.zwrot + w.przepadlo), 1);
        o('b').innerHTML = r.wiersze.map((w) => `<div class="ws-wiersz"><span class="ws-et">PIT za ${w.rok}${w.mozliwa ? '' : ' – za późno'}</span><span class="ws-pasek"><i style="--w:${(((w.zwrot || w.przepadlo) / max) * 100).toFixed(1)}%;--k:var(--w${w.mozliwa ? 1 : 0})"></i></span><b>${zl(w.zwrot || 0)}</b></div>`).join('');
        const pierwszy = r.wiersze.find((w) => w.mozliwa);
        o('werdykt').textContent = `Do odzyskania ok. ${zl(r.razem)}`;
        o('opis').textContent = (pierwszy ? `Najstarszy rok, który da się jeszcze poprawić, to ${pierwszy.rok} – korektę razem z wnioskiem o stwierdzenie nadpłaty trzeba złożyć najpóźniej ${data(pierwszy.korektaDo)}. ` : '') + 'Zakładamy ten sam dochód w każdym roku i że wszystkie warunki IP Box były spełnione – prace B+R, autorskie prawa do programu i ewidencja dochodu z każdego prawa. Składka zdrowotna się nie zmienia.';
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // estoński CIT: pensja zarządu z powołania + dywidenda – ile zostaje wspólnikowi
  'wyplata-spolki': async () => {
    const { wyplataZeSpolki, najlepszaPensja } = await import('./wyplata-spolki');
    return (el) => {
      el.innerHTML = `<h3>Pensja czy dywidenda – jak wypłacać zysk ze spółki?</h3>
        <label>Ile spółka może wypłacić w roku (przed podatkami) <output data-o="p"></output><input type="range" min="50000" max="1000000" step="10000" value="200000" data-i="p"></label>
        <label>Pensja zarządu z powołania rocznie <output data-o="w"></output><input type="range" min="0" max="200000" step="1000" value="0" data-i="w"></label>
        <label>Stawka ryczałtu<select data-i="m"><option value="1">10% – mały podatnik lub nowa spółka</option><option value="0">20% – pozostałe</option></select></label>
        <div class="wz-slupki" data-o="b"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const q = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const pula = +q('p').value, maly = q('m').value === '1';
        const w = Math.min(+q('w').value, pula);
        o('p').textContent = zl(pula); o('w').textContent = w ? zl(w) : 'brak';
        const r = wyplataZeSpolki({ pula, pensjaRocznie: w, maly });
        const best = najlepszaPensja(pula, maly);
        const wiersze: [string, number, number][] = [['Pensja na rękę', r.pensja.netto, 1], ['Dywidenda na rękę', r.dywidenda.naReke, 3], ['Ryczałt spółki', r.dywidenda.podatekSpolki, 2], ['PIT i zdrowotna', r2(r.dywidenda.pitDywidendy + r.pensja.pit + r.pensja.zdrowotna), 4]];
        const max = Math.max(...wiersze.map((x) => x[1]), 1);
        o('b').innerHTML = wiersze.map(([t, v, k]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${k})"></i></span><b>${zl(v)}</b></div>`).join('');
        o('werdykt').textContent = `Na rękę ${zl(r.naReke)} · podatki ${r.obciazenie.toLocaleString('pl-PL')}%`;
        const roznica = r2(best.naReke - r.naReke);
        o('opis').textContent = (roznica > 1 ? `Najwięcej zostaje przy pensji ok. ${zl(best.pensja)} rocznie – o ${zl(roznica)} więcej niż teraz. ` : 'To najkorzystniejszy podział przy tej kwocie. ') + 'Pensja do ok. 33 000 zł rocznie mieści się w kwocie wolnej i kosztach – płacisz od niej tylko 9% zdrowotnej, a w spółce obniża ona zysk objęty ryczałtem. Wyżej każda złotówka pensji kosztuje 21% (12% PIT + 9%) albo 41% po przekroczeniu 120 000 zł. Zakładamy brak innych dochodów na skali; pensja ponad 5-krotność średniej w spółce to ukryty zysk.';
      };
      const r2 = (n: number) => Math.round(n * 100) / 100;
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // auto prywatne z kilometrówką vs samochód służbowy – bilans pracownika
  'auto-pracownika': async () => {
    const { bilansKilometrowki, kosztAutaSluzbowego } = await import('./auto-pracownika');
    return (el) => {
      el.innerHTML = `<h3>Prywatne auto w pracy – zarabiasz czy dokładasz?</h3>
        <label>Kilometry służbowe w miesiącu <output data-o="km"></output><input type="range" min="0" max="3000" step="50" value="400" data-i="km"></label>
        <label>Jak rozlicza pracodawca<select data-i="s"><option value="przebieg">za przejechane km (ewidencja)</option><option value="r300">ryczałt – limit 300 km</option><option value="r500">ryczałt – limit 500 km</option><option value="r700">ryczałt – limit 700 km</option></select></label>
        <label>Silnik<select data-i="p"><option value="pow900">powyżej 900 cm³ (1,15 zł/km)</option><option value="do900">do 900 cm³ (0,89 zł/km)</option></select></label>
        <label>Spalanie <output data-o="sp"></output><input type="range" min="3" max="14" step="0.5" value="7" data-i="sp"></label>
        <label>Cena paliwa <output data-o="c"></output><input type="range" min="4" max="9" step="0.05" value="6" data-i="c"></label>
        <label>Serwis, opony i utrata wartości na 1 km <output data-o="z"></output><input type="range" min="0" max="1.2" step="0.05" value="0.4" data-i="z"></label>
        <div class="wz-slupki" data-o="b"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const q = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const km = +q('km').value, s = q('s').value, sp = +q('sp').value, c = +q('c').value, z = +q('z').value;
        o('km').textContent = `${km.toLocaleString('pl-PL')} km`; o('sp').textContent = `${sp.toLocaleString('pl-PL')} l/100 km`;
        o('c').textContent = `${c.toLocaleString('pl-PL', { minimumFractionDigits: 2 })} zł/l`; o('z').textContent = `${z.toLocaleString('pl-PL', { minimumFractionDigits: 2 })} zł`;
        const r = bilansKilometrowki({ km, sposob: s === 'przebieg' ? 'przebieg' : 'ryczalt', limitKm: s === 'przebieg' ? undefined : +s.slice(1), pojazd: q('p').value as 'pow900', spalanie: sp, cenaPaliwa: c, zuzycie: z });
        const max = Math.max(r.naRekeZwrot, r.koszt, 1);
        o('b').innerHTML = ([['Zwrot od pracodawcy', r.naRekeZwrot, 1], ['Realny koszt jazd', r.koszt, 3]] as [string, number, number][]).map(([t, v, k]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${k})"></i></span><b>${zl(v)}</b></div>`).join('');
        o('werdykt').textContent = r.bilans >= 0 ? `Zostaje ci ${zl(r.bilans)} miesięcznie` : `Dokładasz ${zl(-r.bilans)} miesięcznie`;
        const sl = kosztAutaSluzbowego({ male: false }), sm = kosztAutaSluzbowego({ male: true });
        o('opis').textContent = `Realny koszt to ${zl(r.kosztKm)} za 1 km (paliwo + zużycie). ${s === 'przebieg' ? 'Przy rozliczeniu za kilometry zwrot rośnie razem z przebiegiem.' : 'Ryczałt nie zależy od przebiegu – przy dużej liczbie kilometrów szybko przestaje pokrywać koszty, a za dni nieobecności spada o 1/22.'} Dla porównania: auto służbowe z prawem do jazd prywatnych kosztuje pracownika w podatku i składkach ok. ${zl(sl.razem)} miesięcznie (ryczałt 400 zł) albo ${zl(sm.razem)} (250 zł – silnik do 60 kW lub elektryk), przy stawce PIT 12%.`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // dział spadku: spłaty, PCC, notariusz albo sąd, PIT przy sprzedaży
  'dzial-spadku': async () => {
    const { dzialSpadku } = await import('./dzial-spadku');
    return (el) => {
      const rok = new Date().getFullYear();
      el.innerHTML = `<h3>Dział spadku – ile spłaty i ile kosztów?</h3>
        <label>Wartość rynkowa mieszkania <output data-o="w"></output><input type="range" min="100000" max="2000000" step="10000" value="600000" data-i="w"></label>
        <label>Udział osoby, która przejmuje mieszkanie <output data-o="u"></output><input type="range" min="5" max="95" step="0.5" value="50" data-i="u"></label>
        <label>Ilu pozostałych spadkobierców do spłaty<select data-i="n"><option>1</option><option>2</option><option>3</option><option>4</option></select></label>
        <label>Gdzie dział<select data-i="t"><option value="notariusz">u notariusza (umowa)</option><option value="sadZgodny">w sądzie – zgodny wniosek</option><option value="sadSporny">w sądzie – spór</option></select></label>
        <label class="przelacznik"><input type="checkbox" data-i="z"> część mieszkania ma ktoś z innego tytułu (np. żyjący rodzic)</label>
        <label class="przelacznik"><input type="checkbox" data-i="b"> bez spłat – pozostali oddają udziały za darmo</label>
        <label class="przelacznik"><input type="checkbox" data-i="g" checked> pozostali to najbliższa rodzina (I grupa podatkowa)</label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const q = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const w = +q('w').value, u = +q('u').value, n = +q('n').value, tryb = q('t').value as 'notariusz';
        o('w').textContent = zl(w); o('u').textContent = `${u.toLocaleString('pl-PL')}%`;
        const r = dzialSpadku({ wartosc: w, udzial: u, pozostali: n, tryb, bezSplat: q('b').checked, grupaI: q('g').checked, zeZniesieniem: q('z').checked, rok });
        const wiersze: [string, number, number][] = [['Spłaty razem', r.splaty, 0], ['PCC 2%', r.pcc, 2], [tryb === 'notariusz' ? 'Notariusz z VAT' : 'Opłata sądowa', r.notariusz || r.sad, 3], ['Wpis do księgi', r.ksiega, 4]];
        const max = Math.max(...wiersze.map((x) => x[1]), 1);
        o('s').innerHTML = wiersze.map(([t, v, k]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${k})"></i></span><b>${zl(v)}</b></div>`).join('');
        o('werdykt').textContent = r.splaty ? `Spłata ${zl(r.splataNaOsobe)}${n > 1 ? ' dla każdej osoby' : ''} · koszty ${zl(r.razem)}` : `Bez spłat · koszty ${zl(r.razem)}`;
        const opis: string[] = [];
        if (r.pcc) opis.push(`PCC płaci osoba przejmująca mieszkanie – od wartości ponad swój udział (${zl(r.nadwyzka)}).`);
        if (r.sdUwaga) opis.push(r.sdUwaga);
        if (tryb !== 'notariusz') opis.push('W sporze dochodzi zaliczka na biegłego, który wyceni mieszkanie – jej wysokość ustala sąd.');
        opis.push(`Spłata do wysokości udziału nie jest dla otrzymującego przychodem w PIT. Przejmujący, który sprzeda mieszkanie przed 1 stycznia ${r.pitWolneOd}, zapłaci PIT od części dokupionej w dziale – za odziedziczony udział 5 lat liczy się od zakupu przez spadkodawcę.`);
        o('opis').textContent = opis.join(' ');
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // utrata pracy: od kiedy zasiłek, ile, do kiedy ubezpieczenie zdrowotne (ustawa o rynku pracy art. 218–220, 225)
  'utrata-pracy': async () => {
    const { planBezrobocia } = await import('./bezrobocie');
    return (el) => {
      const dzis = new Date().toISOString().slice(0, 10);
      el.innerHTML = `<h3>Utrata pracy – od kiedy i ile zasiłku?</h3>
        <label>Ostatni dzień pracy<input type="date" value="${dzis}" data-i="k"></label>
        <label>Jak skończyła się umowa<select data-i="s"><option value="pracodawca">wypowiedzenie od pracodawcy</option><option value="terminowa">koniec umowy na czas określony</option><option value="porozumienieZakład">porozumienie – redukcja, likwidacja, upadłość, przeprowadzka</option><option value="porozumienie">porozumienie stron z innego powodu</option><option value="wlasne">moje wypowiedzenie</option><option value="wlasnePrzeprowadzka">moje wypowiedzenie z powodu przeprowadzki</option><option value="art55">rozwiązanie przeze mnie bez wypowiedzenia (art. 55 KP)</option><option value="dyscyplinarka">zwolnienie dyscyplinarne</option></select></label>
        <label class="przelacznik"><input type="checkbox" data-i="o" checked> w ostatnich 18 miesiącach mam co najmniej 365 dni pracy za co najmniej płacę minimalną</label>
        <label class="przelacznik"><input type="checkbox" data-i="z"> mam co najmniej 20 lat pracy (zasiłek 120%)</label>
        <label class="przelacznik"><input type="checkbox" data-i="l"> zasiłek przez rok: dziecko i bezrobotny małżonek, samotny rodzic, 50+ z 20 latami, niepełnosprawność, Karta Dużej Rodziny</label>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const q = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const data = (iso: string) => new Date(iso + 'T12:00:00Z').toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
      const licz = () => {
        const p = planBezrobocia({ koniec: q('k').value || dzis, sposob: q('s').value as 'pracodawca', okres365: q('o').checked, staz20: q('z').checked, dluzszy: q('l').checked });
        o('werdykt').textContent = p.prawo ? `Zasiłek od ${data(p.zasilekOd!)}: ${zl(p.netto90)} na rękę przez pierwsze 90 dni` : 'Zasiłek nie przysługuje – ale rejestracja nadal się opłaca';
        const t: string[] = [];
        t.push(p.prawo ? `Później ${zl(p.nettoPozniej)} miesięcznie, razem ok. ${zl(p.sumaNetto)} za ${p.dniPlatne} dni (${p.powod}).` : `Powód: ${p.powod}. Status bezrobotnego daje mimo to ubezpieczenie zdrowotne, a także dostęp do szkoleń, staży i dofinansowania na firmę.`);
        t.push(`Zarejestruj się najlepiej następnego dnia po ostatnim dniu pracy – zasiłek liczy się od dnia rejestracji. Ubezpieczenie zdrowotne z pracy wygasa ${data(p.zdrowotneDo)}.`);
        o('opis').textContent = t.join(' ');
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // komornik: terminy skargi i spłaty z 3% opłatą, kwota wolna na koncie, przedawnienie (art. 767 § 4, 825 pkt 1¹ KPC)
  'komornik-co-teraz': async () => {
    const { komornik } = await import('./komornik');
    return (el) => {
      const dzis = new Date().toISOString().slice(0, 10);
      el.innerHTML = `<h3>Komornik się odezwał – co i do kiedy?</h3>
        <label>Dzień doręczenia pisma od komornika<input type="date" value="${dzis}" data-i="d"></label>
        <label>Dług z pisma (z odsetkami i kosztami) <output data-o="k"></output><input type="range" min="500" max="100000" step="500" value="8000" data-i="k"></label>
        <label class="przelacznik"><input type="checkbox" data-i="s"> dług jest stary – sprawdź przedawnienie</label>
        <label data-o="sl" style="display:none">Kiedy uprawomocnił się wyrok lub nakaz (albo ostatnia wcześniejsza egzekucja)<input type="date" value="2019-06-01" data-i="o"></label>
        <div class="wz-slupki" data-o="b"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const q = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const data = (iso: string) => new Date(iso + 'T12:00:00Z').toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
      const licz = () => {
        const stary = q('s').checked;
        o('sl').style.display = stary ? '' : 'none';
        const x = komornik({ doreczenie: q('d').value || dzis, kwota: +q('k').value, ostatnio: stary ? q('o').value || undefined : undefined });
        o('k').textContent = zl(+q('k').value);
        const max = Math.max(x.oplataPozniej, 1);
        o('b').innerHTML = ([['Opłata, gdy zapłacisz komornikowi w miesiąc', x.oplataWMiesiac, 2], ['Opłata, gdy komornik ściągnie z pensji lub konta', x.oplataPozniej, 0]] as [string, number, number][]).map(([t, v, k]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${k})"></i></span><b>${zl(v)}</b></div>`).join('');
        o('werdykt').textContent = `Skarga na czynność do ${data(x.skargaDo)} · spłata z opłatą 3% do ${data(x.splata3Do)}`;
        const t: string[] = [];
        t.push(`Wpłata do komornika w ciągu miesiąca od doręczenia zawiadomienia o wszczęciu egzekucji obniża opłatę o ${zl(x.oszczednosc)}.`);
        t.push(`Na koncie co miesiąc zostaje wolne ${zl(x.wolneKonto)} (75% płacy minimalnej) – nie przy alimentach.`);
        if (stary && x.przedawnienie) t.push(x.przedawnionePrzedWnioskiem ? `Dług mógł się przedawnić ${data(x.przedawnienie)}, zanim wierzyciel złożył wniosek do komornika – możesz żądać umorzenia egzekucji (art. 825 pkt 1¹ KPC), chyba że wierzyciel wykaże przerwanie biegu.` : `Przedawnienie upłynęłoby dopiero ${data(x.przedawnienie)} – egzekucja w terminie.`);
        o('opis').textContent = t.join(' ');
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // koniec roku: ile podatku za 2026 r. obniżą jeszcze IKZE, darowizna i internet
  'koniec-roku': async () => {
    const { koniecRoku } = await import('./koniec-roku');
    return (el) => {
      el.innerHTML = `<h3>Ile podatku odzyskasz, jeśli zdążysz przed 31 grudnia?</h3>
        <label>Jak się rozliczasz<select data-i="f"><option value="skala12">skala – 12%</option><option value="skala32">skala – 32% (drugi próg)</option><option value="liniowy">podatek liniowy 19%</option><option value="r8.5">ryczałt 8,5%</option><option value="r12">ryczałt 12%</option><option value="r15">ryczałt 15%</option></select></label>
        <label class="przelacznik"><input type="checkbox" data-i="j"> prowadzę działalność (wyższy limit IKZE)</label>
        <label>Dochód w tym roku (przy ryczałcie – przychód) <output data-o="d"></output><input type="range" min="20000" max="400000" step="5000" value="90000" data-i="d"></label>
        <label>Na IKZE wpłacono już w tym roku <output data-o="w"></output><input type="range" min="0" max="16956" step="100" value="0" data-i="w"></label>
        <label>Dopłata na IKZE do 31 grudnia <output data-o="i"></output><input type="range" min="0" max="16956" step="100" value="5000" data-i="i"></label>
        <label>Darowizna na OPP, cele religijne lub szkołę <output data-o="g"></output><input type="range" min="0" max="20000" step="100" value="500" data-i="g"></label>
        <label>Opłacone faktury za internet w 2026 r. <output data-o="n"></output><input type="range" min="0" max="760" step="10" value="600" data-i="n"></label>
        <div class="wz-slupki" data-o="b"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const q = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const fv = q('f').value, ryczalt = fv.startsWith('r');
        const x = koniecRoku({ forma: ryczalt ? 'ryczalt' : (fv as 'skala12' | 'skala32' | 'liniowy'), stawkaRyczaltu: ryczalt ? +fv.slice(1) : undefined, dzialalnosc: q('j').checked, dochod: +q('d').value, ikzeWplacone: +q('w').value, ikzeDoplata: +q('i').value, darowizna: +q('g').value, internet: +q('n').value });
        o('d').textContent = zl(+q('d').value); o('w').textContent = zl(+q('w').value); o('i').textContent = zl(+q('i').value); o('g').textContent = zl(+q('g').value); o('n').textContent = zl(+q('n').value);
        const max = Math.max(...x.pozycje.map((p) => p.oszczednosc), 1);
        o('b').innerHTML = x.pozycje.map((p, i) => `<div class="ws-wiersz"><span class="ws-et">${p.nazwa}</span><span class="ws-pasek"><i style="--w:${((p.oszczednosc / max) * 100).toFixed(1)}%;--k:var(--w${i})"></i></span><b>${zl(p.oszczednosc)}</b></div>`).join('');
        o('werdykt').textContent = `Mniej podatku za 2026 r.: ${zl(x.razem)}`;
        const uw: string[] = [];
        uw.push(`Limit IKZE na 2026 r.: ${zl(x.limitIkze)}, wolne jeszcze ${zl(x.ikzeWolne)}.`);
        if (!x.darowiznaOk) uw.push('Na podatku liniowym odliczysz tylko darowiznę na kształcenie zawodowe w publicznych szkołach – darowizna na fundację nie obniży podatku.');
        else uw.push(`Darowizny odliczysz do 6% dochodu, czyli do ${zl(x.limitDarowizn)}.`);
        if (fv === 'liniowy') uw.push('Ulgi na internet na liniowym nie ma.');
        uw.push('Pieniądze muszą dotrzeć do 31 grudnia. 24–27 grudnia banki nie księgują przelewów między bankami, więc bezpieczniej zlecić je przed świętami albo najpóźniej 28–29 grudnia.');
        o('opis').textContent = uw.join(' ');
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // raty 0%: ile naprawdę kosztują, RRSO i czy działa ustawa o kredycie konsumenckim
  'raty-zero': async () => {
    return (el) => {
      el.innerHTML = `<h3>Ile naprawdę kosztują „raty 0%”?</h3>
        <label>Cena towaru <output data-o="c"></output><input type="range" min="500" max="20000" step="100" value="4000" data-i="c"></label>
        <label>Liczba rat<select data-i="n"><option>10</option><option selected>20</option><option>30</option><option>40</option><option>50</option></select></label>
        <label>Prowizja doliczona do rat <output data-o="p"></output><input type="range" min="0" max="15" step="0.5" value="0" data-i="p"></label>
        <label>Ubezpieczenie miesięcznie <output data-o="u"></output><input type="range" min="0" max="40" step="1" value="9" data-i="u"></label>
        <label>Rabat przy zapłacie gotówką <output data-o="r"></output><input type="range" min="0" max="15" step="1" value="0" data-i="r"></label>
        <div class="wz-slupki" data-o="b"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const q = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const pr = (v: number) => `${v.toLocaleString('pl-PL', { maximumFractionDigits: 2 })}%`;
      const licz = () => {
        const cena = +q('c').value, n = +q('n').value, p = +q('p').value, u = +q('u').value, rab = +q('r').value;
        o('c').textContent = zl(cena); o('p').textContent = pr(p); o('u').textContent = u ? zl(u) : 'brak'; o('r').textContent = rab ? pr(rab) : 'brak';
        const gotowka = Math.round(cena * (1 - rab / 100));
        const prow = Math.round(cena * p) / 100;
        const rata = Math.round(((cena + prow) / n + u) * 100) / 100;
        const suma = Math.round(rata * n * 100) / 100;
        const koszt = Math.round((suma - gotowka) * 100) / 100;
        // RRSO: wypłata = cena gotówkowa, spłata = raty
        const npv = (i: number) => Array.from({ length: n }, (_, k) => rata / Math.pow(1 + i, k + 1)).reduce((a, b) => a + b, 0) - gotowka;
        let lo = 0, hi = 0.2; for (let k = 0; k < 100; k++) { const mid = (lo + hi) / 2; if (npv(mid) > 0) lo = mid; else hi = mid; }
        const rrso = koszt > 0 ? Math.round((Math.pow(1 + (lo + hi) / 2, 12) - 1) * 10000) / 100 : 0;
        const max = Math.max(suma, 1);
        o('b').innerHTML = ([['Cena za gotówkę', gotowka, 0], ['Suma rat', suma, 2]] as [string, number, number][]).map(([t, v, k]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${k})"></i></span><b>${zl(v)}</b></div>`).join('');
        o('werdykt').textContent = koszt > 0 ? `Rata ${zl(rata)} · koszt kredytu ${zl(koszt)} · RRSO ${pr(rrso)}` : `Rata ${zl(rata)} – kredyt naprawdę darmowy`;
        o('opis').textContent = koszt > 0 ? `Oprocentowanie 0% nie oznacza darmowego kredytu – liczy się RRSO, które obejmuje prowizję, ubezpieczenie i utracony rabat. Skoro kredyt kosztuje, działa ustawa o kredycie konsumenckim: masz 14 dni na odstąpienie i możesz spłacić go wcześniej z obniżeniem kosztów.` : 'Gdy nie płacisz ani odsetek, ani żadnych opłat, ustawa o kredycie konsumenckim w ogóle nie obowiązuje (art. 4 ust. 1 pkt 1) – nie ma więc 14 dni na odstąpienie od samej umowy kredytu. Pilnuj terminowych spłat: opóźnienie zwykle oznacza odsetki i wpis do BIK.';
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // zwrot i reklamacja prezentu: terminy z ustawy o prawach konsumenta
  'zwrot-prezentu': async () => {
    const { zwrot } = await import('./konsument');
    return (el) => {
      const dzis = new Date().toISOString().slice(0, 10);
      el.innerHTML = `<h3>Do kiedy oddasz albo zareklamujesz prezent?</h3>
        <label>Gdzie kupiony<select data-i="k"><option value="internet">w internecie</option><option value="stacjonarny">w sklepie stacjonarnym</option></select></label>
        <label>Dzień odbioru paczki albo zakupu w sklepie<input type="date" value="${dzis}" data-i="d"></label>
        <label>Co to za rzecz<select data-i="t"><option value="zwykly">zwykły towar (ubrania, sprzęt, książki…)</option><option value="zamowienie">robiony na zamówienie, z grawerem lub personalizacją</option><option value="higiena">kosmetyk lub bielizna w zapieczętowanym opakowaniu – otwarte</option><option value="zywnosc">żywność, kwiaty</option><option value="cyfrowe">gra, film, program – otwarta płyta albo pobrany kod</option></select></label>
        <label>Sklep daje dłuższy termin zwrotu (dni) <output data-o="r"></output><input type="range" min="0" max="100" step="1" value="0" data-i="r"></label>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const q = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const data = (iso: string) => new Date(iso + 'T12:00:00Z').toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
      const licz = () => {
        const kanal = q('k').value as 'internet' | 'stacjonarny', r = +q('r').value;
        o('r').textContent = r ? `${r} dni` : 'nie';
        const x = zwrot({ kanal, data: q('d').value || dzis, towar: q('t').value as 'zwykly', regulamin: r });
        const zw: string[] = [];
        if (x.ustawowy) zw.push(`Bez podania przyczyny: oświadczenie wyślij do ${data(x.ustawowy)}, a towar odeślij w 14 dni od jego wysłania. Pieniądze sklep zwraca w 14 dni.`);
        else if (kanal === 'stacjonarny') zw.push('W sklepie stacjonarnym prawo nie daje zwrotu bez przyczyny – decyduje regulamin sklepu.');
        else zw.push('Tego rodzaju rzeczy z internetu nie oddasz bez przyczyny (art. 38 ustawy o prawach konsumenta).');
        if (x.sklepowy) zw.push(`Według regulaminu sklepu – do ${data(x.sklepowy)}.`);
        o('werdykt').textContent = x.ustawowy ? `Zwrot do ${data(x.ustawowy)}` : x.sklepowy ? `Zwrot według regulaminu do ${data(x.sklepowy)}` : 'Zwrotu bez przyczyny nie ma';
        o('opis').textContent = `${zw.join(' ')} Jeśli rzecz jest wadliwa, reklamujesz ją niezależnie od tego – sprzedawca odpowiada za wady ujawnione do ${data(x.reklamacjaDo)}, a na reklamację musi odpowiedzieć w 14 dni.`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // odrzucenie spadku: ostatni dzień terminu (art. 1015, 112, 115 KC) i koszt oświadczeń
  'odrzucenie-spadku': async () => {
    const { terminSpadku, kosztOdrzucenia } = await import('./spadek');
    return (el) => {
      const dzis = new Date().toISOString().slice(0, 10);
      el.innerHTML = `<h3>Do kiedy odrzucić spadek i ile to kosztuje?</h3>
        <label>Od kiedy wiesz, że dziedziczysz (zwykle dzień śmierci)<input type="date" value="${dzis}" data-i="d"></label>
        <label>Ile osób odrzuca (ty, małżonek, dzieci…) <output data-o="n"></output><input type="range" min="1" max="10" step="1" value="1" data-i="n"></label>
        <label>Gdzie<select data-i="g"><option value="notariusz">u notariusza</option><option value="sad">w sądzie</option></select></label>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const q = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const data = (iso: string) => new Date(iso + 'T12:00:00Z').toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
      const licz = () => {
        const d = q('d').value || dzis, n = +q('n').value, g = q('g').value as 'notariusz' | 'sad';
        o('n').textContent = String(n);
        const t = terminSpadku(d), k = kosztOdrzucenia(n, g);
        const zostalo = Math.round((Date.parse(t.koniec) - Date.parse(dzis)) / 864e5);
        o('werdykt').textContent = zostalo < 0 ? `Termin minął ${data(t.koniec)}` : `Ostatni dzień: ${data(t.koniec)}${zostalo <= 30 ? ` – zostało ${zostalo} dni` : ''}`;
        o('opis').textContent = `${t.przesuniety ? 'Termin przypadał na dzień wolny, więc przesuwa się na najbliższy dzień roboczy. ' : ''}${zostalo < 0 ? 'Po terminie spadek uważa się za przyjęty z dobrodziejstwem inwentarza – długi spłacasz tylko do wartości spadku. Odrzucić można jeszcze tylko przez sąd, gdy termin minął przez błąd lub groźbę. ' : 'Wystarczy, że przed terminem złożysz wniosek w sądzie. '}Koszt: ${g === 'sad' ? `${zl(k.naOsobe)} opłaty sądowej od wniosku, razem ok. ${zl(k.razem)}` : `ok. ${zl(k.naOsobe)} na osobę z VAT i wypisem, razem ok. ${zl(k.razem)}`}. Każda osoba ma własny termin, liczony od dnia, w którym dowiedziała się, że dziedziczy.`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // stwierdzenie nabycia spadku: notariusz czy sąd – koszt (taksa § 10a, UKSC art. 49)
  'stwierdzenie-nabycia': async () => {
    const { kosztStwierdzenia } = await import('./spadek');
    return (el) => {
      el.innerHTML = `<h3>Ile kosztuje poświadczenie dziedziczenia u notariusza, a ile sąd?</h3>
        <label>Liczba spadkobierców <output data-o="n"></output><input type="range" min="1" max="8" step="1" value="2" data-i="n"></label>
        <label>Testament<select data-i="t"><option value="brak">brak – dziedziczenie z ustawy</option><option value="zwykly">jest testament</option><option value="windykacyjny">testament z zapisem windykacyjnym</option></select></label>
        <label class="przelacznik"><input type="checkbox" data-i="r" checked> wszyscy spadkobiercy przyjdą razem</label>
        <div class="wz-slupki" data-o="b"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const q = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const n = +q('n').value;
        o('n').textContent = String(n);
        const x = kosztStwierdzenia({ spadkobiercy: n, testament: q('t').value as 'brak' | 'zwykly' | 'windykacyjny', razem: q('r').checked });
        const max = Math.max(...x.pozycje.map((p) => p.kwota), 1);
        o('b').innerHTML = x.pozycje.map((p, i) => `<div class="ws-wiersz"><span class="ws-et">${p.nazwa}</span><span class="ws-pasek"><i style="--w:${((p.kwota / max) * 100).toFixed(1)}%;--k:var(--w${i % 6})"></i></span><b>${zl(p.kwota)}</b></div>`).join('');
        o('werdykt').textContent = `Notariusz: do ${zl(x.notariusz)} z VAT · sąd: ${zl(x.sad)}`;
        o('opis').textContent = `Kwoty u notariusza to stawki maksymalne (VAT ${zl(x.vat)} wliczony) – kancelaria może wziąć mniej. Notariusz działa w jeden dzień, ale tylko gdy wszyscy spadkobiercy są zgodni i nie ma testamentu szczególnego. Sąd jest tańszy, za to czeka się na rozprawę zwykle kilka miesięcy. Do tego odpisy postanowienia.`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // wydziedziczenie: czy ma szansę się utrzymać (art. 949, 958, 1008–1011 KC)
  'wydziedziczenie': async () => {
    const { testWydziedziczenia } = await import('./spadek');
    return (el) => {
      el.innerHTML = `<h3>Czy wydziedziczenie się utrzyma?</h3>
        <label>Forma testamentu<select data-i="f"><option value="wlasnoreczny">napisany w całości ręcznie i podpisany</option><option value="notarialny">u notariusza</option><option value="komputer">wydrukowany i podpisany</option><option value="brak">bez testamentu (tylko „nie chcę, żeby dziedziczył”)</option></select></label>
        <label>Powód<select data-i="p"><option value="obowiazki">uporczywie nie dopełnia obowiązków rodzinnych</option><option value="przestepstwo">przestępstwo wobec mnie lub bliskich, rażąca obraza</option><option value="zasady">uporczywie postępuje sprzecznie z zasadami współżycia</option><option value="inna">inny (np. brak kontaktu, kłótnia)</option></select></label>
        <label class="przelacznik"><input type="checkbox" data-i="w" checked> powód opisany w testamencie</label>
        <label class="przelacznik"><input type="checkbox" data-i="b"> pogodziliśmy się po napisaniu testamentu</label>
        <label class="przelacznik"><input type="checkbox" data-i="d"> wydziedziczany ma dzieci</label>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const q = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const x = testWydziedziczenia({ forma: q('f').value as 'wlasnoreczny' | 'notarialny' | 'komputer' | 'brak', przyczyna: q('p').value as 'zasady' | 'przestepstwo' | 'obowiazki' | 'inna', przyczynaWpisana: q('w').checked, przebaczenie: q('b').checked, maDzieci: q('d').checked });
        o('werdykt').textContent = x.skuteczne ? 'Wydziedziczenie ma szansę się utrzymać' : 'Wydziedziczenie nie zadziała – należy się zachowek';
        o('opis').textContent = [...x.bledy, ...x.uwagi].join(' ');
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // kiedy przejść na emeryturę: ile daje każdy dodatkowy miesiąc pracy (art. 25–26 ustawy o emeryturach z FUS)
  'kiedy-emerytura': async () => {
    const { kiedyEmerytura } = await import('./kiedy-emerytura');
    const { MINIMALNA } = await import('./emerytura');
    return (el) => {
      el.innerHTML = `<h3>Ile zyskasz, przechodząc na emeryturę później?</h3>
        <label>Kapitał w ZUS (konto + subkonto + kapitał początkowy) <output data-o="k"></output><input type="range" min="100000" max="1500000" step="10000" value="500000" data-i="k"></label>
        <label>Wiek, w którym możesz przejść na emeryturę<select data-i="w"><option value="60">60 lat (kobieta)</option><option value="65" selected>65 lat (mężczyzna)</option></select></label>
        <label>Pensja brutto, jeśli pracujesz dalej <output data-o="p"></output><input type="range" min="0" max="20000" step="250" value="7000" data-i="p"></label>
        <div class="wz-slupki" data-o="b"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const q = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const et = (m: number) => (m === 0 ? 'Od razu' : m < 12 ? `+${m} mies.` : m === 12 ? '+1 rok' : `+${m / 12} lata`);
      const licz = () => {
        const kapital = +q('k').value, wiek = +q('w').value, pensja = +q('p').value;
        o('k').textContent = zl(kapital); o('p').textContent = pensja ? zl(pensja) : 'bez dalszej pracy';
        const x = kiedyEmerytura({ kapital, wiek, pensja });
        const max = Math.max(...x.map((v) => v.brutto), 1);
        o('b').innerHTML = x.map((v, i) => `<div class="ws-wiersz"><span class="ws-et">${et(v.miesiace)}</span><span class="ws-pasek"><i style="--w:${((v.brutto / max) * 100).toFixed(1)}%;--k:var(--w${i})"></i></span><b>${zl(v.brutto)}</b></div>`).join('');
        const rok = x.find((v) => v.miesiace === 12)!;
        o('werdykt').textContent = `Rok dłużej: +${zl(rok.brutto - x[0].brutto)} brutto miesięcznie (+${rok.wzrost.toLocaleString('pl-PL')}%)`;
        o('opis').textContent = `Od razu ${zl(x[0].brutto)} brutto, czyli ok. ${zl(x[0].netto)} na rękę. Dzielnik z tablicy GUS: ${x[0].dzielnik.toLocaleString('pl-PL')} mies. w wieku ${wiek} lat, ${rok.dzielnik.toLocaleString('pl-PL')} mies. rok później. Kwoty w dzisiejszych złotych, bez waloryzacji – w praktyce waloryzacja składek dokłada jeszcze więcej.${x[0].brutto < MINIMALNA ? ` Wyliczona kwota jest niższa niż najniższa emerytura (${zl(MINIMALNA)}) – przy stażu 20 lat (kobiety) lub 25 lat (mężczyźni) ZUS dopłaci do minimum.` : ''}`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // zakup mieszkania: ile własnej gotówki i na którym etapie (gotowka-zakup.ts)
  'gotowka-zakup': async () => {
    const { gotowkaNaZakup } = await import('./gotowka-zakup');
    return (el) => {
      el.innerHTML = `<h3>Ile gotówki potrzebujesz i kiedy?</h3>
        <label>Cena mieszkania <output data-o="c"></output><input type="range" min="200000" max="1500000" step="10000" value="600000" data-i="c"></label>
        <label>Rynek<select data-i="r"><option value="wtorny">wtórny (od osoby prywatnej)</option><option value="pierwotny">pierwotny (od dewelopera)</option></select></label>
        <label>Finansowanie<select data-i="k"><option value="80">kredyt 80% ceny</option><option value="90">kredyt 90% ceny</option><option value="0">gotówka</option></select></label>
        <label data-w>Zadatek przy umowie przedwstępnej <output data-o="z"></output><input type="range" min="0" max="20" step="1" value="10" data-i="z"></label>
        <label class="przelacznik" data-w><input type="checkbox" data-i="p"> pierwsze mieszkanie (bez PCC)</label>
        <label>Prowizja pośrednika <output data-o="pp"></output><input type="range" min="0" max="4" step="0.5" value="0" data-i="pp"></label>
        <div class="wz-slupki" data-o="b"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const q = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const pr = (n: number) => `${n.toLocaleString('pl-PL', { maximumFractionDigits: 1 })}%`;
      const licz = () => {
        const rynek = q('r').value as 'wtorny' | 'pierwotny', wt = rynek === 'wtorny';
        el.querySelectorAll<HTMLElement>('[data-w]').forEach((e) => { e.style.display = wt ? '' : 'none'; });
        const cena = +q('c').value, kp = +q('k').value;
        const x = gotowkaNaZakup({ cena, rynek, pierwsze: wt && q('p').checked, kredytProc: kp, zadatekProc: +q('z').value, posrednik: +q('pp').value });
        o('c').textContent = zl(cena); o('z').textContent = pr(+q('z').value); o('pp').textContent = +q('pp').value ? `${pr(+q('pp').value)} + VAT` : 'bez pośrednika';
        const max = Math.max(...x.etapy.map((e) => e.kwota), 1);
        o('b').innerHTML = x.etapy.map((e, i) => `<div class="ws-wiersz"><span class="ws-et">${e.nazwa}</span><span class="ws-pasek"><i style="--w:${((e.kwota / max) * 100).toFixed(1)}%;--k:var(--w${i})"></i></span><b>${zl(e.kwota)}</b></div>`).join('');
        o('werdykt').textContent = `Własne pieniądze: ${zl(x.razem)}`;
        o('opis').textContent = `${kp ? `Kredyt ${zl(x.kredyt)}, wkład własny ${zl(x.wlasne)}. ` : ''}Koszty transakcji ${zl(x.koszty)} (${pr((x.koszty / cena) * 100)} ceny)${wt && !q('p').checked ? ', z czego największy jest PCC 2%' : ''}.${wt ? ' Zadatek przepada, jeśli wycofasz się z zakupu bez winy sprzedającego.' : ' Koszty notarialne umowy deweloperskiej dzielisz z deweloperem po połowie – nie są tu wliczone.'}`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // zlecenie: ile na rękę przy danej liczbie godzin i stawce (art. 8a ustawy o minimalnym wynagrodzeniu)
  'zlecenie-godziny': async () => {
    const { obliczZlecenie, stawkaGodzinowaMin } = await import('./zlecenie');
    return (el) => {
      const rok = +(el.dataset.rok ?? 2027), min = stawkaGodzinowaMin(rok);
      el.innerHTML = `<h3>Ile dostaniesz na rękę ze zlecenia w ${rok} roku?</h3>
        <label>Godziny w miesiącu <output data-o="g"></output><input type="range" min="10" max="220" step="5" value="160" data-i="g"></label>
        <label>Stawka brutto za godzinę <output data-o="s"></output><input type="range" min="${min}" max="80" step="0.1" value="${min}" data-i="s"></label>
        <label>Twoja sytuacja<select data-i="t"><option value="brak">zlecenie to jedyna praca</option><option value="etat">mam etat u innej firmy (min. płaca minimalna)</option><option value="student">uczeń lub student do 26 lat</option></select></label>
        <label class="przelacznik"><input type="checkbox" data-i="c"> dobrowolne chorobowe (płatne L4)</label>
        <div class="wz-slupki" data-o="w"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const q = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const f = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      const licz = () => {
        const g = +q('g').value, s = +q('s').value, t = q('t').value as 'brak' | 'etat' | 'student';
        const c = q('c'); c.disabled = t !== 'brak'; if (c.disabled) c.checked = false;
        const x = obliczZlecenie({ rok, brutto: Math.round(g * s * 100) / 100, sytuacja: t, chorobowe: c.checked, godziny: g });
        o('g').textContent = `${g} h`; o('s').textContent = `${f(s)} zł`;
        const max = Math.max(x.kosztZleceniodawcy, 1);
        o('w').innerHTML = ([['Koszt firmy', x.kosztZleceniodawcy, 3], ['Brutto', x.brutto, 0], ['Na rękę', x.netto, 2]] as [string, number, number][])
          .map(([n, v, k]) => `<div class="ws-wiersz"><span class="ws-et">${n}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${k})"></i></span><b>${zl(v)}</b></div>`).join('');
        o('werdykt').textContent = `Na rękę ${zl(x.netto)} – ${f(x.netto / g)} zł za godzinę`;
        o('opis').textContent = `Składki ZUS ${zl(x.spoleczne)}, zdrowotna ${zl(x.zdrowotna)}, zaliczka na PIT ${zl(x.podatek)} (bez PIT-2). Stawka nie może być niższa niż ${f(min)} zł brutto za godzinę – niższa w umowie nie wiąże, a różnicę można odzyskać.`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // dzieło czy zlecenie: test cech dzieła (kryteria z orzecznictwa SN zebrane przez ZUS) + ile kosztuje przekwalifikowanie
  'dzielo-czy-zlecenie': async () => {
    const { obliczZlecenie } = await import('./zlecenie');
    const { obliczDzielo } = await import('./dzielo');
    return (el) => {
      const P = [
        'Umowa opisuje konkretny rezultat, który można odebrać (projekt, tekst, mebel, naprawione urządzenie)',
        'Da się sprawdzić, czy rezultat ma wady, i go reklamować',
        'Rezultat jest indywidualny – nie taki sam jak dziesiątki innych',
        'Płacą za rezultat, a nie za godziny ani stałą kwotę co miesiąc',
        'To praca jednorazowa, a nie te same czynności co tydzień',
      ];
      el.innerHTML = `<h3>Dzieło czy zlecenie – co wyjdzie przy kontroli ZUS?</h3>
        ${P.map((p, i) => `<label class="przelacznik"><input type="checkbox" data-p="${i}" checked> ${p}</label>`).join('')}
        <label>Wynagrodzenie brutto z umowy <output data-o="k"></output><input type="range" min="500" max="20000" step="100" value="3000" data-i="k"></label>
        <div class="wz-slupki" data-o="w"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const nie = [...el.querySelectorAll<HTMLInputElement>('[data-p]')].filter((c) => !c.checked).length;
        const k = +el.querySelector<HTMLInputElement>('[data-i="k"]')!.value;
        const d = obliczDzielo({ brutto: k }), z = obliczZlecenie({ rok: 2027, brutto: k, sytuacja: 'brak' });
        const skladki = Math.round((z.spoleczne + z.zdrowotna + z.skladkiZleceniodawcy) * 100) / 100;
        o('k').textContent = zl(k);
        const max = Math.max(d.netto, 1);
        o('w').innerHTML = ([['Na rękę z dzieła', d.netto, 2], ['Na rękę ze zlecenia', z.netto, 0], ['Składki do dopłaty', skladki, 3]] as [string, number, number][])
          .map(([n, v, c]) => `<div class="ws-wiersz"><span class="ws-et">${n}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${c})"></i></span><b>${zl(v)}</b></div>`).join('');
        o('werdykt').textContent = nie === 0 ? 'Wygląda na dzieło' : nie === 1 ? 'Ryzyko – jedna cecha nie pasuje do dzieła' : 'To raczej zlecenie, nie dzieło';
        o('opis').textContent = `Jeśli ZUS uzna tę umowę za zlecenie, zamawiający dopłaci ok. ${zl(skladki)} składek (przy zleceniu jako jedynej pracy) plus odsetki, a ZUS może doliczyć opłatę do 100% nieopłaconych składek. Składki przedawniają się po 5 latach.${nie ? ' Brak rezultatu, powtarzalność i stała miesięczna kwota to sygnały, na które ZUS patrzy najpierw.' : ''}`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // leasing czy kredyt na samochód – koszt po VAT i podatku (leasing-czy-kredyt.ts)
  'leasing-czy-kredyt': async () => {
    const { leasingCzyKredyt } = await import('./leasing-czy-kredyt');
    return (el) => {
      el.innerHTML = `<h3>Leasing czy kredyt – co wyjdzie taniej?</h3>
        <label>Kto kupuje<select data-i="kto"><option value="prywatnie">osoba prywatna</option><option value="firma">firma (czynny VAT, auto też prywatnie)</option></select></label>
        <label data-f>Podatek w firmie<select data-i="p"><option value="skala12">skala 12%</option><option value="skala32">skala 32%</option><option value="liniowy" selected>liniowy 19%</option><option value="ryczalt">ryczałt</option></select></label>
        <label>Cena auta brutto <output data-o="c"></output><input type="range" min="40000" max="300000" step="5000" value="150000" data-i="c"></label>
        <label>Wpłata własna <output data-o="w"></output><input type="range" min="0" max="40" step="5" value="10" data-i="w"></label>
        <label>Okres<select data-i="n"><option value="24">24 mies.</option><option value="36">36 mies.</option><option value="48" selected>48 mies.</option><option value="60">60 mies.</option></select></label>
        <label>Oprocentowanie leasingu <output data-o="sl"></output><input type="range" min="3" max="15" step="0.1" value="6.9" data-i="sl"></label>
        <label>Oprocentowanie kredytu <output data-o="sk"></output><input type="range" min="3" max="15" step="0.1" value="8.5" data-i="sk"></label>
        <div class="wz-slupki" data-o="b"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const q = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const pr = (n: number) => `${n.toLocaleString('pl-PL', { maximumFractionDigits: 1 })}%`;
      const licz = () => {
        const kto = q('kto').value as 'prywatnie' | 'firma', firma = kto === 'firma';
        el.querySelector<HTMLElement>('[data-f]')!.style.display = firma ? '' : 'none';
        const x = leasingCzyKredyt({ kto, cenaBrutto: +q('c').value, wplata: +q('w').value, okres: +q('n').value, wykup: 1, stopaLeasing: +q('sl').value, stopaKredyt: +q('sk').value, podatek: q('p').value as 'liniowy', vatowiec: true });
        o('c').textContent = zl(+q('c').value); o('w').textContent = `${q('w').value}%`; o('sl').textContent = pr(+q('sl').value); o('sk').textContent = pr(+q('sk').value);
        const max = Math.max(x.leasing.wydatek, x.kredyt.wydatek, 1);
        const wiersz = (n: string, v: number, k: number) => `<div class="ws-wiersz"><span class="ws-et">${n}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${k})"></i></span><b>${zl(v)}</b></div>`;
        o('b').innerHTML = firma
          ? wiersz('Leasing – wpłaty', x.leasing.wydatek, 0) + wiersz('Leasing po VAT i PIT', x.leasing.koszt, 2) + wiersz('Kredyt – wpłaty', x.kredyt.wydatek, 1) + wiersz('Kredyt po VAT i PIT', x.kredyt.koszt, 3)
          : wiersz('Leasing konsumencki', x.leasing.wydatek, 0) + wiersz('Kredyt', x.kredyt.wydatek, 1);
        const r = Math.abs(x.roznica);
        o('werdykt').textContent = x.tanszy === 'remis' ? 'Wychodzi tyle samo' : `Taniej wychodzi ${x.tanszy} – o ${zl(r)}`;
        o('opis').textContent = firma
          ? `Rata leasingu ${zl(x.leasing.rata)} brutto, kredytu ${zl(x.kredyt.rata)}. W czasie spłaty leasing obniży podatek o ${zl(x.leasing.tarczaWOkresie)}, a kredyt o ${zl(x.kredyt.tarczaWOkresie)} – resztę kosztów kredytu rozliczysz w amortyzacji do 5 lat. Wykup 1%, auto spalinowe, limit 100 000 zł.`
          : `Rata leasingu ${zl(x.leasing.rata)} (wykup 1% na końcu), kredytu ${zl(x.kredyt.rata)}. Osoba prywatna nie odlicza VAT ani kosztów, więc decyduje tylko oprocentowanie i opłaty – porównaj RRSO i sumę wszystkich wpłat z oferty.`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // wymiar czasu pracy w okresie rozliczeniowym (art. 130 KP)
  'czas-pracy': async () => {
    const { wymiarOkresu } = await import('./czas-pracy');
    return (el) => {
      const rok = +(el.dataset.rok ?? 2027);
      const MS = ['styczeń', 'luty', 'marzec', 'kwiecień', 'maj', 'czerwiec', 'lipiec', 'sierpień', 'wrzesień', 'październik', 'listopad', 'grudzień'];
      el.innerHTML = `<h3>Ile godzin masz do przepracowania w ${rok} roku?</h3>
        <label>Okres rozliczeniowy<select data-i="n"><option value="1">1 miesiąc</option><option value="2">2 miesiące</option><option value="3">3 miesiące</option><option value="4">4 miesiące</option><option value="12">12 miesięcy</option></select></label>
        <label>Od miesiąca<select data-i="m">${MS.map((m, k) => `<option value="${k + 1}">${m}</option>`).join('')}</select></label>
        <label>Etat<select data-i="e"><option value="1">pełny</option><option value="0.875">7/8</option><option value="0.75">3/4</option><option value="0.5">1/2</option><option value="0.25">1/4</option></select></label>
        <label>Dni urlopu lub L4 w tym okresie <output data-o="u"></output><input type="range" min="0" max="40" step="1" value="0" data-i="u"></label>
        <div class="wz-slupki" data-o="w"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const v = (k: string) => +el.querySelector<HTMLInputElement | HTMLSelectElement>(`[data-i="${k}"]`)!.value;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const f = (n: number) => n.toLocaleString('pl-PL', { maximumFractionDigits: 2 });
      const licz = () => {
        const n = v('n'), x = wymiarOkresu(rok, v('m'), n, v('e'), v('u'));
        o('u').textContent = `${v('u')} dni`;
        const max = Math.max(...x.miesiace.map((m) => m.godzinyEtat), 1);
        o('w').innerHTML = x.miesiace.map((m) => `<div class="ws-wiersz"><span class="ws-et">${m.nazwa}${m.rok !== rok ? ` ${m.rok}` : ''}</span><span class="ws-pasek"><i style="--w:${((m.godzinyEtat / max) * 100).toFixed(1)}%;--k:var(--w${m.godziny < 160 ? 1 : 0})"></i></span><b>${f(m.godzinyEtat)} h</b></div>`).join('');
        o('werdykt').textContent = `Wymiar: ${f(x.godziny)} h${x.nieobecnosc ? `, do przepracowania ${f(x.doPracy)} h` : ''}`;
        o('opis').textContent = `${f(x.godziny / 8)} dni po 8 h pełnego etatu w okresie ${n === 1 ? 'miesięcznym' : `${n}-miesięcznym`}.${x.nieobecnosc ? ` Urlop lub L4 obniża wymiar o ${f(x.nieobecnosc)} h (art. 130 § 3 KP).` : ''} Razem z nadgodzinami pełny etat może pracować w tym okresie najwyżej ok. ${f(Math.floor(x.limit48))} h (przeciętnie 48 h tygodniowo).`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // ile dni urlopu na żądanie zostało i ile godzin zabiorą z puli (art. 167², 154² KP)
  'urlop-na-zadanie': async () => {
    const { urlopNaZadanie } = await import('./urlop-na-zadanie');
    return (el) => {
      el.innerHTML = `<h3>Ile urlopu na żądanie ci zostało?</h3>
        <label>Urlop w roku<select data-i="b"><option value="20">20 dni (staż poniżej 10 lat)</option><option value="26">26 dni (staż od 10 lat)</option></select></label>
        <label>Etat<select data-i="e"><option value="1">pełny</option><option value="0.75">3/4</option><option value="0.5">1/2</option><option value="0.25">1/4</option></select></label>
        <label>Długość twojej zmiany <output data-o="z"></output><input type="range" min="2" max="12" step="1" value="8" data-i="z"></label>
        <label>Wykorzystane dni urlopu w tym roku <output data-o="w"></output><input type="range" min="0" max="26" step="1" value="0" data-i="w"></label>
        <label>W tym dni na żądanie <output data-o="u"></output><input type="range" min="0" max="4" step="1" value="0" data-i="u"></label>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const v = (k: string) => +el.querySelector<HTMLInputElement | HTMLSelectElement>(`[data-i="${k}"]`)!.value;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const d = (n: number) => `${n} ${n === 1 ? 'dzień' : 'dni'}`;
      const licz = () => {
        const u = Math.min(v('u'), v('w')), x = urlopNaZadanie({ baza: v('b'), etat: v('e'), zmiana: v('z'), wykorzystane: v('w'), uz: u });
        o('z').textContent = `${v('z')} h`; o('w').textContent = d(v('w')); o('u').textContent = d(u);
        o('werdykt').textContent = x.uzZostalo ? `Zostało ${d(x.uzZostalo)} na żądanie` : 'Nie masz już urlopu na żądanie w tym roku';
        o('opis').textContent = `Pula urlopu: ${x.pulaDni} dni, czyli ${x.pulaGodz} h. Zostało ${x.zostaloGodz} h.${x.uzZostalo ? ` Każdy dzień na żądanie zabierze ${v('z')} h – łącznie ${x.godzinUz} h, tyle co ${x.dniKodeksowe.toLocaleString('pl-PL')} dnia po 8 h.` : ''}${x.ogranicza === 'pula' ? ' Ogranicza cię pula urlopu, a nie limit 4 dni.' : ''}`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // odzyskanie długu: odsetki, opłata sądowa, przedawnienie, komornik
  'odzyskaj-dlug': async () => {
    const { kosztyDlugu } = await import('./odzyskanie-dlugu');
    return (el) => {
      const dzis = new Date().toISOString().slice(0, 10);
      el.innerHTML = `<h3>Ile możesz odzyskać i ile to kosztuje?</h3>
        <label>Kwota długu <output data-o="k"></output><input type="range" min="500" max="100000" step="500" value="5000" data-i="k"></label>
        <label>Od terminu zwrotu minęło <output data-o="m"></output><input type="range" min="0" max="84" step="1" value="12" data-i="m"></label>
        <label>Kto pożyczył<select data-i="r"><option value="ogolne">osoba prywatna (6 lat)</option><option value="firma">firma, np. faktura (3 lata)</option></select></label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const v = (k: string) => el.querySelector<HTMLInputElement | HTMLSelectElement>(`[data-i="${k}"]`)!.value;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const M = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
      const dt = (s: string) => `${+s.slice(8)} ${M[+s.slice(5, 7) - 1]} ${s.slice(0, 4)}`;
      const licz = () => {
        const k = +v('k'), m = +v('m'), d = new Date(`${dzis}T12:00:00Z`);
        d.setUTCMonth(d.getUTCMonth() - m);
        const x = kosztyDlugu({ kwota: k, wymagalnosc: d.toISOString().slice(0, 10), dzis, rodzaj: v('r') as 'ogolne' | 'firma' });
        o('k').textContent = zl(k); o('m').textContent = m === 0 ? 'termin dziś' : `${m} mies.`;
        const w: [string, number, number][] = [['Dług', k, 0], ['Odsetki ustawowe do dziś', x.odsetki, 2], ['Opłata w e-sądzie (1/4)', x.epu, 1], ['Opłata od zwykłego pozwu', x.pozew, 1]];
        const max = Math.max(...w.map((r) => r[1]), 1);
        o('s').innerHTML = w.map(([t, val, c]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((val / max) * 100).toFixed(1)}%;--k:var(--w${c})"></i></span><b>${zl(val)}</b></div>`).join('');
        o('werdykt').textContent = x.przedawnione ? `Dług prawdopodobnie się przedawnił (${dt(x.przedawnienie!)})` : `Możesz żądać ${zl(x.razem)} – masz czas do ${dt(x.przedawnienie!)}`;
        o('opis').textContent = `Opłatę sądową odzyskasz od dłużnika, jeśli wygrasz. Komornik pobierze od dłużnika ${zl(x.komornik)} (10%, min. 200 zł przy zajęciu pensji lub konta), a 3% (${zl(x.komornikMiesiac)}), jeśli dłużnik zapłaci w miesiąc. Przedawnienie przerywa m.in. pozew i uznanie długu.${m > 36 ? ' Dług starszy niż 3 lata nie przejdzie przez e-sąd – zostaje zwykły pozew.' : ''}`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // nadpłata: krótszy okres czy niższa rata
  'okres-czy-rata': async () => {
    const { obliczNadplate, opisMiesiecy } = await import('./nadplata');
    return (el) => {
      el.innerHTML = `<h3>Krótszy okres czy niższa rata?</h3>
        <label>Zostało do spłaty <output data-o="s"></output><input type="range" min="10000" max="1000000" step="10000" value="400000" data-i="s"></label>
        <label>Zostało lat <output data-o="n"></output><input type="range" min="1" max="35" step="1" value="25" data-i="n"></label>
        <label>Oprocentowanie <output data-o="p"></output><input type="range" min="1" max="15" step="0.1" value="6" data-i="p"></label>
        <label>Jednorazowa nadpłata <output data-o="k"></output><input type="range" min="1000" max="300000" step="1000" value="50000" data-i="k"></label>
        <div class="wz-slupki" data-o="w"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => +el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const k = Math.min(i('k'), i('s') - 1);
        o('s').textContent = zl(i('s')); o('n').textContent = String(i('n')); o('p').textContent = `${i('p').toLocaleString('pl-PL')}%`; o('k').textContent = zl(k);
        const x = obliczNadplate({ saldo: i('s'), stopa: i('p'), rat: i('n') * 12, jednorazowa: k }), [a, b] = x.warianty, max = Math.max(a.oszczednosc, b.oszczednosc, 1);
        o('w').innerHTML = ([['Oszczędność: krótszy okres', a.oszczednosc, 2], ['Oszczędność: niższa rata', b.oszczednosc, 0]] as [string, number, number][]).map(([t, v, c]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((Math.max(0, v) / max) * 100).toFixed(1)}%;--k:var(--w${c})"></i></span><b>${zl(v)}</b></div>`).join('');
        o('werdykt').textContent = `Krótszy okres daje ${zl(Math.max(0, a.oszczednosc - b.oszczednosc))} więcej`;
        o('opis').textContent = `Wariant 1: koniec wcześniej o ${opisMiesiecy(x.baza.rat - a.rat)}, rata ${zl(a.rataPo)} bez zmian. Wariant 2: rata spada o ${zl(x.baza.rataPocz - b.rataPo)} do ${zl(b.rataPo)}. Jeśli tę różnicę co miesiąc nadpłacasz, efekt jest taki jak w wariancie 1.`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // zawieszenie rat: koszt i nowa rata
  'wakacje-kredytowe': async () => {
    const { odrocz } = await import('./odroczenie');
    return (el) => {
      el.innerHTML = `<h3>Ile kosztuje przerwa w spłacie?</h3>
        <label>Zostało do spłaty <output data-o="s"></output><input type="range" min="5000" max="1000000" step="5000" value="400000" data-i="s"></label>
        <label>Zostało lat <output data-o="n"></output><input type="range" min="1" max="35" step="1" value="25" data-i="n"></label>
        <label>Oprocentowanie <output data-o="p"></output><input type="range" min="1" max="15" step="0.1" value="6" data-i="p"></label>
        <label>Przerwa (miesiące) <output data-o="m"></output><input type="range" min="1" max="12" step="1" value="3" data-i="m"></label>
        <label>Co zawieszasz<select data-i="c"><option value="cala">całą ratę (odsetki dopisane do długu)</option><option value="kapital">tylko kapitał (płacisz odsetki)</option></select></label>
        <label>Po przerwie<select data-i="q"><option value="okres">spłata kończy się później</option><option value="rata">koniec bez zmian, wyższa rata</option></select></label>
        <div class="wz-slupki" data-o="w"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const g = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const mies = +g('n') * 12, m = Math.min(+g('m'), mies - 1);
        o('s').textContent = zl(+g('s')); o('n').textContent = g('n'); o('p').textContent = `${(+g('p')).toLocaleString('pl-PL')}%`; o('m').textContent = String(m);
        const x = odrocz({ saldo: +g('s'), stopa: +g('p'), miesiace: mies, przerwa: m, co: g('c') as 'cala' | 'kapital', potem: g('q') as 'okres' | 'rata' }), max = Math.max(x.rata, x.rataPo);
        o('w').innerHTML = ([['Rata dziś', x.rata, 1], ['W czasie przerwy', x.wTrakcie, 2], ['Rata po przerwie', x.rataPo, 0]] as [string, number, number][]).map(([t, v, c]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${c})"></i></span><b>${zl(v)}</b></div>`).join('');
        o('werdykt').textContent = `Dopłacisz ${zl(x.koszt)} do końca kredytu`;
        o('opis').textContent = `W czasie przerwy w kieszeni zostaje ${zl(x.ulga)}. Odsetki niezapłacone w przerwie doliczamy do długu co miesiąc, stopa bez zmian, raty równe. Bank może liczyć inaczej.`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // Fundusz Wsparcia Kredytobiorców
  'fwk': async () => {
    const { fwk } = await import('./fwk');
    return (el) => {
      el.innerHTML = `<h3>Czy możesz dostać pomoc z Funduszu?</h3>
        <label>Dochód netto gospodarstwa <output data-o="d"></output><input type="range" min="0" max="20000" step="100" value="7000" data-i="d"></label>
        <label>Osoby w gospodarstwie <output data-o="n"></output><input type="range" min="1" max="8" step="1" value="3" data-i="n"></label>
        <label>Rata kredytu mieszkaniowego <output data-o="r"></output><input type="range" min="500" max="8000" step="50" value="2800" data-i="r"></label>
        <label>Kredytobiorca zarejestrowany jako bezrobotny<select data-i="b"><option value="">nie</option><option value="1">tak</option></select></label>
        <div class="wz-slupki" data-o="w"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const g = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const NAZWY: Record<string, string> = { bezrobocie: 'status bezrobotnego', rata: 'rata powyżej 40% dochodu', dochod: 'dochód po racie w limicie' };
      const licz = () => {
        o('d').textContent = zl(+g('d')); o('n').textContent = g('n'); o('r').textContent = zl(+g('r'));
        const x = fwk({ dochod: +g('d'), osob: +g('n'), rata: +g('r'), bezrobotny: !!g('b') }), max = Math.max(x.zostaje, x.prog, 1);
        o('w').innerHTML = ([['Dochód po zapłaceniu raty', Math.max(0, x.zostaje), 0], ['Limit dla tej liczby osób', x.prog, 2]] as [string, number, number][]).map(([t, v, c]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${c})"></i></span><b>${zl(v)}</b></div>`).join('');
        o('werdykt').textContent = x.ok ? `Spełniasz warunek: ${x.powody.map((p) => NAZWY[p]).join(', ')}` : 'Żaden z trzech warunków nie jest spełniony';
        o('opis').textContent = x.ok ? `Wsparcie do ${zl(x.wsparcieMies)} przez najwyżej 40 miesięcy (${zl(x.razem)}). Zwrot po 2 latach: ${zl(x.rataZwrotu)} miesięcznie. Po 134 ratach w terminie umarza się ${zl(x.umorzenie)}. Sprawdź jeszcze wyłączenia, np. inne mieszkanie.` : `Rata to ${Number.isFinite(x.rdd) ? x.rdd.toLocaleString('pl-PL', { maximumFractionDigits: 1 }) : 'ponad 100'}% dochodu, a próg to ponad 40%.`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // konsolidacja: rata i koszt
  'konsolidacja': async () => {
    const { konsoliduj } = await import('./konsolidacja');
    return (el) => {
      el.innerHTML = `<h3>Czy konsolidacja się opłaci?</h3>
        <label>Suma długów <output data-o="s"></output><input type="range" min="5000" max="250000" step="1000" value="53000" data-i="s"></label>
        <label>Średnie oprocentowanie dziś <output data-o="a"></output><input type="range" min="3" max="15" step="0.25" value="12" data-i="a"></label>
        <label>Średnio zostało miesięcy <output data-o="n"></output><input type="range" min="6" max="96" step="3" value="27" data-i="n"></label>
        <label>Nowe oprocentowanie <output data-o="b"></output><input type="range" min="5" max="15" step="0.25" value="9" data-i="b"></label>
        <label>Nowy okres (miesiące) <output data-o="m"></output><input type="range" min="12" max="120" step="6" value="60" data-i="m"></label>
        <label>Prowizja <output data-o="p"></output><input type="range" min="0" max="12" step="0.5" value="0" data-i="p"></label>
        <div class="wz-slupki" data-o="w"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => +el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const pr = (n: number) => `${n.toLocaleString('pl-PL')}%`;
      const licz = () => {
        o('s').textContent = zl(i('s')); o('a').textContent = pr(i('a')); o('n').textContent = String(i('n')); o('b').textContent = pr(i('b')); o('m').textContent = String(i('m')); o('p').textContent = pr(i('p'));
        const x = konsoliduj([{ saldo: i('s'), stopa: i('a'), miesiace: i('n') }], { stopa: i('b'), miesiace: i('m'), prowizja: i('p') });
        const mr = Math.max(x.rataDzis, x.rataNowa), mk = Math.max(x.kosztDzis, x.kosztNowy);
        o('w').innerHTML = ([['Raty dziś', x.rataDzis, 1, mr], ['Nowa rata', x.rataNowa, 2, mr], ['Koszt bez zmian', x.kosztDzis, 1, mk], ['Koszt po konsolidacji', x.kosztNowy, 0, mk]] as [string, number, number, number][]).map(([t, v, c, m]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((v / m) * 100).toFixed(1)}%;--k:var(--w${c})"></i></span><b>${zl(v)}</b></div>`).join('');
        o('werdykt').textContent = x.roznica >= 0 ? `Taniej o ${zl(x.roznica)}` : `Drożej o ${zl(-x.roznica)}`;
        o('opis').textContent = `Rata ${x.ulga >= 0 ? 'niższa' : 'wyższa'} o ${zl(Math.abs(x.ulga))}. Koszt to odsetki i prowizja do końca spłaty. Uproszczenie: jedna średnia stopa i jeden okres dla obecnych długów.`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // kontrola L4: co zrobić i do kiedy oraz ile pieniędzy zależy od zwolnienia
  'kontrola-l4': async () => {
    const [{ terminKontroli }, { obliczL4 }, { dodajDni }] = await Promise.all([import('./kontrola-l4'), import('./l4'), import('./kalendarz')]);
    type Z = Parameters<typeof terminKontroli>[0];
    return (el) => {
      const dzis = new Date().toLocaleDateString('sv-SE');
      const ZD: Record<Z, [string, string]> = {
        protokol: ['Mam protokół z kontroli', 'Dzień, w którym dostajesz protokół'],
        nieobecnosc: ['Kontrola nie zastała mnie w domu', 'Dzień kontroli'],
        wezwanie: ['Mam wezwanie na badanie w ZUS', 'Termin badania z wezwania'],
        decyzja: ['Mam decyzję ZUS o braku zasiłku', 'Dzień doręczenia decyzji'],
        adres: ['Zmieniam adres pobytu', 'Dzień zmiany adresu'],
        inna: ['Mam orzeczenie w innej sprawie, np. o rentę', 'Dzień doręczenia orzeczenia'],
      };
      el.innerHTML = `<h3>Co zrobić i do kiedy?</h3>
        <label>Co się stało?<select data-i="z">${Object.entries(ZD).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('')}</select></label>
        <label><span data-o="et"></span><input type="date" value="${dzis}" data-i="d"></label>
        <label data-o="pk">Średnia pensja brutto <output data-o="b"></output><input type="range" min="2500" max="20000" step="100" value="6000" data-i="b"></label>
        <label data-o="nk">Długość zwolnienia w dniach <output data-o="n"></output><input type="range" min="1" max="90" step="1" value="14" data-i="n"></label>
        <div class="wz-wynik" aria-live="polite"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const q = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const dt = (s: string) => new Date(`${s}T00:00:00Z`).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
      const licz = () => {
        const z = q('z').value as Z, d = q('d').value;
        o('et').textContent = ZD[z][1];
        o('b').textContent = zl(+q('b').value); o('n').textContent = q('n').value;
        const pieniadze = z !== 'adres' && z !== 'inna';
        o('pk').style.display = o('nk').style.display = pieniadze ? '' : 'none';
        if (!/^20\d\d-\d\d-\d\d$/.test(d)) { o('werdykt').textContent = 'Podaj datę'; o('opis').textContent = ''; return; }
        const t = terminKontroli(z, d);
        const kwota = zl(obliczL4({ forma: 'uop', brutto: +q('b').value, dni: +q('n').value }).razem);
        const [w, s] = ({
          protokol: [`Zastrzeżenia do ${dt(t ?? d)}`, `Złóż je na piśmie i dołącz dowody, np. potwierdzenie wizyty. Rozpatrzy je ZUS. Chodzi o całe zwolnienie, czyli ok. ${kwota} brutto przy stawce 80%.`],
          nieobecnosc: ['Wyjaśnij od razu', `Podaj powód i dowód, np. potwierdzenie wizyty lub paragon z apteki. Sama nieobecność nie odbiera pieniędzy, ale odmowa wyjaśnień już tak: ok. ${kwota} brutto przy stawce 80%.`],
          wezwanie: [`Staw się ${dt(d)}`, `Zabierz dokument tożsamości i posiadaną dokumentację medyczną. Jeśli uniemożliwisz badanie, zwolnienie straci ważność od ${dt(dodajDni(d, 1))}. Całe zwolnienie jest warte ok. ${kwota} brutto przy stawce 80%.`],
          decyzja: [`Odwołanie do ${dt(t ?? d)}`, `Napisz do sądu, ale złóż pismo w ZUS. Jest bezpłatne. Całe zwolnienie jest warte ok. ${kwota} brutto przy stawce 80%.`],
          adres: [`Zgłoś do ${dt(t ?? d)}`, 'Powiadom i pracodawcę, i ZUS: przez eZUS, telefonicznie, mailem lub pocztą.'],
          inna: [`Sprzeciw do ${dt(t ?? d)}`, 'Dotyczy m.in. renty, świadczenia rehabilitacyjnego i uszczerbku na zdrowiu. Od orzeczenia z kontroli L4 sprzeciwu nie ma.'],
        } as Record<Z, [string, string]>)[z];
        o('werdykt').textContent = w; o('opis').textContent = s;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // zwolnienie dyscyplinarne: termin pozwu, miesiąc pracodawcy, odszkodowanie
  'zwolnienie-dyscyplinarne': async () => {
    const [{ dyscyplinarka }, { dodajDni }] = await Promise.all([import('./zwolnienie-dyscyplinarne'), import('./kalendarz')]);
    return (el) => {
      const dzis = new Date().toLocaleDateString('sv-SE');
      el.innerHTML = `<h3>Do kiedy iść do sądu i o ile walczysz?</h3>
        <label>Dzień, w którym dostajesz pismo<input type="date" value="${dzis}" data-i="p"></label>
        <label>Dzień, w którym szef dowiedział się o sprawie<input type="date" value="${dodajDni(dzis, -14)}" data-i="w"></label>
        <label>Umowa<select data-i="u"><option value="n">na czas nieokreślony</option><option value="o">na czas określony</option></select></label>
        <label data-o="kk">Do kiedy miała trwać umowa?<input type="date" value="${dodajDni(dzis, 180)}" data-i="k"></label>
        <label>Staż w tej firmie<select data-i="s"><option value="do6m">krócej niż 6 miesięcy</option><option value="do3l">od 6 miesięcy do 3 lat</option><option value="od3l" selected>co najmniej 3 lata</option></select></label>
        <label>Pensja brutto <output data-o="b"></output><input type="range" min="2500" max="20000" step="100" value="6000" data-i="b"></label>
        <div class="wz-wynik" aria-live="polite"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const q = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const dt = (s: string) => new Date(`${s}T00:00:00Z`).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
      const data = (s: string) => /^20\d\d-\d\d-\d\d$/.test(s);
      const licz = () => {
        const p = q('p').value, w = q('w').value, okr = q('u').value === 'o', k = q('k').value;
        o('b').textContent = zl(+q('b').value); o('kk').style.display = okr ? '' : 'none';
        if (!data(p) || (okr && !data(k))) { o('werdykt').textContent = 'Podaj datę'; o('opis').textContent = ''; return; }
        const r = dyscyplinarka({ pismo: p, wiedza: data(w) ? w : undefined, staz: q('s').value as 'do6m' | 'do3l' | 'od3l', brutto: +q('b').value, koniecUmowy: okr ? k : undefined });
        const termin = !r.granica ? '' : w > p ? ' Data, w której szef się dowiedział, jest późniejsza niż pismo. Sprawdź ją.'
          : r.spoznione ? ` Szef miał czas do ${dt(r.granica)}, więc pismo wygląda na spóźnione. To mocny argument w sądzie.`
          : ` Szef miał czas do ${dt(r.granica)}, więc zmieścił się w miesiącu.`;
        o('werdykt').textContent = `Pozew do ${dt(r.pozewDo)}`;
        o('opis').textContent = (r.odszkodowanie > 0 ? `Odszkodowanie po wygranej: ok. ${zl(r.odszkodowanie)}. Zamiast niego możesz żądać powrotu do pracy.` : 'Koniec umowy wypada przed pismem albo tego samego dnia. Sprawdź datę.') + termin;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // mobbing: czy zachowanie pasuje do definicji, które przepisy działają i ile wynosi minimum
  mobbing: async () => {
    const { ocenMobbing } = await import('./mobbing');
    return (el) => {
      const dzis = new Date().toLocaleDateString('sv-SE');
      el.innerHTML = `<h3>Czy to może być mobbing?</h3>
        <label>Co się dzieje?<select data-i="c"><option value="nekanie">poniżanie, straszenie, izolowanie</option><option value="utrudnianie">utrudnianie pracy, ukrywanie informacji</option><option value="krytyka">rzeczowa krytyka lub rozliczanie z pracy</option></select></label>
        <label>Jak często?<select data-i="f"><option value="stale">regularnie lub stale</option><option value="kilka">zdarzyło się kilka razy</option><option value="raz">zdarzyło się raz</option></select></label>
        <label>Kiedy było ostatnie zdarzenie?<input type="date" value="${dzis}" max="${dzis}" data-i="d"></label>
        <label>Umowa<select data-i="u"><option value="praca">o pracę</option><option value="inna">zlecenie, dzieło, B2B</option></select></label>
        <div class="wz-wynik" aria-live="polite"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const q = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const d = q('d').value;
        if (!/^20\d\d-\d\d-\d\d$/.test(d)) { o('werdykt').textContent = 'Podaj datę'; o('opis').textContent = ''; return; }
        if (d > dzis) { o('werdykt').textContent = 'Ta data jest w przyszłości'; o('opis').textContent = 'Podaj dzień ostatniego zdarzenia.'; return; }
        const r = ocenMobbing({ umowa: q('u').value as 'praca' | 'inna', co: q('c').value as 'nekanie' | 'utrudnianie' | 'krytyka', czesto: q('f').value as 'raz' | 'kilka' | 'stale', ostatnio: d });
        const kwota = r.minimum ? ` Po wygranej należy się zadośćuczynienie: co najmniej ${zl(r.minimum)}.` : ' Tu działają przepisy sprzed 5 listopada 2026 r. Zadośćuczynienie jest możliwe tylko przy rozstroju zdrowia, a odszkodowanie wynosi co najmniej jedną płacę minimalną.';
        const [w, s] = ({
          'poza-kodeksem': ['Kodeks pracy Cię tu nie chroni', 'Przepisy o mobbingu dotyczą umowy o pracę. Możesz żądać ochrony dóbr osobistych albo sprawdzić, czy Twoja umowa nie jest w praktyce etatem.'],
          krytyka: ['To raczej nie mobbing', 'Uzasadniona uwaga w kulturalnej formie jest dozwolona. Co innego, gdy krytyka jest bezpodstawna, poniżająca i wraca.'],
          incydent: ['Jedno zdarzenie to nie mobbing', 'Nadal mogło jednak naruszyć Twoją godność. Zapisz, co się stało, i reaguj, jeśli się powtórzy.'],
          mozliwe: ['To może być mobbing', `Ważne, czy zachowania się powtarzają. Zapisuj daty i świadków.${kwota}`],
          prawdopodobne: ['To wygląda na mobbing', `Regularne nękanie pasuje do definicji, ale ostatecznie ocenia je sąd.${kwota}`],
        } as Record<string, [string, string]>)[r.ocena];
        o('werdykt').textContent = w; o('opis').textContent = s;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // orzeczenie o niepełnosprawności: od kiedy wniosek o kolejne i jak długo działa stare
  'kolejne-orzeczenie': async () => {
    const [{ kolejneOrzeczenie }, { dodajMiesiace }] = await Promise.all([import('./kolejne-orzeczenie'), import('./daty')]);
    return (el) => {
      const dzis = new Date().toLocaleDateString('sv-SE');
      el.innerHTML = `<h3>Kiedy złożyć wniosek o kolejne orzeczenie?</h3>
        <label>Dla kogo?<select data-i="r"><option value="dorosly">osoba od 16 lat, ma już stopień</option><option value="dziecko">dziecko, kolejne przed 16 r. życia</option><option value="szesnascie">dziecko, które kończy 16 lat</option></select></label>
        <label>Obecne orzeczenie jest ważne do<input type="date" value="${dodajMiesiace(dzis, 5)}" data-i="d"></label>
        <div class="wz-wynik" aria-live="polite"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const q = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const pl = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' });
      const licz = () => {
        const d = q('d').value;
        if (!/^20\d\d-\d\d-\d\d$/.test(d)) { o('werdykt').textContent = 'Podaj datę ważności'; o('opis').textContent = ''; return; }
        const r = kolejneOrzeczenie({ rodzaj: q('r').value as 'dorosly' | 'dziecko' | 'szesnascie', wazneDo: d, dzis });
        const dalej = `Stare orzeczenie będzie wtedy działać do wydania nowego, najdłużej do ${pl(r.najdluzej)}.`;
        const [w, s] = {
          'za-wczesnie': [`Złóż wniosek od ${pl(r.od)}`, `Ostatni bezpieczny dzień to ${pl(d)}. ${dalej} Wcześniej można wystąpić tylko wtedy, gdy zmienił się stan zdrowia.`],
          teraz: ['Możesz złożyć wniosek już teraz', `Zrób to najpóźniej ${pl(d)}. ${dalej}`],
          'po-terminie': ['To orzeczenie już wygasło', 'Złóż wniosek jak najszybciej. Jeśli nie zrobiono tego w czasie ważności, stare orzeczenie nie działa i do wydania nowego będzie przerwa.'],
        }[r.stan];
        o('werdykt').textContent = w; o('opis').textContent = s;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // konto po śmierci: ile bank wypłaci od razu, a ile wejdzie do spadku
  'konto-po-smierci': async () => {
    const { limitDyspozycji, podzialKonta, terminSDZ2, BEZ_ZGLOSZENIA } = await import('./konto-po-smierci');
    return (el) => {
      const dzis = new Date().toLocaleDateString('sv-SE');
      el.innerHTML = `<h3>Ile bank wypłaci bez sprawy spadkowej?</h3>
        <label>Czyje było konto?<select data-i="k"><option value="jedno">tylko zmarłej osoby</option><option value="wspolne">wspólne</option></select></label>
        <label>Data śmierci<input type="date" value="${dzis}" max="${dzis}" data-i="d"></label>
        <label>Pieniądze na koncie <output data-o="s"></output><input type="range" min="1000" max="400000" step="1000" value="80000" data-i="s"></label>
        <label>Rachunki za pogrzeb <output data-o="p"></output><input type="range" min="0" max="40000" step="500" value="12000" data-i="p"></label>
        <label>Kwota z dyspozycji (0, gdy jej nie ma) <output data-o="w"></output><input type="range" min="0" max="300000" step="1000" value="0" data-i="w"></label>
        <div class="wz-slupki" data-o="b"></div>
        <div class="wz-wynik" aria-live="polite"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const q = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const pl = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' });
      const wynik = (w: string, s: string) => { o('werdykt').textContent = w; o('opis').textContent = s; };
      const licz = () => {
        const d = q('d').value, saldo = +q('s').value, pogrzeb = +q('p').value, dysp = +q('w').value;
        o('s').textContent = zl(saldo); o('p').textContent = zl(pogrzeb); o('w').textContent = zl(dysp);
        o('b').innerHTML = '';
        if (q('k').value === 'wspolne') return wynik('Decyduje umowa z bankiem', 'Przy koncie wspólnym ustawowy zwrot za pogrzeb i dyspozycja na wypadek śmierci nie działają. Sprawdź regulamin. Bank nie powinien blokować całej kwoty. Część zmarłej osoby wchodzi do spadku.');
        if (!/^20\d\d-\d\d-\d\d$/.test(d) || d > dzis) return wynik('Podaj datę śmierci', '');
        const l = limitDyspozycji(d);
        if (!l && dysp > 0) return wynik('Zapytaj bank o limit', 'Dla tej daty nie mamy kwoty limitu dyspozycji. Narzędzie liczy ją od stycznia 2026 r.');
        const x = podzialKonta({ saldo, pogrzeb, dyspozycja: dysp, limit: l ? l.limit : 0 });
        o('b').innerHTML = ([['Zwrot za pogrzeb', x.pogrzeb], ['Z dyspozycji', x.dyspozycja], ['Do spadku', x.spadek]] as [string, number][]).map(([t, v], i) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((v / saldo) * 100).toFixed(1)}%;--k:var(--w${i})"></i></span><b>${zl(v)}</b></div>`).join('');
        const zdania = [];
        if (x.spadek > 0) zdania.push(`Po ${zl(x.spadek)} spadkobiercy zgłoszą się z postanowieniem sądu albo aktem od notariusza.`);
        if (l && x.obcieta) zdania.push(`Dyspozycja przekracza limit ${zl(l.limit)}, więc nadwyżka wchodzi do spadku.`);
        if (l && dysp > 0 && !l.pewny) zdania.push('Limit jest przybliżony, bo GUS nie podał jeszcze kwoty za ostatni miesiąc przed śmiercią.');
        if (x.dyspozycja > BEZ_ZGLOSZENIA) zdania.push(`Osoba, która dostanie z dyspozycji ponad ${zl(BEZ_ZGLOSZENIA)}, powinna złożyć SD-Z2 do ${pl(terminSDZ2(d))}.`);
        if (pogrzeb > x.pogrzeb) zdania.push('Na koncie jest za mało, żeby zwrócić cały koszt pogrzebu.');
        wynik(`Od razu: ${zl(x.pogrzeb + x.dyspozycja)}`, zdania.join(' '));
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // odprawa pośmiertna: kto ją dostanie, ile wypada na osobę i ile dopłaci firma, gdy była polisa
  'odprawa-posmiertna': async () => {
    const { podzialOdprawy, PENSJE } = await import('./odprawa-posmiertna');
    return (el) => {
      el.innerHTML = `<h3>Ile odprawy dostanie każda osoba?</h3>
        <label>Ostatnia pensja brutto <output data-o="p"></output><input type="range" min="3000" max="25000" step="100" value="8000" data-i="p"></label>
        <label>Staż w tej firmie<select data-i="s"><option value="do10">krócej niż 10 lat</option><option value="od10" selected>10–14 lat</option><option value="od15">15 lat lub dłużej</option></select></label>
        <label>Mąż lub żona<select data-i="m"><option value="tak">tak</option><option value="nie">nie ma</option><option value="sep">rozwód albo separacja z sądu</option></select></label>
        <label>Dzieci do 16 lat lub uczące się do 25 lat <output data-o="d"></output><input type="range" min="0" max="6" step="1" value="2" data-i="d"></label>
        <label>Rodzice, których utrzymywała zmarła osoba <output data-o="r"></output><input type="range" min="0" max="2" step="1" value="0" data-i="r"></label>
        <label>Wypłata dla jednej osoby z polisy opłaconej przez firmę <output data-o="u"></output><input type="range" min="0" max="50000" step="500" value="0" data-i="u"></label>
        <div class="wz-wynik" aria-live="polite"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const v = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const staz = v('s') as keyof typeof PENSJE, polisa = +v('u');
        o('p').textContent = zl(+v('p')); o('d').textContent = v('d'); o('r').textContent = v('r'); o('u').textContent = zl(polisa);
        const x = podzialOdprawy({ pensja: +v('p'), staz, malzonek: v('m') === 'tak', dzieci: +v('d'), rodzice: +v('r'), polisa });
        const zdania: string[] = [];
        if (!x.osob) {
          o('werdykt').textContent = 'Odprawa się nie należy';
          zdania.push('Nie ma osoby, która spełnia warunki. Zaległa pensja i pieniądze za urlop nie przepadają, lecz wchodzą do spadku.');
        } else {
          const kwota = polisa ? x.poPolisie : x.naOsobe;
          o('werdykt').textContent = polisa && !kwota ? 'Firma nic nie dopłaci' : `${zl(kwota)} ${x.osob === 1 ? 'dla jednej osoby' : 'na osobę'}`;
          const n = PENSJE[staz];
          zdania.push(`Pełna odprawa to ${n === 1 ? '1 pensja' : n === 3 ? '3 pensje' : '6 pensji'}, czyli ${zl(x.pelna)}.`);
          zdania.push(x.osob === 1 ? 'Uprawniona jest tylko jedna osoba, więc należy się połowa.' : `Dzieli się ją równo na ${x.osob} ${x.osob < 5 ? 'osoby' : 'osób'}.`);
          if (polisa) zdania.push(kwota ? `Część jednej osoby to ${zl(x.naOsobe)}. Polisa pokryła ${zl(polisa)}, a resztę dopłaca firma.` : `Część jednej osoby to ${zl(x.naOsobe)}, a polisa dała co najmniej tyle samo.`);
          zdania.push('Bez podatku i składek.');
        }
        if (v('m') === 'sep') zdania.push('Po rozwodzie lub separacji z sądu mąż albo żona odprawy nie dostaje.');
        o('opis').textContent = zdania.join(' ');
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // zaległy urlop: terminy dla każdego roku i ostatni dzień rozpoczęcia, żeby zdążyć do 30 września
  'zalegly-urlop': async () => {
    const { terminyUrlopu, ostatniStart } = await import('./zalegly-urlop');
    return (el) => {
      const teraz = new Date().toLocaleDateString('sv-SE');
      const rok = Math.max(2027, +teraz.slice(0, 4));
      const dzis = teraz < `${rok}-01-01` ? `${rok}-01-01` : teraz;
      const lata = [rok - 1, rok - 2, rok - 3, rok - 4];
      const start: Record<number, number> = { [rok - 1]: 8, [rok - 2]: 4 };
      el.innerHTML = `<h3>Do kiedy wykorzystać zaległy urlop?</h3>
        ${lata.map((r) => `<label>Dni z ${r} r. <output data-o="r${r}"></output><input type="range" min="0" max="26" step="1" value="${start[r] ?? 0}" data-i="r${r}"></label>`).join('')}
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik" aria-live="polite"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const dni = (n: number) => `${n} ${n === 1 ? 'dzień' : 'dni'}`;
      const pl = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' }) + ' r.';
      const licz = () => {
        const ile = lata.map((r) => ({ r, n: +el.querySelector<HTMLInputElement>(`[data-i="r${r}"]`)!.value, t: terminyUrlopu(r, dzis) }));
        ile.forEach(({ r, n }) => { o(`r${r}`).textContent = dni(n); });
        const sa = ile.filter((x) => x.n > 0).reverse();
        const razem = sa.reduce((s, x) => s + x.n, 0);
        o('lista').innerHTML = sa.map(({ r, n, t }) => {
          const tekst = t.stan === 'w-terminie' ? `firma ma czas do ${pl(t.udzielenie)}`
            : t.stan === 'po-terminie' ? `termin firmy minął, wykorzystaj do ${pl(t.ostroznie)}`
            : t.stan === 'niepewny' ? `może być już przedawniony, ostatnia data to ${pl(t.najpozniej)}`
            : 'przedawniony, firma może odmówić';
          return `<div class="ws-wiersz wz-tekst"><span class="ws-et">${dni(n)} z ${r} r.</span><b>${tekst}</b></div>`;
        }).join('');
        if (!razem) { o('werdykt').textContent = 'Nie masz zaległego urlopu'; o('opis').textContent = 'Przesuń suwak przy roku, z którego zostały dni.'; return; }
        const koniec = `${rok}-09-30`, s = ostatniStart(razem, koniec);
        o('werdykt').textContent = `${dni(razem)} do wykorzystania`;
        o('opis').textContent = `${s >= dzis
          ? `Żeby wykorzystać wszystko do ${pl(koniec)}, zacznij najpóźniej ${pl(s)} Liczymy pracę od poniedziałku do piątku.`
          : `Do ${pl(koniec)} nie da się już wykorzystać wszystkiego. Ustal z firmą najbliższy możliwy termin.`} Najpierw schodzą dni z najstarszego roku. Urlop wychowawczy wydłuża te terminy.`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // umowa przedwstępna: co daje forma notarialna, ile kosztuje i do kiedy można pozwać – src/lib/umowa-przedwstepna.ts
  'umowa-przedwstepna': async () => {
    const [{ kosztNotarialnej, ostatniDzienPozwu }, { dodajMiesiace, poprawna }] = await Promise.all([import('./umowa-przedwstepna'), import('./daty')]);
    return (el) => {
      const dzis = new Date().toLocaleDateString('sv-SE');
      el.innerHTML = `<h3>Co daje notariusz i ile kosztuje?</h3>
        <label>Cena mieszkania <output data-o="c"></output><input type="range" min="100000" max="2000000" step="10000" value="600000" data-i="c"></label>
        <label>Gdzie podpisujecie umowę?<select data-s="f">
          <option value="wpis">u notariusza, z wpisem do księgi</option>
          <option value="akt" selected>u notariusza, bez wpisu</option>
          <option value="zwykla">sami, na papierze</option>
        </select></label>
        <label>Do kiedy umowa końcowa?<input type="date" value="${dodajMiesiace(dzis, 3)}" data-i="d"></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik" aria-live="polite"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const zl = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' zł';
      const pl = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' }) + ' r.';
      const licz = () => {
        const cena = +el.querySelector<HTMLInputElement>('[data-i="c"]')!.value;
        const d = el.querySelector<HTMLInputElement>('[data-i="d"]')!.value;
        const f = el.querySelector<HTMLSelectElement>('[data-s="f"]')!.value;
        o('c').textContent = zl(cena);
        const k = kosztNotarialnej(cena, f === 'wpis');
        const wiersze: [string, string][] = [
          ['Możesz żądać w sądzie', f === 'zwykla' ? 'pieniędzy' : 'mieszkania albo pieniędzy'],
          ['Ochrona, gdy sprzeda komuś innemu', f === 'wpis' ? 'tak, dzięki wpisowi' : 'słaba'],
          ['Pozew złóż najpóźniej', poprawna(d) ? pl(ostatniDzienPozwu(d)) : 'wpisz datę umowy'],
        ];
        o('lista').innerHTML = wiersze.map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join('');
        o('werdykt').textContent = f === 'zwykla' ? 'Koszt: 0 zł' : `Koszt: najwyżej ${zl(k.razem)}`;
        o('opis').textContent = f === 'zwykla' ? 'Przy zwykłej umowie najmocniej chroni cię zadatek.'
          : `Z VAT i dwoma wypisami po 8 stron.${f === 'wpis' ? ' W tym wpis roszczenia: 519 zł.' : ''} To stawka maksymalna, można pytać o niższą.`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // opóźniony lot: odległość, kwota i ostatni dzień na pozew – src/lib/opozniony-lot.ts
  'opozniony-lot': async () => {
    const [{ KURS_EUR, NALEZY, odleglosc, odszkodowanie, ostatniDzien, ostatniDzienWniosku, POLSKIE, wZlotych, ZAGRANICZNE }, { poprawna }] = await Promise.all([import('./opozniony-lot'), import('./daty')]);
    return (el) => {
      const dzis = new Date().toLocaleDateString('sv-SE');
      const opcje = (l: typeof POLSKIE, kod: string) => l.map((x) => `<option value="${x.kod}"${x.kod === kod ? ' selected' : ''}>${x.nazwa}</option>`).join('');
      el.innerHTML = `<h3>Ile dostaniesz za opóźniony lot?</h3>
        <label>Lotnisko w Polsce<select data-s="a">${opcje(POLSKIE, 'WAW')}</select></label>
        <label>Lotnisko za granicą<select data-s="b">${opcje(ZAGRANICZNE, 'ATH')}</select></label>
        <label>Kierunek<select data-s="k"><option value="z" selected>wylot z Polski</option><option value="do">powrót do Polski</option></select></label>
        <label>Opóźnienie przy przylocie <output data-o="h"></output><input type="range" min="1" max="12" step="0.5" value="4" data-i="h"></label>
        <label>Powód opóźnienia<select data-s="p">
          <option value="nieznany" selected>nie wiem</option>
          <option value="awaria">awaria samolotu</option>
          <option value="zaloga">brak lub choroba załogi</option>
          <option value="strajk-linii">strajk pracowników linii</option>
          <option value="pogoda">pogoda</option>
          <option value="kontrola">decyzja kontroli lotów</option>
          <option value="strajk-lotniska">strajk kontrolerów lub lotniska</option>
        </select></label>
        <label>Data lotu<input type="date" value="${dzis}" data-i="d"></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik" aria-live="polite"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const s = (k: string) => el.querySelector<HTMLSelectElement>(`[data-s="${k}"]`)!.value;
      const i = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value;
      const pl = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' }) + ' r.';
      const licz = () => {
        const a = POLSKIE.find((x) => x.kod === s('a'))!, b = ZAGRANICZNE.find((x) => x.kod === s('b'))!;
        const km = odleglosc(a, b), h = +i('h'), d = i('d');
        const eur = odszkodowanie(km, b.ue, h);
        const nalezy = NALEZY[s('p') as keyof typeof NALEZY];
        o('h').textContent = `${Math.floor(h)} h${h % 1 ? ' 30 min' : ''}`;
        const wniosek = poprawna(d) ? ostatniDzienWniosku(d) : null;
        const wiersze: [string, string][] = [
          ['Odległość', `${km.toLocaleString('pl-PL')} km`],
          ...(wniosek ? [['Wniosek do linii najpóźniej', pl(wniosek)] as [string, string]] : []),
          ['Pozew najpóźniej', poprawna(d) ? pl(ostatniDzien(d)) : 'wpisz datę lotu'],
        ];
        o('lista').innerHTML = wiersze.map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join('');
        const zl = `${eur} euro, czyli ok. ${wZlotych(eur).toLocaleString('pl-PL')} zł`;
        o('werdykt').textContent = !eur ? 'Odszkodowanie się nie należy'
          : nalezy === false ? 'Linia może odmówić' : nalezy ? zl : `Do ${eur} euro, ok. ${wZlotych(eur).toLocaleString('pl-PL')} zł`;
        const uwagi = [
          !eur ? 'Potrzebne są co najmniej 3 godziny opóźnienia przy przylocie.'
            : nalezy === false ? `Kwota dla tej trasy to ${eur} euro. Linia musi jednak udowodnić powód i to, że nie dało się go obejść.`
              : nalezy ? 'To kwota na osobę. Taki powód zwykle nie zwalnia linii z zapłaty.' : 'To kwota na osobę. Linia musi podać i udowodnić powód, jeśli odmawia.',
          eur && s('k') === 'do' && !b.ue ? 'Przy powrocie spoza UE przepis działa tylko wtedy, gdy leci linia z UE.' : '',
          eur && Math.abs(km - 1500) <= 15 ? 'Trasa jest blisko progu 1500 km, więc linia może policzyć ją inaczej.' : '',
          eur ? `Kurs NBP z 31 grudnia 2026 r.: ${KURS_EUR.toLocaleString('pl-PL', { minimumFractionDigits: 4 })} zł.` : '',
        ];
        o('opis').textContent = uwagi.filter(Boolean).join(' ');
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // podatek od umorzonego kredytu lub długu – src/lib/umorzenie.ts
  'podatek-od-umorzenia': async () => {
    const { podatekOdUmorzenia } = await import('./umorzenie');
    return (el) => {
      el.innerHTML = `<h3>Ile podatku od umorzonego kredytu?</h3>
        <label>Co się stało<select data-s="r">
          <option value="inny" selected>umorzona pożyczka lub kredyt</option>
          <option value="hipoteka">hipoteka sprzed 15.01.2015 r.</option>
          <option value="zwrot">bank oddaje nadpłacone raty</option>
          <option value="upadlosc">umorzenie w upadłości</option>
          <option value="przedawnienie">dług się przedawnił</option>
        </select></label>
        <label>Kwota (zł)<input type="number" min="0" step="1000" value="20000" inputmode="numeric" data-i="k"></label>
        <label data-o="lu">Jaka część kredytu poszła na mieszkanie <output data-o="u"></output><input type="range" min="0" max="100" step="5" value="100" data-i="u"></label>
        <label>Twój pozostały dochód w roku <output data-o="d"></output><input type="range" min="0" max="250000" step="1000" value="70000" data-i="d"></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik" aria-live="polite"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const i = (k: string) => Math.max(0, +el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value || 0);
      const OPIS = {
        inny: 'Umorzoną kwotę dopisujesz do dochodu w zeznaniu rocznym. Przy wspólnym rozliczeniu z małżonkiem podatek może być niższy.',
        hipoteka: 'Dotyczy kredytu na własne mieszkanie lub dom. Warunki: jedna nieruchomość i oświadczenie dla banku. Zasada działa do 31 grudnia 2028 r.',
        zwrot: 'To twoje własne pieniądze, o ile zwrot nie przekracza sumy wpłat.',
        upadlosc: 'Zwolnienie dotyczy długów prywatnych, niezwiązanych z firmą.',
        przedawnienie: 'Dotyczy długu prywatnego. W firmie przedawniony dług jest przychodem.',
      };
      const licz = () => {
        const r = el.querySelector<HTMLSelectElement>('[data-s="r"]')!.value as 'inny', k = i('k'), d = i('d'), u = i('u');
        const x = podatekOdUmorzenia(r, k, d, u / 100);
        o('lu').style.display = (r as string) === 'hipoteka' ? '' : 'none';
        o('u').textContent = `${u}%`; o('d').textContent = zl(d);
        o('lista').innerHTML = [['Bez podatku', zl(x.wolne)], ['Do opodatkowania', zl(x.opodatkowane)]].map(([t, v]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${t}</span><b>${v}</b></div>`).join('');
        o('werdykt').textContent = x.podatek ? `Podatek: ok. ${zl(x.podatek)}` : 'Podatek: 0 zł';
        o('opis').textContent = (x.stawki === 'kwota wolna' ? 'Całość mieści się w kwocie wolnej 30 000 zł. ' : x.stawki ? `Stawka: ${x.stawki}. ` : '') + OPIS[r];
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // pomoc na ogrzewanie w 2027 r. (bonu ciepłowniczego nie ma) – src/lib/bon-cieplowniczy.ts
  'pomoc-na-ogrzewanie': async () => {
    const { pomocNaOgrzewanie } = await import('./bon-cieplowniczy');
    return (el) => {
      el.innerHTML = `<h3>Jaka pomoc na ogrzewanie ci zostaje?</h3>
        <label>Ogrzewanie<select data-s="g">
          <option value="siec" selected>z miejskiej sieci</option>
          <option value="kotlownia">gazowa kotłownia w bloku</option>
          <option value="gaz">własny piec na gaz</option>
          <option value="opal">węgiel, drewno, pellet</option>
          <option value="prad">prąd lub pompa ciepła</option>
        </select></label>
        <label>Osoby w gospodarstwie <output data-o="n"></output><input type="range" min="1" max="8" step="1" value="1" data-i="n"></label>
        <label>Dochód na rękę wszystkich osób w miesiącu <output data-o="d"></output><input type="range" min="0" max="16000" step="50" value="2800" data-i="d"></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik" aria-live="polite"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const i = (k: string) => +el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value;
      const f2 = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' } as Intl.NumberFormatOptions) + ' zł';
      const licz = () => {
        const n = i('n'), d = i('d'), g = el.querySelector<HTMLSelectElement>('[data-s="g"]')!.value as 'siec';
        const x = pomocNaOgrzewanie(n, d, g);
        o('n').textContent = String(n); o('d').textContent = zl(d);
        const wiersze: [string, string][] = [
          ['Bon za 2027 r.', 'nie ma'],
          ['Dodatek mieszkaniowy', x.nadwyzka ? `${f2(x.nadwyzka)} ponad próg` : 'mieścisz się w progu'],
          ['Zasiłek celowy', x.zasilek === 'celowy' ? 'mieścisz się w progu' : 'tylko specjalny'],
          ...(x.gazZamrozony ? [['Cena gazu', 'zamrożona w 2027 r.'] as [string, string]] : []),
        ];
        o('lista').innerHTML = wiersze.map(([t, v]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${t}</span><b>${v}</b></div>`).join('');
        o('werdykt').textContent = x.zasilek === 'celowy' ? 'Złóż dwa wnioski: o dodatek i o zasiłek'
          : !x.nadwyzka ? 'Zacznij od dodatku mieszkaniowego'
            : x.nadwyzka < 500 ? 'Dodatek możliwy, ale niższy' : 'Stała dopłata mało prawdopodobna';
        o('opis').textContent = [
          `Dochód na osobę to ${f2(x.naOsobe)}, a próg dodatku ${f2(x.prog)}.`,
          x.nadwyzka ? 'O nadwyżkę pomniejsza się dodatek. Gdy jest od niego wyższa, pieniędzy nie ma. Gmina może mieć wyższy próg.' : 'Liczy się jeszcze metraż mieszkania i wysokość opłat.',
          g === 'siec' || g === 'kotlownia' ? 'Opłaty za ciepło doliczasz do wydatków we wniosku o dodatek.'
            : g === 'opal' ? 'Opału nie wpisujesz według rachunków. W dodatku jest na niego ryczałt.'
              : 'Zapytaj w gminie, jak policzy ogrzewanie gazem lub prądem. Opłat za gaz i prąd do gotowania i oświetlenia nie dolicza się.',
        ].join(' ');
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // kredyt odnawialny: ile zostawiać na koncie, żeby spłacić limit w wybranym czasie
  'splata-limitu': async () => {
    const [{ planLimitu }, { odsetkiMaksymalne }] = await Promise.all([import('./limit-w-koncie'), import('./karta-kredytowa')]);
    return (el) => {
      const maks = odsetkiMaksymalne(new Date().toISOString().slice(0, 10));
      el.innerHTML = `<h3>Ile zostawiać na koncie, żeby spłacić limit?</h3>
        <label>Dług dzień po wypłacie <output data-o="d"></output><input type="range" min="500" max="50000" step="500" value="10000" data-i="d"></label>
        <label>Przyznany limit <output data-o="l"></output><input type="range" min="500" max="50000" step="500" value="10000" data-i="l"></label>
        <label>Oprocentowanie <output data-o="r"></output><input type="range" min="5" max="${maks}" step="0.25" value="${maks}" data-i="r"></label>
        <label>Prowizja za odnowienie (od limitu) <output data-o="p"></output><input type="range" min="0" max="4" step="0.1" value="2.5" data-i="p"></label>
        <label>Liczba miesięcy spłaty <output data-o="m"></output><input type="range" min="3" max="36" step="1" value="12" data-i="m"></label>
        <div class="wz-slupki" data-o="w"></div>
        <div class="wz-wynik" aria-live="polite"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const p = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!;
      const i = (k: string) => +p(k).value;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const pr = (n: number) => `${n.toLocaleString('pl-PL')}%`;
      const licz = (e?: Event) => {
        // limit nie może być niższy niż dług
        if (i('l') < i('d')) { if (e?.target === p('l')) p('d').value = p('l').value; else p('l').value = p('d').value; }
        o('d').textContent = zl(i('d')); o('l').textContent = zl(i('l')); o('r').textContent = pr(i('r')); o('p').textContent = pr(i('p')); o('m').textContent = String(i('m'));
        const x = planLimitu({ dlug: i('d'), limit: i('l'), oproc: i('r'), prowizja: i('p'), miesiace: i('m') });
        o('w').innerHTML = ([['Koszt spłaty', x.koszt, 0], ['Koszt bez zmian', x.kosztBezZmian, 1]] as [string, number, number][]).map(([t, v, c]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((v / x.kosztBezZmian) * 100).toFixed(1)}%;--k:var(--w${c})"></i></span><b>${zl(v)}</b></div>`).join('');
        o('werdykt').textContent = `Zostawiaj ${zl(x.wplata)} miesięcznie`;
        o('opis').textContent = `Wydawaj o tyle mniej, niż wpływa na konto. Odsetki (${zl(x.odsetki)}) są już w tej kwocie.${x.prowizje ? ` Dojdzie ${zl(x.prowizje)} prowizji za odnowienie, bo spłata trwa ponad rok. Niższy limit ją zmniejszy.` : ''} Bez zmian po tym czasie nadal masz ${zl(i('d'))} długu. Zakładamy, że do odnowienia umowy został rok.`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // wkład własny: ile gotówki na start i kiedy ją uzbierasz
  'wklad-wlasny': async () => {
    const { planWkladu, gwarancjaRKM } = await import('./wklad');
    return (el) => {
      el.innerHTML = `<h3>Ile pieniędzy trzeba na start?</h3>
        <label>Cena mieszkania <output data-o="c"></output><input type="range" min="150000" max="1200000" step="10000" value="500000" data-i="c"></label>
        <label>Wkład własny<select data-i="p"><option value="10">10%</option><option value="20" selected>20%</option><option value="30">30%</option></select></label>
        <label>Zakup<select data-i="r"><option value="wtorny">używane, pierwsze mieszkanie (bez PCC)</option><option value="pcc">używane, z PCC 2%</option><option value="pierwotny">od dewelopera</option></select></label>
        <label>Już masz <output data-o="m"></output><input type="range" min="0" max="300000" step="5000" value="40000" data-i="m"></label>
        <label>Odkładasz co miesiąc <output data-o="o"></output><input type="range" min="300" max="8000" step="100" value="2000" data-i="o"></label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const cena = +i('c').value, mam = +i('m').value, mies = +i('o').value, r = i('r').value;
        o('c').textContent = zl(cena); o('m').textContent = zl(mam); o('o').textContent = zl(mies);
        const w = planWkladu({ cena, procent: +i('p').value, rynek: r === 'pierwotny' ? 'pierwotny' : 'wtorny', pierwsze: r !== 'pcc', rezerwa: 20000, mam, miesiecznie: mies, zysk: 3.4 });
        const max = Math.max(w.razem, mam, 1);
        o('s').innerHTML = ([['Wkład własny', w.wklad, 0], ['Notariusz, sąd, podatki, wycena', w.koszty, 1], ['Rezerwa na start', 20000, 3], ['Razem potrzeba', w.razem, 0], ['Masz dziś', mam, 2]] as [string, number, number][]).map(([t, v, c]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${c})"></i></span><b>${zl(v)}</b></div>`).join('');
        const m = w.miesiace, lata = m === null ? 0 : Math.floor(m / 12);
        o('werdykt').textContent = m === null ? 'Przy tej kwocie potrwa to ponad 50 lat' : m === 0 ? 'Masz już wystarczająco' : `Uzbierasz za ${lata ? `${lata} l. ` : ''}${m % 12 ? `${m % 12} mies.` : ''}`.trim();
        const g = gwarancjaRKM(cena, Math.min(mam, cena * 0.2));
        o('opis').textContent = `Oszczędności na 3,4% rocznie po podatku, cena bez zmian. ${g.gwarancja && g.miesciSie ? `W rodzinnym kredycie mieszkaniowym gwarancja mogłaby pokryć brakujące ${zl(g.gwarancja)} wkładu (opłata ${zl(g.oplata)}), jeśli spełniasz warunki.` : ''}`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // kupić czy wynajmować: majątek obu gospodarstw po latach
  'kupic-czy-wynajac': async () => {
    const { kupicCzyWynajac } = await import('./kupic-czy-wynajac');
    return (el) => {
      el.innerHTML = `<h3>Kupić czy wynajmować – policz</h3>
        <label>Cena mieszkania <output data-o="c"></output><input type="range" min="200000" max="1200000" step="10000" value="500000" data-i="c"></label>
        <label>Czynsz za podobne (dla właściciela) <output data-o="z"></output><input type="range" min="1000" max="7000" step="50" value="2400" data-i="z"></label>
        <label>Wkład własny <output data-o="w"></output><input type="range" min="10" max="60" step="5" value="20" data-i="w"></label>
        <label>Oprocentowanie kredytu <output data-o="p"></output><input type="range" min="2" max="10" step="0.1" value="6" data-i="p"></label>
        <label>Wzrost cen mieszkań rocznie <output data-o="g"></output><input type="range" min="-3" max="7" step="0.5" value="2" data-i="g"></label>
        <label>Zysk z oszczędności po podatku <output data-o="i"></output><input type="range" min="0" max="9" step="0.5" value="4" data-i="i"></label>
        <label>Ile lat zostajesz <output data-o="l"></output><input type="range" min="1" max="30" step="1" value="10" data-i="l"></label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => +el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const pr = (n: number) => `${n.toLocaleString('pl-PL')}%`;
      const licz = () => {
        const cena = i('c');
        o('c').textContent = zl(cena); o('z').textContent = zl(i('z')); o('w').textContent = pr(i('w')); o('p').textContent = pr(i('p')); o('g').textContent = pr(i('g')); o('i').textContent = pr(i('i')); o('l').textContent = String(i('l'));
        const w = kupicCzyWynajac({ cena, wklad: (cena * i('w')) / 100, stopa: i('p'), lataKredytu: 30, kosztyZakupu: cena * 0.03, czynsz: i('z'), utrzymanie: 1, wzrostCen: i('g'), wzrostCzynszu: 2.5, zysk: i('i'), lata: i('l'), kosztSprzedazy: 2 });
        const max = Math.max(w.majatekKupujacy, w.majatekNajemca, 1);
        o('s').innerHTML = ([['Majątek po zakupie', w.majatekKupujacy, 0], ['Majątek po najmie', w.majatekNajemca, 1]] as [string, number, number][]).map(([t, v, c]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((Math.max(0, v) / max) * 100).toFixed(1)}%;--k:var(--w${c})"></i></span><b>${zl(v)}</b></div>`).join('');
        const r = Math.round(Math.abs(w.roznica));
        o('werdykt').textContent = r < 2000 ? 'Wychodzi prawie tak samo' : w.roznica > 0 ? `Zakup lepszy o ${zl(r)}` : `Najem lepszy o ${zl(r)}`;
        o('opis').textContent = `Koszt własności na start ${zl(w.kosztKupna1)} miesięcznie (rata ${zl(w.rata)} + 1% ceny rocznie na utrzymanie). Koszty zakupu 3%, sprzedaży 2%, czynsz rośnie o 2,5% rocznie, kredyt na 30 lat. Obie strony wydają tyle samo, a różnicę odkładają.`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // refinansowanie: rata, zwrot kosztów i zysk po 5 latach
  'refinansowanie': async () => {
    const { refinansuj } = await import('./refinansowanie');
    return (el) => {
      el.innerHTML = `<h3>Czy przeniesienie kredytu się opłaci?</h3>
        <label>Zostało do spłaty <output data-o="s"></output><input type="range" min="50000" max="1200000" step="10000" value="400000" data-i="s"></label>
        <label>Zostało lat <output data-o="n"></output><input type="range" min="2" max="35" step="1" value="25" data-i="n"></label>
        <label>Dzisiejsze oprocentowanie <output data-o="a"></output><input type="range" min="3" max="12" step="0.05" value="7" data-i="a"></label>
        <label>Nowe oprocentowanie <output data-o="b"></output><input type="range" min="3" max="12" step="0.05" value="6" data-i="b"></label>
        <label>Koszty przeniesienia <output data-o="k"></output><input type="range" min="0" max="10000" step="100" value="1500" data-i="k"></label>
        <label>Opłata za wcześniejszą spłatę <output data-o="r"></output><input type="range" min="0" max="3" step="0.1" value="0" data-i="r"></label>
        <div class="wz-slupki" data-o="w"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => +el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const pr = (n: number) => `${n.toLocaleString('pl-PL', { maximumFractionDigits: 2 })}%`;
      const licz = () => {
        o('s').textContent = zl(i('s')); o('n').textContent = String(i('n')); o('a').textContent = pr(i('a')); o('b').textContent = pr(i('b')); o('k').textContent = zl(i('k')); o('r').textContent = pr(i('r'));
        const w = refinansuj({ saldo: i('s'), miesiace: i('n') * 12, stara: i('a'), nowa: i('b'), koszty: i('k'), rekompensata: i('r') });
        const max = Math.max(w.rataStara, w.rataNowa);
        o('w').innerHTML = ([['Rata dziś', w.rataStara, 1], ['Rata po przeniesieniu', w.rataNowa, 2]] as [string, number, number][]).map(([t, v, c]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${c})"></i></span><b>${zl(v)}</b></div>`).join('');
        const m5 = Math.min(60, i('n') * 12), z = w.zysk(m5);
        o('werdykt').textContent = w.zwrotPo === null ? 'Koszty się nie zwrócą' : `Koszty zwrócą się po ${w.zwrotPo} mies.`;
        o('opis').textContent = `${z >= 0 ? 'Zysk' : 'Strata'} po ${m5 / 12} latach: ${zl(Math.abs(z))} (mniej odsetek minus ${zl(w.kosztyRazem)} kosztów). Ten sam okres spłaty, oprocentowanie bez zmian.`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // zwrot prowizji po wcześniejszej spłacie: lib kalkulatora kredytu gotówkowego
  'zwrot-prowizji': async () => {
    const { oblicz, zwrotPrzySplacie } = await import('./gotowkowy');
    return (el) => {
      el.innerHTML = `<h3>Ile prowizji może wrócić?</h3>
        <label>Kwota kredytu <output data-o="k"></output><input type="range" min="5000" max="200000" step="1000" value="50000" data-i="k"></label>
        <label>Prowizja <output data-o="p"></output><input type="range" min="0.5" max="20" step="0.5" value="5" data-i="p"></label>
        <label>Okres umowy<select data-i="n">${[24, 36, 48, 60, 72, 84, 96, 120].map((n) => `<option value="${n}"${n === 60 ? ' selected' : ''}>${n / 12} lat${n < 60 ? 'a' : ''}</option>`).join('')}</select></label>
        <label>Spłata po <output data-o="m"></output><input type="range" min="1" max="59" step="1" value="24" data-i="m"></label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const n = +i('n').value; i('m').max = String(n - 1);
        const k = +i('k').value, p = +i('p').value, m = Math.min(+i('m').value, n - 1);
        o('k').textContent = zl(k); o('p').textContent = `${p.toLocaleString('pl-PL')}%`; o('m').textContent = `${m} mies.`;
        const x = { kwota: k, miesiace: n, oprocentowanie: 9.5, prowizja: p, kredytowane: true }, w = oblicz(x), z = zwrotPrzySplacie(x, w, m);
        const max = Math.max(w.prowizja, 1);
        o('s').innerHTML = ([['Prowizja w umowie', w.prowizja, 0], ['Do zwrotu', z.zwrot, 2], ['Zostaje w banku', w.prowizja - z.zwrot, 1]] as [string, number, number][]).map(([t, v, c]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${c})"></i></span><b>${zl(v)}</b></div>`).join('');
        o('werdykt').textContent = `Do zwrotu ok. ${zl(z.zwrot)} prowizji`;
        o('opis').textContent = `Metoda liniowa w miesiącach, kredyt konsumencki spłacony w całości. Bank może kwestionować zwrot po wyroku TSUE z 19.11.2026. Przyszłych odsetek nie płacisz niezależnie od prowizji.`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // raty równe czy malejące: lib kredytu hipotecznego
  'rowne-czy-malejace': async () => {
    const { oblicz } = await import('./hipoteczny');
    return (el) => {
      el.innerHTML = `<h3>Raty równe czy malejące – policz</h3>
        <label>Kwota kredytu <output data-o="k"></output><input type="range" min="50000" max="1200000" step="10000" value="400000" data-i="k"></label>
        <label>Oprocentowanie <output data-o="p"></output><input type="range" min="2" max="12" step="0.05" value="6" data-i="p"></label>
        <label>Okres spłaty <output data-o="l"></output><input type="range" min="5" max="35" step="1" value="25" data-i="l"></label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const kwota = +i('k').value, p = +i('p').value, lata = +i('l').value;
        o('k').textContent = zl(kwota); o('p').textContent = `${p.toLocaleString('pl-PL')}%`; o('l').textContent = `${lata} lat`;
        const f = (raty: 'rowne' | 'malejace') => oblicz({ kwota, lata, raty, typ: 'zmienne', wskaznik: p, marza: 0 });
        const r = f('rowne'), m = f('malejace'), mr = m.pierwszaRata, mo = r.odsetki;
        o('s').innerHTML = ([['Rata równa', r.pierwszaRata, mr, 0], ['Pierwsza malejąca', m.pierwszaRata, mr, 1], ['Ostatnia malejąca', m.ostatniaRata, mr, 1], ['Odsetki – równe', r.odsetki, mo, 0], ['Odsetki – malejące', m.odsetki, mo, 1]] as [string, number, number, number][]).map(([t, v, x, c]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((v / x) * 100).toFixed(1)}%;--k:var(--w${c})"></i></span><b>${zl(v)}</b></div>`).join('');
        const nr = m.harmonogram.findIndex((q, j) => q.rata < r.harmonogram[j].rata) + 1;
        o('werdykt').textContent = `Malejące: odsetki niższe o ${zl(r.odsetki - m.odsetki)}`;
        o('opis').textContent = `Na początku rata malejąca jest wyższa o ${zl(m.pierwszaRata - r.pierwszaRata)}. Niższa od równej staje się od ${nr}. raty. Przy stałym oprocentowaniu przez cały okres.`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // jak zwiększyć zdolność: efekt każdego kroku (lib kalkulatora zdolności)
  'zwieksz-zdolnosc': async () => {
    const { obliczZdolnosc } = await import('./zdolnosc');
    const { WSKAZNIKI, DOMYSLNE } = await import('./hipoteczny');
    return (el) => {
      el.innerHTML = `<h3>Który krok da najwięcej?</h3>
        <label>Dochód netto gospodarstwa <output data-o="d"></output><input type="range" min="4000" max="30000" step="100" value="8000" data-i="d"></label>
        <label>Kredytobiorcy<select data-i="n"><option value="1">1 osoba</option><option value="2">2 osoby</option></select></label>
        <label>Raty innych kredytów <output data-o="r"></output><input type="range" min="0" max="4000" step="50" value="500" data-i="r"></label>
        <label>Limity kart i debetów <output data-o="l"></output><input type="range" min="0" max="60000" step="1000" value="10000" data-i="l"></label>
        <label>Okres kredytu <output data-o="t"></output><input type="range" min="10" max="35" step="1" value="25" data-i="t"></label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const opr = Math.round((WSKAZNIKI.polstr1m.wartosc + DOMYSLNE.marza) * 100) / 100;
      const licz = () => {
        const dochod = +i('d').value, kredytobiorcy = +i('n').value, raty = +i('r').value, limity = +i('l').value, lata = +i('t').value;
        o('d').textContent = zl(dochod); o('r').textContent = zl(raty); o('l').textContent = zl(limity); o('t').textContent = `${lata} lat`;
        const b = { dochod, kredytobiorcy, osoby: kredytobiorcy, raty, limity, lata, oprocentowanie: opr, typ: 'zmienne' as const, data: new Date().toISOString().slice(0, 10), rok: 2026 };
        const k = (z: Partial<typeof b>) => obliczZdolnosc({ ...b, ...z }).kwota, baza = k({});
        const kroki: [string, number][] = [['Dziś', baza]];
        if (limity) kroki.push(['Bez kart i debetów', k({ limity: 0 })]);
        if (raty) kroki.push(['Bez innych rat', k({ raty: 0 })]);
        if (lata < 30) kroki.push(['Okres 30 lat', k({ lata: 30 })]);
        kroki.push(['Dochód +500 zł', k({ dochod: dochod + 500 })], ['Bez rat i kart, min. 30 lat', k({ raty: 0, limity: 0, lata: Math.max(30, lata) })]);
        const max = Math.max(...kroki.map((q) => q[1]), 1);
        o('s').innerHTML = kroki.map(([t, v], j) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${j ? 1 : 0})"></i></span><b>${zl(v)}</b></div>`).join('');
        const n = kroki.slice(1, -1).sort((x, y) => y[1] - x[1])[0];
        o('werdykt').textContent = n[1] > baza ? `Najwięcej daje: ${n[0].toLowerCase()} (+${zl(n[1] - baza)})` : 'Same te kroki nie wystarczą';
        o('opis').textContent = `Zasady Rekomendacji S, stopa zmienna ${opr.toLocaleString('pl-PL')}% z buforem, gospodarstwo bez dzieci. Banki stosują też własne zasady.`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // ryczałt czy liniowy (i skala): lib kalkulatora ryczałtu – na rękę rocznie przy tych samych przychodach, kosztach i ZUS
  'ryczalt-czy-liniowy': async () => {
    const { obliczRyczalt, STAWKI } = await import('./ryczalt');
    return (el) => {
      const stawki = STAWKI.filter((s) => !s.id.startsWith('najem'));
      el.innerHTML = `<h3>Ryczałt, liniowy czy skala – policz</h3>
        <label>Przychód miesięcznie <output data-o="p"></output><input type="range" min="3000" max="80000" step="500" value="${el.dataset.przychod ?? 20000}" data-i="p"></label>
        <label>Koszty (% przychodu) <output data-o="k"></output><input type="range" min="0" max="90" step="1" value="${el.dataset.koszty ?? 10}" data-i="k"></label>
        <label>Stawka ryczałtu<select data-i="s">${stawki.map((s) => `<option value="${s.id}"${s.id === (el.dataset.stawka ?? '12') ? ' selected' : ''}>${s.nazwa}</option>`).join('')}</select></label>
        <label>Składki ZUS<select data-i="z"><option value="pelny">pełny ZUS</option><option value="pref">preferencyjny ZUS</option><option value="start">ulga na start (bez społecznych)</option></select></label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const p = +i('p').value, k = +i('k').value;
        o('p').textContent = zl(p); o('k').textContent = `${k}%`;
        const w = obliczRyczalt({ rok: 2026, przychody: [{ stawka: i('s').value, kwota: p * 12 }], zus: i('z').value as 'pelny' | 'pref' | 'start', koszty: (p * 12 * k) / 100 });
        const formy = (w.porownanie ?? []).map((f) => [f.nazwa.replace('Podatek liniowy 19%', 'Liniowy 19%'), f.naReke / 12, f.podatek + f.zdrowotna] as [string, number, number]);
        const max = Math.max(...formy.map((f) => f[1]), 1);
        const najl = [...formy].sort((a, b) => b[1] - a[1])[0];
        o('s').innerHTML = formy.map(([n, v], j) => `<div class="ws-wiersz"><span class="ws-et">${n}</span><span class="ws-pasek"><i style="--w:${((Math.max(v, 0) / max) * 100).toFixed(1)}%;--k:var(--w${j})"></i></span><b>${zl(v)}</b></div>`).join('');
        const drugi = [...formy].sort((a, b) => b[1] - a[1])[1];
        o('werdykt').textContent = najl ? `${najl[0]}: o ${zl((najl[1] - drugi[1]) * 12)} rocznie więcej niż ${drugi[0].toLowerCase()}` : '';
        o('opis').textContent = `Na rękę miesięcznie po podatku, zdrowotnej, ZUS i kosztach (parametry 2026: skala 12/32%, zdrowotna na ryczałcie wg progów przychodu, na liniowym 4,9% z odliczeniem). Bez ulg i wspólnego rozliczenia – przy skali z małżonkiem lub ulgą na dzieci wynik może być lepszy.`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // L4 80% czy 100%: wypłata za miesiąc z L4 – pensja minus 1/30 za każdy dzień L4 + wynagrodzenie chorobowe/zasiłek (lib L4),
  // netto: składki ZUS i zdrowotna tylko od części pensji, PIT 12% (koszty 250 zł, PIT-2 300 zł) od całości
  'l4-80-czy-100': async () => {
    const { obliczL4 } = await import('./l4');
    return (el) => {
      const przyczyny: [string, string][] = [['choroba', 'choroba (80%)'], ['ciaza', 'choroba w ciąży (100%)'], ['wypadek', 'wypadek w drodze do lub z pracy (100%)'], ['dawca', 'badania i zabieg dawcy (100%)']];
      el.innerHTML = `<h3>Ile dostaniesz za miesiąc z L4?</h3>
        <label>Pensja brutto <output data-o="b"></output><input type="range" min="4800" max="20000" step="100" value="${el.dataset.pensja ?? 7000}" data-i="b"></label>
        <label>Dni L4 w miesiącu <output data-o="d"></output><input type="range" min="1" max="30" step="1" value="${el.dataset.dni ?? 30}" data-i="d"></label>
        <label>Przyczyna<select data-i="p">${przyczyny.map(([v, n]) => `<option value="${v}">${n}</option>`).join('')}</select></label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const r2 = (n: number) => Math.round(n * 100) / 100;
      const netto = (pensja: number, l4: number) => {
        const zus = r2(pensja * 0.1371);
        const zdr = r2((pensja - zus) * 0.09); // od chorobowego i zasiłku nie ma składek ZUS ani zdrowotnej
        const pit = Math.max(0, Math.round(Math.round(pensja - zus + l4 - 250) * 0.12 - 300));
        return r2(pensja - zus + l4 - zdr - pit);
      };
      const licz = () => {
        const b = +i('b').value, d = +i('d').value, p = i('p').value as 'choroba' | 'ciaza' | 'wypadek' | 'dawca';
        o('b').textContent = zl(b); o('d').textContent = `${d} ${d === 1 ? 'dzień' : 'dni'}`;
        const l4 = obliczL4({ forma: 'uop', brutto: b, dni: d, przyczyna: p }).razem;
        const czescPensji = d >= 30 ? 0 : r2(b - r2((b / 30) * d));
        const zwykle = netto(b, 0), zL4 = netto(czescPensji, l4);
        const wiersze: [string, number, number][] = [['Zwykła wypłata na rękę', zwykle, 2], ['Wypłata z L4 na rękę', zL4, p === 'choroba' ? 1 : 0]];
        const max = Math.max(zwykle, zL4, 1);
        o('s').innerHTML = wiersze.map(([n, v, k]) => `<div class="ws-wiersz"><span class="ws-et">${n}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${k})"></i></span><b>${zl(v)}</b></div>`).join('');
        const roznica = zL4 - zwykle;
        o('werdykt').textContent = Math.abs(roznica) < 1 ? 'Tyle samo co zwykle' : roznica < 0 ? `O ${zl(-roznica)} mniej niż zwykle (${Math.round((zL4 / zwykle) * 100)}%)` : `O ${zl(roznica)} więcej niż zwykle (${Math.round((zL4 / zwykle) * 100)}%)`;
        o('opis').textContent = `L4 brutto: ${zl(l4)}. Od wynagrodzenia chorobowego i zasiłku nie płaci się składek ZUS ani zdrowotnej, tylko podatek – dlatego 80% brutto to ok. 90% zwykłej wypłaty netto. Założenia: stała pensja, PIT 12% z PIT-2, koszty 250 zł, pensja pomniejszona o 1/30 za dzień L4.`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // urlop czy ekwiwalent przy odejściu: urlop proporcjonalny (art. 155¹, 155²ᵃ – miesiąc w górę, 155³ – dzień w górę),
  // ekwiwalent = dni × pensja ÷ współczynnik (lib ekwiwalent), netto orientacyjnie, urlop u nowego pracodawcy (łącznie ≤ wymiar)
  'urlop-czy-ekwiwalent': async () => {
    const { wspolczynnik } = await import('./ekwiwalent');
    return (el) => {
      const rok = new Date().getFullYear();
      const mies = ['styczeń', 'luty', 'marzec', 'kwiecień', 'maj', 'czerwiec', 'lipiec', 'sierpień', 'wrzesień', 'październik', 'listopad', 'grudzień'];
      el.innerHTML = `<h3>Ile urlopu zostanie i ile wyniesie ekwiwalent?</h3>
        <label>Ostatni miesiąc pracy<select data-i="m">${mies.map((n, j) => `<option value="${j + 1}"${j + 1 === +(el.dataset.miesiac ?? 8) ? ' selected' : ''}>${n} ${rok}</option>`).join('')}</select></label>
        <label>Wymiar urlopu<select data-i="w"><option value="20">20 dni (staż poniżej 10 lat)</option><option value="26" selected>26 dni (staż od 10 lat)</option></select></label>
        <label>Wykorzystane w tym roku <output data-o="u"></output><input type="range" min="0" max="26" step="1" value="${el.dataset.wykorzystane ?? 10}" data-i="u"></label>
        <label>Zaległe z poprzedniego roku <output data-o="z"></output><input type="range" min="0" max="26" step="1" value="${el.dataset.zalegle ?? 2}" data-i="z"></label>
        <label>Pensja brutto <output data-o="p"></output><input type="range" min="4800" max="20000" step="100" value="${el.dataset.pensja ?? 8000}" data-i="p"></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const dni = (n: number) => `${n} ${n === 1 ? 'dzień' : 'dni'}`;
      const licz = () => {
        const m = +i('m').value, w = +i('w').value, u = +i('u').value, z = +i('z').value, p = +i('p').value;
        o('u').textContent = dni(u); o('z').textContent = dni(z); o('p').textContent = zl(p);
        const prop = Math.ceil((m / 12) * w - 1e-9);
        const zostalo = Math.max(0, prop + z - u);
        const wsp = wspolczynnik(rok);
        const godz = Math.round((p / wsp / 8) * 100) / 100; // stawka za godzinę do grosza – jak w kalkulatorze ekwiwalentu
        const brutto = Math.round(zostalo * 8 * godz * 100) / 100;
        const netto = brutto * (1 - 0.1371) * (1 - 0.09 - 0.12); // składki pracownika, zdrowotna 9%, PIT 12% – bez kosztów i kwoty wolnej (zwykle już wykorzystanych w pensji)
        const nowy = m < 12 ? Math.max(0, Math.min(Math.ceil(((12 - m) / 12) * w - 1e-9), w - Math.max(prop, u))) : 0;
        const wiersze: [string, string][] = [
          ['Urlop proporcjonalny za ten rok', dni(prop)],
          ['Do wykorzystania albo wypłaty', dni(zostalo)],
          ['Ekwiwalent brutto', zl(brutto)],
          ['Na rękę (orientacyjnie, PIT 12%)', zl(netto)],
          [m < 12 ? `Urlop u nowego pracodawcy (od ${['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'][m]})` : 'Urlop u nowego pracodawcy', m < 12 ? dni(nowy) : 'od stycznia – pełny wymiar'],
        ];
        o('lista').innerHTML = wiersze.map(([n, v]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${v}</b></div>`).join('');
        o('werdykt').textContent = zostalo ? `${dni(zostalo)} = ok. ${zl(brutto)} brutto` : u > prop + z ? 'Wykorzystano więcej, niż przysługiwało – pracodawca nie może tego potrącić' : 'Cały urlop wykorzystany';
        o('opis').textContent = `Współczynnik ${rok}: ${wsp.toLocaleString('pl-PL')} (pełny etat, stała pensja). Pracodawca może zamiast ekwiwalentu wysłać cię na ten urlop w okresie wypowiedzenia. Premie i dodatki zmienne podwyższają ekwiwalent – policzysz je w kalkulatorze ekwiwalentu.`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // układ ratalny w ZUS: odsetki narosłe do wniosku + opłata prolongacyjna (50% stawki odsetek, art. 29 ust. 4 ustawy o sus)
  // wobec spłaty w tym samym tempie bez układu (odsetki za zwłokę od malejącego długu); stawka z ostatniej stopy lombardowej NBP
  // wakacje składkowe: art. 17a–17b, 18d ustawy o sus (zwolnienie ze składek społecznych i FP od najniższej podstawy, raz w roku);
  // składki zwolnione nie są odliczane od dochodu/przychodu (art. 21 ust. 1 pkt 160 PIT), więc rośnie podatek (i zdrowotna na skali/liniowym)
  // płaca minimalna: rozporządzenie RM (2027: 4950 zł, Dz.U. 2026 poz. 1213); netto z ./wynagrodzenie; kwota wolna od potrąceń
  // (art. 87¹ KP) = płaca minimalna po składkach, zaliczce i wpłacie do PPK, proporcjonalnie do etatu
  'placa-minimalna': async () => {
    const { obliczMiesiac, placaMinimalna } = await import('./wynagrodzenie');
    return (el) => {
      el.innerHTML = `<h3>Ile dostaniesz przy płacy minimalnej?</h3>
        <label>Rok<select data-i="r"><option value="2026">2026</option><option value="2027" selected>2027</option></select></label>
        <label>Wymiar etatu<select data-i="e"><option value="1">pełny etat</option><option value="0.75">3/4 etatu</option><option value="0.5">1/2 etatu</option><option value="0.25">1/4 etatu</option></select></label>
        <label>PPK<select data-i="p"><option value="0">nie oszczędzam</option><option value="0.02">tak – wpłata 2%</option><option value="0.005">tak – obniżona wpłata 0,5%</option></select></label>
        <label>Wiek<select data-i="m"><option value="0">26 lat lub więcej</option><option value="1">poniżej 26 lat (ulga dla młodych)</option></select></label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const rok = +i('r').value, etat = +i('e').value, ppk = +i('p').value, mlodzi = i('m').value === '1';
        const brutto = Math.round(placaMinimalna(rok) * etat * 100) / 100;
        const q = obliczMiesiac({ rok, brutto, pit2: 300, ppk: ppk > 0, ppkPracownik: ppk || undefined, zwolnienie: mlodzi ? 'mlodzi' : 'brak', etat });
        const wiersze: [string, number, number][] = [['Brutto', brutto, 0], ['Na rękę', q.netto, 1], ['Koszt pracodawcy', q.kosztPracodawcy, 2]];
        const max = Math.max(...wiersze.map((w) => w[1]), 1);
        o('s').innerHTML = wiersze.map(([n, v, k]) => `<div class="ws-wiersz"><span class="ws-et">${n}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${k})"></i></span><b>${zl(v)}</b></div>`).join('');
        o('werdykt').textContent = `Na rękę ${q.netto.toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} zł`;
        o('opis').textContent = `Składki ZUS ${zl(q.spoleczne)}, zdrowotna ${zl(q.zdrowotna)}, zaliczka na PIT ${zl(q.zaliczka)}${q.ppkPracownika ? `, PPK ${zl(q.ppkPracownika)}` : ''}. Przy umowie o pracę z PIT-2. ${etat < 1 ? 'Na części etatu pracodawca nie płaci Funduszu Pracy (pensja niższa od pełnej płacy minimalnej).' : ''}`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  'etat-na-b2b': async () => {
    const { obliczUoP, progOplacalnosci, obliczB2B } = await import('./b2b');
    return (el) => {
      el.innerHTML = `<h3>Jaka faktura zastąpi Twój etat?</h3>
        <label>Pensja brutto na etacie (2027)<select data-i="b">${[6000, 8000, 10000, 12000, 15000, 20000, 25000].map((k) => `<option value="${k}"${k === 12000 ? ' selected' : ''}>${zl(k)}</option>`).join('')}</select></label>
        <label>Opodatkowanie na B2B<select data-i="f"><option value="ryczalt">ryczałt 12% (np. programista)</option><option value="liniowy">podatek liniowy 19%</option><option value="skala">skala podatkowa</option></select></label>
        <label>ZUS<select data-i="z"><option value="pelny">pełny ZUS</option><option value="pref">preferencyjny (pierwsze 2 lata)</option></select></label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const brutto = +i('b').value, forma = i('f').value as 'ryczalt' | 'liniowy' | 'skala', etap = i('z').value as 'pelny' | 'pref';
        const e = obliczUoP({ rok: 2027, brutto });
        const baza = { rok: 2027, forma, stawkaRyczaltu: 12, etap, chorobowe: true, koszty: 300, dniBezFaktury: 26 };
        const prog = progOplacalnosci(e.naReke, baza);
        const K = Math.round(e.kosztMies);
        const przyKoszcie = obliczB2B({ ...baza, faktura: K }).naRekeMies;
        const wiersze: [string, number, number][] = [['Koszt etatu dla firmy', K, 0], ['Faktura, przy której B2B = etat', prog, 1]];
        const max = Math.max(K, prog);
        o('s').innerHTML = wiersze.map(([t, v, k]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${k})"></i></span><b>${zl(v)}</b></div>`).join('');
        o('werdykt').textContent = `Minimalna faktura: ${zl(prog)} netto miesięcznie`;
        o('opis').textContent = `Na etacie dostajesz średnio ${zl(e.naRekeMies)} na rękę (z płatnym urlopem). Gdyby firma dała Ci fakturę równą kosztowi etatu (${zl(K)}), na B2B zostałoby ${zl(przyKoszcie)} – ${przyKoszcie >= e.naRekeMies ? `o ${zl(przyKoszcie - e.naRekeMies)} więcej` : `o ${zl(e.naRekeMies - przyKoszcie)} mniej`}. Założenia: 26 dni urlopu bez faktury, księgowość i koszty 300 zł, dobrowolna chorobowa.${forma !== 'skala' ? ' Ryczałt i liniowy nie przysługują przy pracy dla byłego pracodawcy (patrz niżej).' : ''}`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  'praca-na-emeryturze': async () => {
    const { obliczRok } = await import('./wynagrodzenie');
    const { podatekSkala, pit } = await import('./ikze');
    const { nettoEmerytury } = await import('./emerytura');
    return (el) => {
      // progi z art. 104 ust. 7–8 ustawy o FUS od 1.12.2026 do 28.02.2027 (przeciętne wynagrodzenie III kw. 2026: 9317,01 zł)
      const P70 = 6522, P130 = 12112.2, MAX = 989.41;
      el.innerHTML = `<h3>Ile dostaniesz, pracując na emeryturze?</h3>
        <label>Emerytura brutto<select data-i="e">${[1978.49, 2500, 3000, 3500, 4000, 5000, 6000].map((k) => `<option value="${k}"${k === 3500 ? ' selected' : ''}>${zl(k)}</option>`).join('')}</select></label>
        <label>Pensja brutto (umowa o pracę, 2027)<select data-i="b">${[3000, 4950, 6000, 7000, 8000, 10000, 13000].map((k) => `<option value="${k}"${k === 4950 ? ' selected' : ''}>${zl(k)}</option>`).join('')}</select></label>
        <label>Wiek<select data-i="w"><option value="1">kobieta 60+ / mężczyzna 65+</option><option value="0">przed wiekiem emerytalnym (wcześniejsza emerytura, renta)</option></select></label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const p = pit(2027);
      const licz = () => {
        const em0 = +i('e').value, b = +i('b').value, wiek = i('w').value === '1';
        let em = em0, info = 'Po osiągnięciu wieku emerytalnego możesz zarabiać bez limitu – emerytura się nie zmienia.';
        if (!wiek) {
          if (b > P130) { em = 0; info = `Pensja przekracza 130% przeciętnego wynagrodzenia (${zl(P130)}) – ZUS zawiesza świadczenie.`; }
          else if (b > P70) { const z = Math.min(b - P70, MAX); em = Math.round((em0 - z) * 100) / 100; info = `Pensja przekracza 70% przeciętnego wynagrodzenia (${zl(P70)}) – ZUS zmniejsza świadczenie o ${zl(z)} (najwyżej ${zl(MAX)}).`; }
          else info = `Pensja nie przekracza 70% przeciętnego wynagrodzenia (${zl(P70)}) – świadczenie bez zmian.`;
        }
        const r = obliczRok({ rok: 2027, brutto: b, pit2: 0, bezFp: wiek });
        const nE = em > 0 ? nettoEmerytury(em) : 0, nP = r.miesiace[0].netto;
        const zalE = em > 0 ? 12 * Math.max(0, Math.round(Math.round(em) * 0.12 - 300)) : 0;
        const d = Math.round(em * 12 + r.pit37.dochod), pod = Math.round(podatekSkala(d, p));
        const roznica = zalE + r.suma.zaliczka - pod;
        const wiersze: [string, number, number][] = [['Emerytura na rękę', nE, 0], ['Pensja na rękę', nP, 1], ['Razem miesięcznie', nE + nP, 2]];
        const max = Math.max(nE + nP, 1);
        o('s').innerHTML = wiersze.map(([t, v, k]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${k})"></i></span><b>${zl(v)}</b></div>`).join('');
        o('werdykt').textContent = `Razem ${zl(nE + nP)} na rękę miesięcznie`;
        o('opis').textContent = `${info} ${Math.abs(roznica) < 10 ? 'W zeznaniu rozliczysz się prawie na zero.' : roznica > 0 ? `W zeznaniu odzyskasz ok. ${zl(roznica)}.` : `W zeznaniu dopłacisz ok. ${zl(-roznica)} – razem przekroczysz próg 120 000 zł.`} PIT-2 złożony w ZUS, u pracodawcy bez PIT-2.${!wiek ? ' Progi od 1.12.2026 do 28.02.2027.' : ''}`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  'zwrot-podatku': async () => {
    const { obliczRok } = await import('./wynagrodzenie');
    const { podatekSkala, pit } = await import('./ikze');
    return (el) => {
      const kw = [3000, 4806, 6000, 7000, 8000, 10000, 12000];
      el.innerHTML = `<h3>Ile wyniesie Twój zwrot podatku za 2026 rok?</h3>
        <label>Pensja brutto miesięcznie w 2026 r. (umowa o pracę)<select data-i="b">${kw.map((k) => `<option value="${k}"${k === 6000 ? ' selected' : ''}>${zl(k)}</option>`).join('')}</select></label>
        <label>Czy pracodawca miał Twój PIT-2?<select data-i="p"><option value="1">tak</option><option value="0">nie</option></select></label>
        <label>Rozliczenie<select data-i="w"><option value="0">samodzielnie</option><option value="1">z małżonkiem bez dochodów</option></select></label>
        <label>Dzieci<select data-i="d">${[0, 1, 2, 3, 4].map((k) => `<option value="${k}"${k === 1 ? ' selected' : ''}>${k}</option>`).join('')}</select></label>
        <label>Wpłata na IKZE w 2026 r.<select data-i="i"><option value="0">brak</option><option value="3000">3000 zł</option><option value="6000">6000 zł</option><option value="11304">11 304 zł (limit)</option></select></label>
        <label>Ulga na internet (760 zł)<select data-i="n"><option value="0">nie</option><option value="1">tak</option></select></label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const p = pit(2026);
      const T = (d: number) => Math.round(podatekSkala(Math.round(Math.max(0, d)), p));
      const licz = () => {
        const brutto = +i('b').value, pit2 = i('p').value === '1', wsp = i('w').value === '1', n = +i('d').value;
        const r = obliczRok({ rok: 2026, brutto, pit2: pit2 ? 300 : 0 });
        const zal = r.suma.zaliczka, d0 = r.pit37.dochod;
        const d = Math.max(0, d0 - +i('i').value - (i('n').value === '1' ? 760 : 0));
        const podatek = wsp ? 2 * T(d / 2) : T(d);
        let ulga = 0;
        for (let k = 1; k <= n; k++) ulga += k <= 2 ? 1112.04 : k === 3 ? 2000.04 : 2700;
        if (n === 1 && d0 > 112000) ulga = 0;
        const odl = Math.min(ulga, podatek);
        const ponad = Math.min(ulga - odl, r.suma.spoleczne + r.suma.zdrowotna);
        const nalezny = podatek - odl;
        const wynik = Math.round((zal - nalezny + ponad) * 100) / 100;
        const wiersze: [string, number, number][] = [['Zaliczki pobrane przez pracodawcę', zal, 0], ['Podatek należny po ulgach', nalezny, 1], ['Zwrot ulgi na dzieci ponad podatek', ponad, 2]];
        const max = Math.max(zal, nalezny, ponad, 1);
        o('s').innerHTML = wiersze.map(([t, v, k]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${k})"></i></span><b>${zl(v)}</b></div>`).join('');
        o('werdykt').textContent = Math.abs(wynik) < 10 ? 'Rozliczenie prawie na zero' : wynik > 0 ? `Zwrot: ${zl(wynik)}` : `Dopłata: ${zl(-wynik)}`;
        o('opis').textContent = `Dochód ${zl(d0)}${d < d0 ? `, po odliczeniach ${zl(d)}` : ''}. Szacunek dla jednej umowy o pracę przez cały rok; bez innych dochodów i ulg. Zwrot przy zeznaniu złożonym przez internet – do 45 dni (najwcześniej licząc od 15 lutego).`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  'ulga-na-dzieci': async () => {
    const { obliczRok } = await import('./wynagrodzenie');
    return (el) => {
      const p1 = [3000, 4806, 6000, 8000, 10000, 12000, 15000], p2 = [0, 3000, 4806, 6000, 8000, 10000];
      el.innerHTML = `<h3>Ile dostaniesz z ulgi na dzieci za 2026 rok?</h3>
        <label>Liczba dzieci<select data-i="n">${[1, 2, 3, 4, 5].map((k) => `<option value="${k}"${k === 2 ? ' selected' : ''}>${k}</option>`).join('')}</select></label>
        <label>Sytuacja<select data-i="s"><option value="m">małżeństwo przez cały rok</option><option value="j">samotny rodzic</option></select></label>
        <label>Pensja brutto – rodzic 1 (umowa o pracę, miesięcznie)<select data-i="a">${p1.map((k) => `<option value="${k}"${k === 6000 ? ' selected' : ''}>${zl(k)}</option>`).join('')}</select></label>
        <label data-o="l2">Pensja brutto – rodzic 2<select data-i="b">${p2.map((k) => `<option value="${k}"${k === 4806 ? ' selected' : ''}>${k ? zl(k) : 'nie pracuje'}</option>`).join('')}</select></label>
        <div class="wz-slupki" data-o="w"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const dane = (b: number) => { if (b <= 0) return { pod: 0, doch: 0, skl: 0 }; const r = obliczRok({ rok: 2026, brutto: b, pit2: 300 }); return { pod: r.pit37.podatek, doch: r.pit37.dochod, skl: r.suma.spoleczne + r.suma.zdrowotna }; };
      const licz = () => {
        const n = +i('n').value, sam = i('s').value === 'j';
        o('l2').hidden = sam;
        const A = dane(+i('a').value), B = sam ? dane(0) : dane(+i('b').value);
        let ulga = 0;
        for (let k = 1; k <= n; k++) ulga += k <= 2 ? 1112.04 : k === 3 ? 2000.04 : 2700;
        ulga = Math.round(ulga * 100) / 100;
        const doch = A.doch + B.doch;
        const brak = n === 1 && doch > 112000;
        const nalezna = brak ? 0 : ulga;
        const odl = Math.min(nalezna, A.pod + B.pod);
        const zwrot = Math.round(Math.min(nalezna - odl, A.skl + B.skl) * 100) / 100;
        const wiersze: [string, number, number][] = [['Ulga należna', nalezna, 0], ['Odliczona od podatku', odl, 1], ['Zwrot ponad podatek', zwrot, 2]];
        const max = Math.max(ulga, 1);
        o('w').innerHTML = wiersze.map(([t, v, k]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${k})"></i></span><b>${zl(v)}</b></div>`).join('');
        o('werdykt').textContent = brak ? 'Przy jednym dziecku ulga nie przysługuje' : `Zyskasz ${zl(odl + zwrot)}`;
        o('opis').textContent = brak
          ? `Łączny dochód ${zl(doch)} przekracza limit 112 000 zł (przy jednym dziecku). Przy dwojgu i więcej dzieci limitu nie ma.`
          : `Dochód ${sam ? '' : 'małżonków '}${zl(doch)}, podatek ${zl(A.pod + B.pod)}. ${zwrot > 0 ? `Część ulgi, której nie da się odliczyć, urząd zwróci – najwyżej do sumy składek ZUS i zdrowotnej (${zl(A.skl + B.skl)}).` : 'Cała ulga mieści się w podatku.'} Pełne lata, umowa o pracę z PIT-2, bez innych ulg.`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  'zerowy-pit': async () => {
    const { obliczRok, MIESIACE_W } = await import('./wynagrodzenie');
    return (el) => {
      const kwoty = [4950, 6000, 7000, 8000, 9000, 10000, 12000, 15000];
      el.innerHTML = `<h3>Ile zyskasz na zerowym PIT w 2027 roku?</h3>
        <label>Pensja brutto miesięcznie (umowa o pracę, przez cały rok)<select data-i="b">${kwoty.map((k) => `<option value="${k}"${k === 7000 ? ' selected' : ''}>${zl(k)}</option>`).join('')}</select></label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const brutto = +i('b').value;
        const u = obliczRok({ rok: 2027, brutto, pit2: 300, zwolnienie: 'mlodzi' });
        const n = obliczRok({ rok: 2027, brutto, pit2: 300 });
        const wiersze: [string, number, number][] = [['Na rękę bez ulgi', n.miesiace[0].netto, 0], ['Na rękę z ulgą', u.miesiace[0].netto, 1], ['Podatek za rok bez ulgi', n.pit37.podatek, 0], ['Podatek za rok z ulgą', u.pit37.podatek, 1]];
        const m1 = Math.max(wiersze[0][1], wiersze[1][1]), m2 = Math.max(wiersze[2][1], wiersze[3][1], 1);
        o('s').innerHTML = wiersze.map(([t, v, k], j) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((v / (j < 2 ? m1 : m2)) * 100).toFixed(1)}%;--k:var(--w${k})"></i></span><b>${zl(v)}</b></div>`).join('');
        const zysk = n.pit37.podatek - u.pit37.podatek;
        o('werdykt').textContent = `${zl(zysk)} mniej podatku w roku`;
        const koniec = u.miesiace.findIndex((q) => q.zwolniony < q.brutto);
        o('opis').textContent = koniec < 0
          ? `Cała pensja (${zl(brutto * 12)} rocznie) mieści się w limicie 85 528 zł – przez cały rok bez zaliczek na podatek. Składki ZUS i zdrowotna bez zmian.`
          : `Limit 85 528 zł wyczerpie się ${MIESIACE_W[koniec].startsWith('w') ? 'we' : 'w'} ${MIESIACE_W[koniec]} – od tego momentu pracodawca pobiera zaliczki${u.pit37.roznica > 0 ? `, ale w zeznaniu odzyskasz ${zl(u.pit37.roznica)}, bo kwota wolna działa też po wyczerpaniu ulgi` : ''}. Tak samo działają ulgi dla rodziców 4+, powracających z zagranicy i seniorów.`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  'koszt-pracownika': async () => {
    const { obliczRok } = await import('./wynagrodzenie');
    const { obliczZlecenie } = await import('./zlecenie');
    return (el) => {
      const kwoty = [4950, 6000, 7000, 8000, 10000, 12000, 15000, 20000];
      el.innerHTML = `<h3>Ile kosztuje pracownik w 2027 roku?</h3>
        <label>Wynagrodzenie brutto miesięcznie<select data-i="b">${kwoty.map((k) => `<option value="${k}"${k === 8000 ? ' selected' : ''}>${zl(k)}</option>`).join('')}</select></label>
        <label>PPK (przy umowie o pracę)<select data-i="p"><option value="0">pracownik nie oszczędza</option><option value="1">pracownik w PPK (pracodawca dopłaca 1,5%)</option></select></label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const brutto = +i('b').value, ppk = i('p').value === '1';
        const e = obliczRok({ rok: 2027, brutto, pit2: 300, ppk }).miesiace[0];
        const z = obliczZlecenie({ rok: 2027, brutto, sytuacja: 'brak', chorobowe: true, pit2: 300 });
        const ze = obliczZlecenie({ rok: 2027, brutto, sytuacja: 'etat', pit2: 0 });
        const zs = obliczZlecenie({ rok: 2027, brutto, sytuacja: 'student' });
        const wiersze: [string, number, number, number][] = [
          ['Umowa o pracę', e.kosztPracodawcy, e.netto, 0],
          ['Zlecenie – jedyna umowa', z.kosztZleceniodawcy, z.netto, 1],
          ['Zlecenie – osoba z etatem gdzie indziej', ze.kosztZleceniodawcy, ze.netto, 2],
          ['Zlecenie – student do 26 lat', zs.kosztZleceniodawcy, zs.netto, 3],
        ];
        const max = Math.max(...wiersze.map((w) => w[1]));
        o('s').innerHTML = wiersze.map(([n, v, netto, k]) => `<div class="ws-wiersz"><span class="ws-et">${n}<br><small>na rękę ${zl(netto)}</small></span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${k})"></i></span><b>${zl(v)}</b></div>`).join('');
        o('werdykt').textContent = `Etat: ${zl(e.kosztPracodawcy)} miesięcznie, ${zl(e.kosztPracodawcy * 12)} rocznie`;
        o('opis').textContent = `Składki pracodawcy na etacie: ${zl(e.kosztPracodawcy - brutto)} (${((e.kosztPracodawcy / brutto - 1) * 100).toLocaleString('pl-PL', { maximumFractionDigits: 2 })}% pensji)${ppk ? ', w tym PPK' : ''}. Wypadkowa 1,67% (firmy do 9 osób). Zlecenie bez PPK, z dobrowolną chorobową; kwoty na rękę z PIT-2 (przy zleceniu obok etatu – bez PIT-2).`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  'stala-czy-zmienna': async () => {
    const { oblicz, WSKAZNIKI, DOMYSLNE } = await import('./hipoteczny');
    return (el) => {
      const P = WSKAZNIKI.polstr1m.wartosc, M = DOMYSLNE.marza, S = DOMYSLNE.stala;
      const proc = (n: number) => `${n.toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;
      const scen: [number, string][] = [[-1.5, 'spadnie o 1,5 pkt proc.'], [-1, 'spadnie o 1 pkt proc.'], [0, 'zostanie bez zmian'], [0.5, 'wzrośnie o 0,5 pkt proc.'], [1, 'wzrośnie o 1 pkt proc.'], [2, 'wzrośnie o 2 pkt proc.'], [3, 'wzrośnie o 3 pkt proc.']];
      el.innerHTML = `<h3>Stała czy zmienna – co wyjdzie taniej przez 5 lat?</h3>
        <label>Kwota kredytu<select data-i="k">${[300000, 400000, 500000, 600000, 800000].map((k) => `<option value="${k}"${k === 500000 ? ' selected' : ''}>${zl(k)}</option>`).join('')}</select></label>
        <label>Okres spłaty<select data-i="l"><option value="20">20 lat</option><option value="25" selected>25 lat</option><option value="30">30 lat</option></select></label>
        <label>POLSTR przez najbliższe 5 lat średnio…<select data-i="s">${scen.map(([v, t]) => `<option value="${v}"${v === 0 ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const ods60 = (h: { odsetki: number }[]) => h.slice(0, 60).reduce((a, q) => a + q.odsetki, 0);
      const licz = () => {
        const kwota = +i('k').value, lata = +i('l').value, s = +i('s').value;
        const st = oblicz({ kwota, lata, raty: 'rowne', typ: 'stale', wskaznik: P, marza: M, stala: S, okresStaly: 5 });
        const zm = oblicz({ kwota, lata, raty: 'rowne', typ: 'zmienne', wskaznik: P, marza: M, szok: s });
        const oS = ods60(st.harmonogram), oZ = ods60(zm.harmonogram);
        const wiersze: [string, number, number][] = [[`Rata – stała ${proc(S)}`, st.harmonogram[0].rata, 0], [`Rata – zmienna ${proc(Math.max(0, P + M + s))}`, zm.harmonogram[0].rata, 1], ['Odsetki przez 5 lat – stała', oS, 0], ['Odsetki przez 5 lat – zmienna', oZ, 1]];
        const max1 = Math.max(wiersze[0][1], wiersze[1][1]), max2 = Math.max(oS, oZ);
        o('s').innerHTML = wiersze.map(([n, v, k], j) => `<div class="ws-wiersz"><span class="ws-et">${n}</span><span class="ws-pasek"><i style="--w:${((v / (j < 2 ? max1 : max2)) * 100).toFixed(1)}%;--k:var(--w${k})"></i></span><b>${zl(v)}</b></div>`).join('');
        const r = Math.round(Math.abs(oS - oZ));
        o('werdykt').textContent = r < 500 ? 'Wychodzi praktycznie tak samo' : oZ < oS ? `Zmienna taniej o ${zl(r)} przez 5 lat` : `Stała taniej o ${zl(r)} przez 5 lat`;
        o('opis').textContent = `Zmienna: POLSTR 1M ${proc(P)} (${WSKAZNIKI.polstr1m.data.split('-').reverse().join('.')}) + marża ${proc(M)}; stała ${proc(S)} na 5 lat. Raty równe. Stała opłaca się, jeśli POLSTR przez 5 lat będzie średnio wyższy o ok. ${(S - P - M).toLocaleString('pl-PL', { maximumFractionDigits: 2 })} pkt proc. niż dziś. Po 5 latach bank zaproponuje nową stopę stałą albo przejdziesz na zmienną.`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  'drugi-prog': async () => {
    const { obliczRok, MIESIACE, MIESIACE_OD } = await import('./wynagrodzenie');
    const { podatekSkala, pit } = await import('./ikze');
    return (el) => {
      const kwoty = [10000, 11000, 12000, 13000, 14000, 15000, 16000, 18000, 20000, 22000, 25000, 30000];
      el.innerHTML = `<h3>Kiedy wpadniesz w drugi próg w 2027 roku?</h3>
        <label>Pensja brutto miesięcznie (umowa o pracę)<select data-i="b">${kwoty.map((k) => `<option value="${k}"${k === 15000 ? ' selected' : ''}>${zl(k)}</option>`).join('')}</select></label>
        <label>Rozliczenie<select data-i="w"><option value="0">samodzielnie</option><option value="1">wspólnie z małżonkiem bez dochodów</option></select></label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const p = pit(2027);
      // zawetowana ustawa (druk 3293): 12% do 130 000 zł, 24% do 150 000 zł, 32% powyżej
      const reforma = (d: number) => Math.round(d <= 130000 ? Math.max(0, d * 0.12 - 3600) : d <= 150000 ? 12000 + (d - 130000) * 0.24 : 16800 + (d - 150000) * 0.32);
      const licz = () => {
        const brutto = +i('b').value, wsp = i('w').value === '1';
        const r = obliczRok({ rok: 2027, brutto, pit2: 300, wspolne: wsp ? 'bezDochodow' : 'brak' });
        const sam = wsp ? obliczRok({ rok: 2027, brutto, pit2: 300 }) : r;
        const max = Math.max(...r.miesiace.map((q) => q.netto), 1);
        o('s').innerHTML = r.miesiace.map((q, m) => `<div class="ws-wiersz"><span class="ws-et">${MIESIACE[m]}</span><span class="ws-pasek"><i style="--w:${((q.netto / max) * 100).toFixed(1)}%;--k:var(--w${sam.miesiacProgu >= 0 && m >= sam.miesiacProgu && !wsp ? 1 : 0})"></i></span><b>${zl(q.netto)}</b></div>`).join('');
        const d = r.pit37.dochod, podatek = Math.round(podatekSkala(d, p));
        const wspolny = 2 * Math.round(podatekSkala(Math.round(d / 2), p));
        const spadek = sam.miesiacProgu >= 0 ? Math.round(sam.miesiace[0].netto - sam.miesiace[11].netto) : 0;
        if (wsp) {
          o('werdykt').textContent = `Zaliczki 12% przez cały rok, a w zeznaniu ${zl(podatek - wspolny)} mniej podatku`;
          o('opis').textContent = `Dochód ${zl(d)}: samodzielnie podatek ${zl(podatek)}, we wspólnym rozliczeniu z małżonkiem bez dochodów – ${zl(wspolny)}. Pensja na rękę nie spada pod koniec roku, bo po złożeniu oświadczenia pracodawca pobiera zaliczki według 12% (art. 32 ust. 3 ustawy o PIT).`;
        } else if (sam.miesiacProgu < 0) {
          o('werdykt').textContent = 'W 2027 r. nie przekroczysz progu';
          o('opis').textContent = `Dochód ${zl(d)} – mniej niż 120 000 zł. Cały podatek liczony według 12%: ${zl(podatek)} rocznie.`;
        } else {
          o('werdykt').textContent = `Od ${MIESIACE_OD[sam.miesiacProgu]} dostaniesz do ${zl(spadek)} mniej na rękę`;
          o('opis').textContent = `Dochód ${zl(d)}, z tego ${zl(d - 120000)} ponad próg – podatek ${zl(podatek)} rocznie. Gdyby weszła zawetowana reforma (24% od 130 000 do 150 000 zł), podatek byłby niższy o ${zl(podatek - reforma(d))}.`;
        }
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  'wakacje-skladkowe': async () => {
    const { obliczZus } = await import('./skladki-zus');
    return (el) => {
      const rok0 = +(el.dataset.rok ?? 2027);
      el.innerHTML = `<h3>Ile naprawdę zyskasz na wakacjach składkowych?</h3>
        <label>Rok<select data-i="r"><option value="2026"${rok0 === 2026 ? ' selected' : ''}>2026</option><option value="2027"${rok0 === 2027 ? ' selected' : ''}>2027</option></select></label>
        <label>Twój ZUS<select data-i="e"><option value="pelny">pełny ZUS</option><option value="pref">preferencyjny</option></select></label>
        <label>Dobrowolna chorobowa<select data-i="c"><option value="1">tak</option><option value="0">nie</option></select></label>
        <label>Opodatkowanie<select data-i="f"><option value="r12">ryczałt 12%</option><option value="r8.5">ryczałt 8,5%</option><option value="r15">ryczałt 15%</option><option value="liniowy">podatek liniowy 19%</option><option value="s12">skala – próg 12%</option><option value="s32">skala – próg 32%</option></select></label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const rok = +i('r').value, etap = i('e').value as 'pelny' | 'pref', chor = i('c').value === '1', f = i('f').value;
        const t = obliczZus({ rok, etap, forma: 'skala', dochod: 0, chorobowe: chor }).typowy;
        const S = t.spoleczne, F = t.fp, zus = Math.round((S + F) * 100) / 100;
        let zdr = 0, pod = 0;
        if (f.startsWith('r')) pod = S * parseFloat(f.slice(1)) / 100;
        else if (f === 'liniowy') { zdr = 0.049 * S; pod = 0.19 * (S + F - zdr); }
        else { zdr = 0.09 * (S + F); pod = (f === 's32' ? 0.32 : 0.12) * (S + F); }
        const zysk = zus - pod - zdr;
        const wiersze: [string, number, number][] = [['Niższe składki ZUS', zus, 1], ['Wyższy podatek', pod, 2], ['Wyższa składka zdrowotna', zdr, 0]];
        const max = Math.max(...wiersze.map((w) => w[1]), 1);
        o('s').innerHTML = wiersze.map(([n, v, k]) => `<div class="ws-wiersz"><span class="ws-et">${n}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${k})"></i></span><b>${zl(v)}</b></div>`).join('');
        o('werdykt').textContent = `Realnie zyskujesz ok. ${zl(zysk)}`;
        o('opis').textContent = `Składki za miesiąc wakacji (${zl(zus)}) płaci budżet państwa i liczą się do emerytury. Nie odliczysz ich jednak od ${f.startsWith('r') ? 'przychodu' : 'dochodu'}, więc podatek${f.startsWith('r') ? '' : ' i składka zdrowotna'} trochę rosną. Szacunek dla jednego miesiąca.`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  'zus-raty': async () => {
    const stopy = (await import('../data/stopy-nbp.json')).default as { zmiany: { od: string; lomb: number }[] };
    const lomb = [...stopy.zmiany].sort((a, b) => a.od.localeCompare(b.od)).at(-1)!.lomb;
    const odsetki = Math.round((2 * lomb + 2) * 100) / 100; // art. 56 Ordynacji: 200% lombardowej + 2 pp.
    return (el) => {
      el.innerHTML = `<h3>Układ ratalny w ZUS – ile kosztuje?</h3>
        <label>Zaległe składki <output data-o="d"></output><input type="range" min="500" max="100000" step="500" value="${el.dataset.dlug ?? 12000}" data-i="d"></label>
        <label>Od ilu miesięcy zalegasz (średnio) <output data-o="m"></output><input type="range" min="0" max="36" step="1" value="${el.dataset.miesiecy ?? 4}" data-i="m"></label>
        <label>Liczba rat <output data-o="n"></output><input type="range" min="2" max="60" step="1" value="${el.dataset.raty ?? 24}" data-i="n"></label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const proc = (v: number) => `${v.toLocaleString('pl-PL', { maximumFractionDigits: 2 })}%`;
      const licz = () => {
        const d = +i('d').value, m = +i('m').value, n = +i('n').value;
        o('d').textContent = zl(d); o('m').textContent = `${m} mies.`; o('n').textContent = String(n);
        const doWniosku = d * (odsetki / 100) * (m / 12);
        const rata = d / n;
        let prolong = 0, bez = 0;
        for (let k = 1; k <= n; k++) { prolong += rata * (odsetki / 200) * (k / 12); bez += rata * (odsetki / 100) * (k / 12); }
        const wiersze: [string, number, number][] = [['Odsetki narosłe do dnia wniosku', doWniosku, 1], ['Opłata prolongacyjna w układzie', prolong, 0], ['Odsetki przy tej samej spłacie bez układu', bez, 2]];
        const max = Math.max(...wiersze.map((w) => w[1]), 1);
        o('s').innerHTML = wiersze.map(([nz, v, k]) => `<div class="ws-wiersz"><span class="ws-et">${nz}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${k})"></i></span><b>${zl(v)}</b></div>`).join('');
        o('werdykt').textContent = `Rata ok. ${zl(rata + (doWniosku + prolong) / n)} miesięcznie`;
        o('opis').textContent = `Odsetki za zwłokę ${proc(odsetki)} rocznie, opłata prolongacyjna ${proc(odsetki / 2)}. Od dnia po złożeniu wniosku ZUS nie nalicza odsetek od składek objętych układem. Rata zawiera też odsetki sprzed wniosku i opłatę – w umowie ZUS rozkłada je po swojemu. Szacunek: raty co miesiąc od miesiąca po wniosku.`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // koniec umowy o pracę: okres wypowiedzenia (art. 36 KP), odprawa (art. 8 ustawy o zwolnieniach grupowych),
  // zasiłek dla bezrobotnych (ustawa o rynku pracy – kwoty od 1.06.2026, po własnym wypowiedzeniu brak – art. 219, po porozumieniu 90 dni – art. 220)
  'koniec-umowy': async () => {
    const { placaMinimalna } = await import('./ppk');
    return (el) => {
      const sposoby: [string, string][] = [['wygasa', 'umowa wygasa w terminie'], ['pracodawca', 'wypowiada pracodawca'], ['porozumienie-firma', 'porozumienie – przyczyny firmy'], ['pracownik', 'wypowiada pracownik'], ['porozumienie', 'porozumienie – inne przyczyny']];
      el.innerHTML = `<h3>Kończy się umowa – co ci przysługuje?</h3>
        <label>Jak kończy się umowa<select data-i="s">${sposoby.map(([v, n]) => `<option value="${v}"${v === (el.dataset.sposob ?? 'pracodawca') ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
        <label>Staż u tego pracodawcy <output data-o="u"></output><input type="range" min="1" max="180" step="1" value="${el.dataset.staz ?? 30}" data-i="u"></label>
        <label>Pensja brutto <output data-o="p"></output><input type="range" min="4800" max="20000" step="100" value="${el.dataset.pensja ?? 7000}" data-i="p"></label>
        <label>Firma zatrudnia co najmniej 20 osób<select data-i="f"><option value="1">tak</option><option value="0">nie</option></select></label>
        <label>Twój staż pracy łącznie<select data-i="z"><option value="1" selected>poniżej 20 lat</option><option value="1.2">co najmniej 20 lat</option></select></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const okres = (m: number) => `${m >= 12 ? `${Math.floor(m / 12)} ${Math.floor(m / 12) === 1 ? 'rok' : Math.floor(m / 12) < 5 ? 'lata' : 'lat'}` : ''}${m >= 12 && m % 12 ? ' ' : ''}${m % 12 ? `${m % 12} mies.` : ''}`;
      const licz = () => {
        const s = i('s').value, m = +i('u').value, p = +i('p').value, duza = i('f').value === '1', z = +i('z').value;
        o('u').textContent = okres(m); o('p').textContent = zl(p);
        const wyp = m < 6 ? '2 tygodnie' : m < 36 ? '1 miesiąc' : '3 miesiące';
        const zFirmy = s === 'pracodawca' || s === 'porozumienie-firma';
        const pm = placaMinimalna(new Date().getFullYear());
        const odprawa = zFirmy && duza ? Math.min(p * (m < 24 ? 1 : m <= 96 ? 2 : 3), 15 * pm) : 0;
        const zas1 = Math.round(1783.9 * z * 100) / 100, zas2 = Math.round(1400.9 * z * 100) / 100;
        const karencja = s === 'porozumienie';
        const wiersze: [string, string, number][] = [
          ['Okres wypowiedzenia', s === 'wygasa' ? 'brak – koniec w terminie' : s.startsWith('porozumienie') ? 'brak – data z porozumienia' : wyp, 0],
          ['Odprawa', odprawa ? zl(odprawa) : '0 zł', 2],
          ['Zasiłek dla bezrobotnych', s === 'pracownik' ? 'nie przysługuje' : karencja ? 'po 90 dniach od rejestracji' : 'od dnia rejestracji', 1],
          ...(s === 'pracownik' ? [] : [['Zasiłek – pierwsze 90 dni', `${zas1.toLocaleString('pl-PL', { minimumFractionDigits: 2 })} zł brutto/mies.`, 1],
          ['Zasiłek – później', `${zas2.toLocaleString('pl-PL', { minimumFractionDigits: 2 })} zł brutto/mies.`, 1]] as [string, string, number][]),
        ];
        o('lista').innerHTML = wiersze.map(([n, v]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${v}</b></div>`).join('');
        o('werdykt').textContent = odprawa ? `Odprawa: ${zl(odprawa)}` : zFirmy && !duza ? 'Bez odprawy – firma poniżej 20 osób' : 'Bez odprawy';
        o('opis').textContent = `${s === 'wygasa' ? 'Gdy umowa po prostu wygasa, odprawa nie przysługuje. ' : ''}Odprawa: 1, 2 albo 3 pensje (staż do 2 lat, 2–8 lat, ponad 8 lat), najwyżej 15 płac minimalnych (${zl(15 * pm)}). Zasiłek: jeśli w ostatnich 18 miesiącach przepracowano co najmniej 365 dni z co najmniej płacą minimalną; kwoty od 1 czerwca 2026 r.`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // delegacja zagraniczna – szybka kalkulacja należności (lib kalkulatora diety zagranicznej), kurs NBP pobierany na żywo
  'delegacja-zagraniczna': async () => {
    const { obliczDieteZagraniczna, KRAJE } = await import('./dieta-zagraniczna');
    return (el) => {
      const kraje = [...KRAJE].sort((a, b) => a.nazwa.localeCompare(b.nazwa, 'pl'));
      const domyslny = el.dataset.kraj ?? 'niemcy';
      el.innerHTML = `<h3>Ile należy się za delegację zagraniczną?</h3>
        <label>Państwo<select data-i="k">${kraje.map((k) => `<option value="${k.id}"${k.id === domyslny ? ' selected' : ''}>${k.nazwa}</option>`).join('')}</select></label>
        <label>Pełne doby za granicą <output data-o="d"></output><input type="range" min="0" max="14" step="1" value="${el.dataset.doby ?? 2}" data-i="d"></label>
        <label>Plus godziny <output data-o="g"></output><input type="range" min="0" max="23" step="1" value="${el.dataset.godziny ?? 13}" data-i="g"></label>
        <label>Zapewnione śniadania <output data-o="s"></output><input type="range" min="0" max="14" step="1" value="${el.dataset.sniadania ?? 2}" data-i="s"></label>
        <label>Zapewnione obiady i kolacje <output data-o="o"></output><input type="range" min="0" max="28" step="1" value="${el.dataset.obiady ?? 2}" data-i="o"></label>
        <label>Nocleg<select data-i="n"><option value="rachunek">hotel z rachunkiem (zwrot do limitu)</option><option value="ryczalt">bez rachunku (ryczałt 25% limitu)</option><option value="zapewniony">zapewniony przez firmę</option></select></label>
        <label>Podróż<select data-i="t"><option value="0">samolot, pociąg albo autobus</option><option value="1">samochodem</option></select></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const kursy = new Map<string, Promise<number | null>>();
      const kurs = (w: string) => {
        if (!kursy.has(w)) kursy.set(w, fetch(`https://api.nbp.pl/api/exchangerates/rates/a/${w.toLowerCase()}/?format=json`).then((r) => (r.ok ? r.json() : null)).then((j) => j?.rates?.[0]?.mid ?? null).catch(() => null));
        return kursy.get(w)!;
      };
      const kw = (n: number, w: string) => `${n.toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${w}`;
      const godz = (n: number) => `${n} ${n === 1 ? 'godzina' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'godziny' : 'godzin'}`;
      let nr = 0;
      const licz = async () => {
        const id = i('k').value, d = +i('d').value, g = +i('g').value, s = +i('s').value, ob = +i('o').value;
        o('d').textContent = String(d); o('g').textContent = godz(g); o('s').textContent = String(s); o('o').textContent = String(ob);
        const k = KRAJE.find((x) => x.id === id)!;
        const start = new Date(Date.UTC(2026, 11, 7, 8, 0));
        const koniec = new Date(start.getTime() + (d * 24 + Math.max(g, d === 0 ? 1 : 0)) * 3600e3);
        const f = (x: Date) => x.toISOString().slice(0, 16);
        const noce = d; // noc po każdej pełnej dobie
        const nocleg = i('n').value as 'rachunek' | 'ryczalt' | 'zapewniony';
        const w = obliczDieteZagraniczna({
          granica: f(start), powrotGranica: f(koniec), samochod: i('t').value === '1',
          etapy: [{ kraj: id, sniadania: s, obiady: ob, nocleg, noce, rachunek: k.limit * noce }],
        });
        const e = w.etapy[0];
        if (!e) { o('lista').innerHTML = ''; o('werdykt').textContent = w.blad ?? ''; o('opis').textContent = ''; return; }
        const max = Math.max(...e.pozycje.map((p) => Math.abs(p.kwota)), 1);
        o('lista').innerHTML = e.pozycje.map((p, j) => `<div class="ws-wiersz"><span class="ws-et">${p.nazwa}</span><span class="ws-pasek"><i style="--w:${((Math.abs(p.kwota) / max) * 100).toFixed(1)}%;--k:var(--w${p.kwota < 0 ? 1 : j === 0 ? 0 : 2})"></i></span><b>${kw(p.kwota, k.waluta)}</b></div>`).join('');
        o('werdykt').textContent = `Razem ${kw(e.razem, k.waluta)}`;
        const opisBaza = `Dieta ${kw(k.dieta, k.waluta)} za dobę, limit hotelu ${kw(k.limit, k.waluta)} za noc${nocleg === 'rachunek' ? ' – zwrot do limitu, zakładamy rachunek w tej wysokości' : ''}. Bez biletów i innych wydatków z rachunkami.`;
        o('opis').textContent = opisBaza;
        const moj = ++nr;
        const m = k.waluta === 'PLN' ? 1 : await kurs(k.waluta);
        if (moj !== nr || !m) return;
        o('opis').textContent = `ok. ${kw(e.razem * m, 'zł')} po kursie NBP ${m.toLocaleString('pl-PL', { minimumFractionDigits: 4 })}. ${opisBaza}`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // PPK – zostać czy wypisać się: koszt z własnej kieszeni vs PPK (wypłata po 60 albo zwrot) vs samodzielne odkładanie tych samych pieniędzy
  'ppk-zostac-czy-wypisac': async () => {
    const { obliczPPK } = await import('./ppk');
    return (el) => {
      const horyzonty: [string, number][] = [['do 60. roku życia', 0], ['zwrot po 1 roku', 1], ['zwrot po 4 latach', 4], ['zwrot po 10 latach', 10]];
      el.innerHTML = `<h3>Zostać w PPK czy się wypisać – policz</h3>
        <label>Pensja brutto <output data-o="b"></output><input type="range" min="3000" max="20000" step="100" value="${el.dataset.brutto ?? 8000}" data-i="b"></label>
        <label>Twój wiek <output data-o="w"></output><input type="range" min="18" max="69" step="1" value="${el.dataset.wiek ?? 35}" data-i="w"></label>
        <label>Wynik funduszu rocznie <output data-o="r"></output><input type="range" min="-10" max="8" step="0.5" value="${el.dataset.stopa ?? 5}" data-i="r"></label>
        <label>Kiedy wypłacasz<select data-i="h">${horyzonty.map(([n, v]) => `<option value="${v}">${n}</option>`).join('')}</select></label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const b = +i('b').value, wiek = +i('w').value, r = +i('r').value, h = +i('h').value;
        o('b').textContent = zl(b); o('w').textContent = `${wiek} lat`; o('r').textContent = `${r.toLocaleString('pl-PL')}%`;
        // po 60. r.ż. wypłata bez potrąceń; wcześniej – zwrot (art. 105)
        const w = obliczPPK({ brutto: b, wiek, wiekWyplaty: h === 0 ? Math.max(60, wiek + 1) : wiek + h, stopa: r });
        const zwrotPrzed60 = !w.po60;
        const ppk = w.po60 ? w.wartosc : w.zwrot.naKonto;
        const wyniki: [string, number, number][] = [
          ['Z twojej kieszeni (wpłaty + PIT)', w.kosztTwoj, 2],
          [w.po60 ? 'PPK – wypłata po 60. r.ż.' : 'PPK – zwrot na konto', ppk, 0],
          ['Te same pieniądze odkładane samodzielnie', w.sam, 1],
        ];
        const max = Math.max(...wyniki.map((x) => x[1]), 1);
        o('s').innerHTML = wyniki.map(([n, v, k]) => `<div class="ws-wiersz"><span class="ws-et">${n}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${k})"></i></span><b>${zl(v)}</b></div>`).join('');
        const lat = Math.round(w.lat);
        o('werdykt').textContent = w.przewaga >= 0 ? `Zostając w PPK, masz o ${zl(w.przewaga)} więcej` : `Samodzielnie o ${zl(-w.przewaga)} więcej`;
        o('opis').textContent = `${lat} ${lat === 1 ? 'rok' : lat < 5 ? 'lata' : 'lat'} oszczędzania, wpłaty podstawowe 2% + 1,5%, płace +3% rocznie.${zwrotPrzed60 ? ' Przy zwrocie 30% wpłat pracodawcy trafia do ZUS, dopłaty państwa wracają, od zysku płacisz 19%.' : ''}${wiek >= 55 ? ' Po 55. roku życia do PPK zapisujesz się tylko na wniosek.' : ''} Samodzielnie: ten sam koszt odkładany na ten sam procent z podatkiem Belki.`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // nadpłacać kredyt czy inwestować: lib kalkulatora nadpłaty (te same miesięczne wydatki w obu scenariuszach)
  'nadplata-czy-inwestycja': async () => {
    const { obliczNadplate } = await import('./nadplata');
    return (el) => {
      el.innerHTML = `<h3>Nadpłacać czy inwestować – policz</h3>
        <label>Kredyt do spłaty <output data-o="s"></output><input type="range" min="50000" max="1000000" step="10000" value="${el.dataset.saldo ?? 400000}" data-i="s"></label>
        <label>Oprocentowanie kredytu <output data-o="p"></output><input type="range" min="1" max="12" step="0.05" value="${el.dataset.stopa ?? 6}" data-i="p"></label>
        <label>Zostało lat spłaty <output data-o="n"></output><input type="range" min="2" max="35" step="1" value="${el.dataset.lata ?? 25}" data-i="n"></label>
        <label>Wolna kwota co miesiąc <output data-o="c"></output><input type="range" min="100" max="5000" step="100" value="${el.dataset.kwota ?? 1000}" data-i="c"></label>
        <label>Zysk z inwestycji rocznie <output data-o="r"></output><input type="range" min="1" max="12" step="0.25" value="${el.dataset.zysk ?? 7}" data-i="r"></label>
        <label>Gdzie inwestujesz<select data-i="b"><option value="1">zwykłe konto (podatek Belki)</option><option value="0">IKE / IKZE / OKI (bez Belki)</option></select></label>
        <div class="wz-slupki" data-o="wyk"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const proc = (v: number) => `${v.toLocaleString('pl-PL', { maximumFractionDigits: 2 })}%`;
      const licz = () => {
        const s = +i('s').value, p = +i('p').value, n = +i('n').value, c = +i('c').value, r = +i('r').value, belka = i('b').value === '1';
        o('s').textContent = zl(s); o('p').textContent = proc(p); o('n').textContent = `${n} lat`; o('c').textContent = zl(c); o('r').textContent = proc(r);
        const w = obliczNadplate({ saldo: s, stopa: p, rat: n * 12, cykliczna: c }, { stopa: r, belka });
        const inw = w.inwestycja!;
        const prog = belka ? p / 0.81 : p;
        o('wyk').innerHTML = `<div class="ws-wiersz"><span class="ws-et">Oszczędność na odsetkach</span><span class="ws-pasek"><i style="--w:100%;--k:var(--w0)"></i></span><b>${zl(w.oszczednosc)}</b></div>`
          + `<div class="ws-wiersz"><span class="ws-et">Kredyt krótszy o</span><span class="ws-pasek"><i style="--w:${((w.skrocenie / (n * 12)) * 100).toFixed(1)}%;--k:var(--w2)"></i></span><b>${Math.floor(w.skrocenie / 12)} l. ${w.skrocenie % 12} mies.</b></div>`;
        o('werdykt').textContent = inw.roznica < 1 ? 'Wychodzi tak samo' : inw.lepsze === 'nadplata' ? `Nadpłata lepsza o ${zl(inw.roznica)}` : `Inwestowanie lepsze o ${zl(inw.roznica)}`;
        o('opis').textContent = `Porównanie po ${n} latach: w obu wariantach co miesiąc wydajesz tyle samo, a po spłacie kredytu ratę i nadpłatę inwestujesz. Inwestycja wygrywa, gdy daje średnio więcej niż ${proc(Math.round(prog * 100) / 100)} rocznie${belka ? ' przed podatkiem' : ''} – i nie jest to pewne, a oszczędność na odsetkach jest.`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // obligacje skarbowe czy lokata: najlepsze obligacje (lib kalkulatora) vs lokata odnawiana z podatkiem Belki
  'obligacje-czy-lokata': async () => {
    const { porownaj, TYPY } = await import('./obligacje');
    return (el) => {
      const okresy: [string, number][] = [['3 miesiące', 3], ['1 rok', 12], ['2 lata', 24], ['3 lata', 36], ['4 lata', 48], ['5 lat', 60], ['10 lat', 120]];
      el.innerHTML = `<h3>Obligacje czy lokata – policz</h3>
        <label>Kwota <output data-o="k"></output><input type="range" min="1000" max="200000" step="1000" value="${el.dataset.kwota ?? 10000}" data-i="k"></label>
        <label>Na jak długo<select data-i="h">${okresy.map(([n, v]) => `<option value="${v}"${v === +(el.dataset.okres ?? 48) ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
        <label>Oprocentowanie lokaty <output data-o="l"></output><input type="range" min="1" max="7" step="0.05" value="${el.dataset.lokata ?? 4.15}" data-i="l"></label>
        <label>Średnia inflacja <output data-o="i"></output><input type="range" min="0" max="8" step="0.5" value="${el.dataset.inflacja ?? 3}" data-i="i"></label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const proc = (v: number) => `${v.toLocaleString('pl-PL', { maximumFractionDigits: 2 })}%`;
      const licz = () => {
        const k = +i('k').value, H = +i('h').value, l = +i('l').value, inf = +i('i').value;
        o('k').textContent = zl(k); o('l').textContent = proc(l); o('i').textContent = proc(inf);
        const ob = (porownaj({ kwota: k, H, z: { inflacja: [inf], ref: 3.75 } }) as unknown as { sym: keyof typeof TYPY; koniec: number }[])
          .filter((x) => Number.isFinite(x.koniec)).sort((a, b) => b.koniec - a.koniec).slice(0, 3);
        // lokata: przy okresie krótszym niż rok jedna lokata, dłużej – roczne odnawianie, podatek Belki od odsetek
        const lok = H < 12 ? k * (1 + (0.81 * l / 100) * H / 12) : k * Math.pow(1 + 0.81 * l / 100, H / 12);
        const wyniki: [string, number, number][] = [...ob.map((x, j) => [`Obligacje ${x.sym}`, x.koniec, j === 0 ? 3 : 0] as [string, number, number]), [`Lokata ${proc(l)}`, lok, 1]];
        const max = Math.max(...wyniki.map((w) => w[1]));
        o('s').innerHTML = wyniki.map(([n, v, kol]) => `<div class="ws-wiersz"><span class="ws-et">${n}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${kol})"></i></span><b>${zl(v)}</b></div>`).join('');
        const najl = ob[0];
        const r = najl ? najl.koniec - lok : 0;
        o('werdykt').textContent = !najl ? '' : r > 0 ? `${najl.sym} lepsze o ${zl(r)}` : `Lokata lepsza o ${zl(-r)}`;
        o('opis').textContent = `Kwoty na koniec po podatku Belki (obligacje – z opłatą za wcześniejszy wykup, jeśli trzeba). Lokata przy stałym oprocentowaniu przez cały okres – w praktyce banki zmieniają stawki. Stopa NBP 3,75%.`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // IKE czy IKZE: ta sama wpłata z kieszeni przez N lat; IKZE – 10% przy wypłacie, zwrot podatku na IKE albo wydany
  'ike-vs-ikze': async () => (el) => {
    const stawki: [string, number][] = [['skala 12%', 12], ['skala 32%', 32], ['liniowy 19%', 19], ['ryczałt 12%', 12], ['ryczałt 8,5%', 8.5], ['ryczałt 3%', 3], ['nie płacę podatku', 0]];
    el.innerHTML = `<h3>IKE czy IKZE – policz na swoich liczbach</h3>
      <label>Twoja stawka podatku<select data-i="t">${stawki.map(([n, v], i) => `<option value="${v}"${i === 0 ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
      <label>Wpłata rocznie <output data-o="w"></output><input type="range" min="1000" max="12000" step="500" value="${el.dataset.wplata ?? 10000}" data-i="w"></label>
      <label>Lata oszczędzania <output data-o="n"></output><input type="range" min="5" max="40" step="1" value="${el.dataset.lata ?? 20}" data-i="n"></label>
      <label>Średni zysk rocznie <output data-o="r"></output><input type="range" min="0" max="10" step="0.5" value="${el.dataset.zysk ?? 6}" data-i="r"></label>
      <div class="wz-slupki" data-o="s"></div>
      <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
    const i = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!;
    const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
    const licz = () => {
      const t = +i('t').value / 100, w = +i('w').value, n = +i('n').value, r = +i('r').value / 100;
      o('w').textContent = zl(w); o('n').textContent = `${n} lat`; o('r').textContent = `${String(+i('r').value).replace('.', ',')}%`;
      let fv = 0; for (let k = 0; k < n; k++) fv = (fv + w) * (1 + r);
      const wyniki: [string, number][] = [
        ['IKE', fv],
        ['IKZE + zwrot podatku na IKE', fv * 0.9 + fv * t],
        ['IKZE, zwrot wydany', fv * 0.9],
        ['Zwykłe konto (19% od zysku)', w * n + (fv - w * n) * 0.81],
      ];
      const max = Math.max(...wyniki.map((x) => x[1]), 1);
      o('s').innerHTML = wyniki.map(([nz, v]) => `<div class="ws-wiersz"><span class="ws-et">${nz}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${nz === 'IKE' ? 0 : nz.startsWith('IKZE +') ? 3 : nz.startsWith('IKZE') ? 1 : 2})"></i></span><b>${zl(v)}</b></div>`).join('');
      const roznica = wyniki[1][1] - wyniki[0][1];
      o('werdykt').textContent = Math.abs(roznica) < 1 ? 'Wychodzi tak samo' : roznica > 0 ? `IKZE lepsze o ${zl(roznica)}` : `IKE lepsze o ${zl(-roznica)}`;
      o('opis').textContent = `Przy stawce ${String(+i('t').value).replace('.', ',')}% IKZE wygrywa tylko, gdy zwrot podatku odkładasz (np. na IKE) – i tylko przy stawce wyższej niż 10% podatku płaconego przy wypłacie. Uproszczenie: bez opłat i limitów wpłat.`;
    };
    el.addEventListener('input', licz);
    licz();
  },
  // darowizna od rodziców: zwolnienie z art. 4a (SD-Z2 w 6 miesięcy, pieniądze ponad 36 120 zł tylko na konto),
  // zięć/synowa – I grupa (kwota wolna 36 120 zł od każdego darczyńcy); lib kalkulatora spadków i darowizn
  'darowizna-od-rodzicow': async () => {
    const { obliczDarowizne, KWOTY_WOLNE } = await import('./spadki-darowizny');
    return (el) => {
      const LIMIT = KWOTY_WOLNE.I;
      el.innerHTML = `<h3>Czy zapłacisz podatek od darowizny od rodziców?</h3>
        <label>Kwota darowizny <output data-o="k"></output><input type="range" min="10000" max="500000" step="5000" value="${el.dataset.kwota ?? 100000}" data-i="k"></label>
        <label>Kto daruje<select data-i="d"><option value="1">jedno z rodziców</option><option value="2">oboje rodzice – każde połowę</option></select></label>
        <label>Kto dostaje<select data-i="o"><option value="1">samo dziecko</option><option value="2">dziecko i jego małżonek – po połowie</option></select></label>
        <label>Jak przekazane pieniądze<select data-i="f"><option value="p">przelewem na konto</option><option value="g">gotówką do ręki</option></select></label>
        <label>Zgłoszenie SD-Z2 w ciągu 6 miesięcy<select data-i="z"><option value="1">tak</option><option value="0">nie</option></select></label>
        <div class="wz-slupki" data-o="t"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement | HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const kwota = +i('k').value, nd = +i('d').value, para = i('o').value === '2', gotowka = i('f').value === 'g', zgl = i('z').value === '1';
        o('k').textContent = zl(kwota);
        const odJednego = kwota / nd, dziecko = para ? odJednego / 2 : odJednego, malzonek = para ? odJednego / 2 : 0;
        const wiersze: string[] = [], uwagi: string[] = [];
        let podatek = 0;
        // dziecko – grupa zerowa
        let pd = 0, cod: string;
        if (dziecko <= LIMIT) cod = 'bez podatku i bez zgłoszenia';
        else if (gotowka) { pd = obliczDarowizne({ grupa: 'I', wartosc: dziecko }).podatek; cod = `${zl(pd)} – gotówka do ręki traci zwolnienie`; }
        else if (!zgl) { pd = obliczDarowizne({ grupa: 'I', wartosc: dziecko }).podatek; cod = `${zl(pd)} – brak zgłoszenia w terminie`; }
        else cod = 'bez podatku – SD-Z2 w 6 miesięcy';
        podatek += pd * nd;
        wiersze.push(`<div class="ws-wiersz wz-tekst"><span class="ws-et">Dziecko: ${zl(dziecko)}${nd > 1 ? ' od każdego z rodziców' : ''}</span><b>${cod}</b></div>`);
        if (para) {
          const pm = obliczDarowizne({ grupa: 'I', wartosc: malzonek }).podatek;
          podatek += pm * nd;
          wiersze.push(`<div class="ws-wiersz wz-tekst"><span class="ws-et">Zięć lub synowa: ${zl(malzonek)}${nd > 1 ? ' od każdego z teściów' : ''}</span><b>${pm ? `${zl(pm)}${nd > 1 ? ' od każdej części' : ''} – zeznanie SD-3 w miesiąc` : 'bez podatku (do 36 120 zł)'}</b></div>`);
          if (pm) uwagi.push(`Gdyby ${nd > 1 ? 'rodzice darowali' : 'rodzic darował'} całość samemu dziecku${gotowka ? ' przelewem' : ''} i zgłoszono ją na SD-Z2, podatku nie byłoby wcale – darowizna trafia wtedy do majątku osobistego dziecka.`);
        }
        if (dziecko > LIMIT && gotowka) uwagi.push(`Ponad ${zl(LIMIT)} od jednej osoby (z 5 lat) zwolnienie wymaga przelewu lub przekazu pocztowego na konto obdarowanego – gotówka do ręki jest opodatkowana jak w I grupie.`);
        if (dziecko > LIMIT && !gotowka && !zgl) uwagi.push('Bez zgłoszenia SD-Z2 w 6 miesięcy płaci się podatek jak w I grupie – zeznanie SD-3 trzeba złożyć w miesiąc po upływie tego terminu.');
        o('t').innerHTML = wiersze.join('');
        o('werdykt').textContent = podatek ? `Podatek: ${zl(podatek)}` : 'Podatek: 0 zł';
        o('opis').textContent = (uwagi.join(' ') || (dziecko > LIMIT ? 'Zachowaj potwierdzenie przelewu i złóż SD-Z2 w ciągu 6 miesięcy – inaczej zwolnienie przepada.' : `Do ${zl(LIMIT)} od jednej osoby w ciągu 5 lat nie trzeba niczego zgłaszać.`)) + ' Uproszczenie: bez wcześniejszych darowizn od tych samych osób.';
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // działalność nierejestrowana: limit kwartalny 225% płacy minimalnej (narastająco), podatek roczny przy 4 takich kwartałach
  'nierejestrowana-limit': async () => {
    const { sprawdzKwartal, podatekNierejestrowana } = await import('./nierejestrowana');
    return (el) => {
      const rok = +(el.dataset.rok ?? 2027);
      const M = ['1. miesiąc', '2. miesiąc', '3. miesiąc'];
      el.innerHTML = `<h3>Czy zmieścisz się w limicie w ${rok} roku?</h3>
        ${M.map((m, k) => `<label>Przychód – ${m} kwartału <output data-o="p${k}"></output><input type="range" min="0" max="10000" step="100" value="${[3000, 3500, 4000][k]}" data-i="p${k}"></label>`).join('')}
        <label>Koszty miesięcznie (materiały, narzędzia) <output data-o="ko"></output><input type="range" min="0" max="3000" step="50" value="300" data-i="ko"></label>
        <label>Inne dochody w roku<select data-i="in"><option value="brak">nie mam innych dochodów</option><option value="prog12">mam etat lub zlecenie (próg 12%)</option><option value="prog32">mam dochody ponad 120 000 zł (próg 32%)</option></select></label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement | HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const p = [0, 1, 2].map((k) => +i(`p${k}`).value), ko = +i('ko').value;
        p.forEach((v, k) => { o(`p${k}`).textContent = zl(v); }); o('ko').textContent = zl(ko);
        const w = sprawdzKwartal(rok, p);
        let nar = 0;
        o('s').innerHTML = p.map((v, k) => { nar += v; const ok = nar <= w.limit; return `<div class="ws-wiersz"><span class="ws-et">${M[k]}: razem ${zl(nar)}</span><span class="ws-pasek"><i style="--w:${Math.min(100, (nar / w.limit) * 100).toFixed(1)}%;--k:var(--w${ok ? 0 : 1})"></i></span><b>${ok ? `${Math.round((nar / w.limit) * 100)}%` : 'ponad limit'}</b></div>`; }).join('');
        const limitTxt = w.limit.toLocaleString('pl-PL', { minimumFractionDigits: 2 }) + ' zł';
        if (w.przekroczenie >= 0) {
          o('werdykt').textContent = `Limit przekroczony w ${w.przekroczenie + 1}. miesiącu kwartału`;
          o('opis').textContent = `Przychód w kwartale ${zl(w.suma)} – ponad limit ${limitTxt}. Od dnia przekroczenia to już działalność gospodarcza: w ciągu 7 dni trzeba złożyć wniosek o wpis do CEIDG, a od kolejnych przychodów płacić składki ZUS.`;
        } else {
          const dochod = 4 * (w.suma - 3 * ko), inne = i('in').value as 'brak' | 'prog12' | 'prog32';
          const pod = podatekNierejestrowana(rok, dochod, inne);
          o('werdykt').textContent = `W limicie – zapas ${zl(w.zapas)} w kwartale`;
          o('opis').textContent = `Jeśli każdy kwartał będzie podobny: dochód ok. ${zl(Math.max(0, dochod))} rocznie i ${pod ? `ok. ${zl(pod)} podatku` : '0 zł podatku (kwota wolna 30 000 zł)'} w PIT-36 za ${rok} r., bez składek ZUS. Limit ${limitTxt} dotyczy przychodu należnego – także niezapłaconych jeszcze faktur i rachunków.`;
        }
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // najem prywatny: ryczałt 8,5% / 12,5% (próg 100 000 zł na osobę), wpłaty miesięczne, małżonkowie
  'najem-ryczalt': async () => {
    const { obliczNajem } = await import('./najem');
    return (el) => {
      el.innerHTML = `<h3>Ile podatku od najmu zapłacisz w 2027 roku?</h3>
        <label>Czynsz miesięcznie (wszystkie mieszkania) <output data-o="c"></output><input type="range" min="500" max="20000" step="100" value="${el.dataset.czynsz ?? 3000}" data-i="c"></label>
        <label>Ile miesięcy w roku wynajmujesz <output data-o="m"></output><input type="range" min="1" max="12" step="1" value="12" data-i="m"></label>
        <label>Kto jest właścicielem<select data-i="w"><option value="sam">jedna osoba</option><option value="malzonkowie">małżonkowie (wspólność majątkowa)</option></select></label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement | HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const MIES = ['styczeń', 'luty', 'marzec', 'kwiecień', 'maj', 'czerwiec', 'lipiec', 'sierpień', 'wrzesień', 'październik', 'listopad', 'grudzień'];
      const licz = () => {
        const c = +i('c').value, m = +i('m').value, wl = i('w').value as 'sam' | 'malzonkowie';
        o('c').textContent = zl(c); o('m').textContent = String(m);
        const r = obliczNajem(c, m, wl), sam = obliczNajem(c, m, 'sam'), mal = obliczNajem(c, m, 'malzonkowie');
        const max = Math.max(sam.podatek, 1);
        const wiersze: [string, number, number][] = [['jedna osoba', sam.podatek, 0], ['małżonkowie po połowie', mal.podatek, 1]];
        o('s').innerHTML = wiersze.map(([n, v, k]) => `<div class="ws-wiersz"><span class="ws-et">${n}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${k})"></i></span><b>${zl(v)}</b></div>`).join('');
        o('werdykt').textContent = `Podatek: ${zl(r.podatek)} rocznie`;
        const wplata = r.wplaty.find((x) => x > 0) ?? 0;
        const opis = [`To ${String(r.stawka).replace('.', ',')}% czynszu. Wpłacasz ${wl === 'malzonkowie' ? `każde z małżonków po ${zl(wplata / 2)}` : zl(wplata)} za każdy miesiąc najmu do 20. dnia następnego miesiąca${m < 12 ? '' : ' (za grudzień – do 20 stycznia)'}.`];
        if (r.miesiac125) opis.push(`Od przychodu za ${MIES[r.miesiac125 - 1]} przekraczasz 100 000 zł${wl === 'malzonkowie' ? ' na osobę' : ''} – od nadwyżki płacisz 12,5% (wpłata rośnie do ${zl(Math.max(...r.wplaty))}).`);
        if (wl === 'sam' && sam.podatek > mal.podatek) opis.push(`Małżonkowie we wspólności majątkowej zapłaciliby ${zl(sam.podatek - mal.podatek)} mniej – każde ma własny próg 100 000 zł.`);
        o('opis').textContent = opis.join(' ');
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // samochód w firmie: limit amortyzacji wg napędu, VAT 50/100%, 75% eksploatacji przy użytku mieszanym
  'auto-w-firmie': async () => {
    const { autoWFirmie } = await import('./auto-firma');
    const { OPODATKOWANIE } = await import('./leasing');
    return (el) => {
      el.innerHTML = `<h3>Ile samochodu wrzucisz w koszty firmy?</h3>
        <label>Cena samochodu netto <output data-o="c"></output><input type="range" min="40000" max="400000" step="5000" value="${el.dataset.cena ?? 150000}" data-i="c"></label>
        <label>Napęd i limit wartości<select data-i="n"><option value="spalinowy">spalinowy, hybryda – 100 tys. zł</option><option value="niskoemisyjny">plug-in (CO₂ &lt; 50 g/km) – 150 tys. zł</option><option value="elektryczny">elektryczny, wodorowy – 225 tys. zł</option><option value="ciezarowy">ciężarowy N1 – bez limitu</option></select></label>
        <label>Jak używasz auta<select data-i="u"><option value="mieszany">także prywatnie – 50% VAT</option><option value="firma">tylko w firmie – 100% VAT</option></select></label>
        <label>Paliwo, serwis, opony rocznie (netto) <output data-o="e"></output><input type="range" min="0" max="60000" step="1000" value="20000" data-i="e"></label>
        <label>Forma opodatkowania<select data-i="p">${OPODATKOWANIE.filter(([k]) => !k.startsWith('cit')).map(([k, n]) => `<option value="${k}"${k === 'liniowy' ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement | HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const cena = +i('c').value, e = +i('e').value, naped = i('n').value as 'spalinowy', uzytek = i('u').value as 'mieszany' | 'firma';
        const op = OPODATKOWANIE.find(([k]) => k === i('p').value)!;
        o('c').textContent = zl(cena); o('e').textContent = zl(e);
        const w = autoWFirmie({ cena, naped, uzytek, eksploatacja: e, stawka: op[2] });
        const max = Math.max(w.odpis, w.eksplKoszt, 1);
        const rows: [string, number, number][] = [['amortyzacja w kosztach', w.odpisKoszt, 0], ['amortyzacja ponad limit', w.odpisPoza, 1], ['eksploatacja w kosztach', w.eksplKoszt, 0]];
        o('s').innerHTML = rows.map(([n, v, k]) => `<div class="ws-wiersz"><span class="ws-et">${n}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${k})"></i></span><b>${zl(v)}</b></div>`).join('');
        o('werdykt').textContent = op[0] === 'ryczalt' ? `VAT do odliczenia: ${zl(w.vatZakup)} + ${zl(w.vatEkspl)} rocznie` : `Mniej podatku i składki: ${zl(w.oszczednosc)} rocznie`;
        o('opis').textContent = `${op[0] === 'ryczalt' ? 'Na ryczałcie kosztów się nie odlicza – zostaje tylko VAT. ' : ''}Przy zakupie odliczysz ${zl(w.vatZakup)} VAT, a od eksploatacji ${zl(w.vatEkspl)} rocznie. Odpis amortyzacyjny 20% rocznie przez 5 lat: ${zl(w.odpis)}${w.odpisPoza > 0 ? `, z czego ${zl(w.odpisPoza)} nie jest kosztem (limit wartości)` : ' – w całości kosztem'}. Uproszczenie: pełny rok, bez ubezpieczenia i odsetek.`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // wypowiedzenie czy porozumienie: pensja za okres wypowiedzenia, odprawa, dopłata, zasiłek (karencja po porozumieniu)
  'wypowiedzenie-czy-porozumienie': async () => {
    const { porownajOdejscie, STAZE } = await import('./odejscie');
    return (el) => {
      el.innerHTML = `<h3>Co da Ci więcej pieniędzy?</h3>
        <label>Pensja brutto <output data-o="b"></output><input type="range" min="4950" max="20000" step="50" value="${el.dataset.brutto ?? 8000}" data-i="b"></label>
        <label>Jak długo pracujesz u tego pracodawcy<select data-i="s">${STAZE.map(([k, n]) => `<option value="${k}"${k === 'do8l' ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
        <label>Powód rozstania<select data-i="r"><option value="1">redukcja etatów (firma od 20 osób)</option><option value="0">inny powód lub mała firma</option></select></label>
        <label>Dodatkowa kwota w porozumieniu (na rękę) <output data-o="d"></output><input type="range" min="0" max="30000" step="500" value="0" data-i="d"></label>
        <label>Ile miesięcy będziesz szukać pracy po końcu umowy <output data-o="m"></output><input type="range" min="0" max="6" step="1" value="3" data-i="m"></label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement | HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const brutto = +i('b').value, doplata = +i('d').value, szukanie = +i('m').value;
        o('b').textContent = zl(brutto); o('d').textContent = zl(doplata); o('m').textContent = String(szukanie);
        const w = porownajOdejscie({ rok: 2027, brutto, staz: i('s').value as 'do8l', redukcja: i('r').value === '1', doplata, szukanie });
        const rows: [string, typeof w.pracodawca, number][] = [['wypowiedzenie od pracodawcy', w.pracodawca, 0], ['porozumienie od razu', w.porozumienie, 2], ['Twoje wypowiedzenie', w.pracownik, 1]];
        const max = Math.max(...rows.map(([, v]) => v.razem), 1);
        o('s').innerHTML = rows.map(([n, v, k]) => `<div class="ws-wiersz"><span class="ws-et">${n}</span><span class="ws-pasek"><i style="--w:${((v.razem / max) * 100).toFixed(1)}%;--k:var(--w${k})"></i></span><b>${zl(v.razem)}</b></div>`).join('');
        const naj = rows.reduce((a, b) => (b[1].razem > a[1].razem ? b : a));
        const okresTxt = w.okres === 0.5 ? '2 tygodnie' : w.okres === 1 ? '1 miesiąc' : '3 miesiące';
        o('werdykt').textContent = `Najwięcej: ${naj[0]}`;
        const czesci = [`Okres wypowiedzenia: ${okresTxt} (${zl(w.pracodawca.pensja)} pensji na rękę).`];
        if (w.odprawaBrutto) czesci.push(`Odprawa ${zl(w.odprawaBrutto)} brutto – także przy porozumieniu z powodu redukcji.`);
        czesci.push(w.porozumienie.miesiaceBezZasilku ? `Po porozumieniu zasiłek dopiero po 90 dniach.` : `Po porozumieniu z powodu redukcji zasiłek od rejestracji.`);
        czesci.push('Po własnym wypowiedzeniu zasiłek nie przysługuje wcale. Kwoty na rękę za okres wypowiedzenia i szukania pracy; bez urlopu do wykorzystania i ekwiwalentu.');
        o('opis').textContent = czesci.join(' ');
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // zwolnienie z pracy: ekwiwalent za urlop (współczynnik 2027), odprawa (redukcja / emerytalna), zakaz konkurencji (min. 25%)
  'co-sie-nalezy': async () => {
    const { obliczEkwiwalent } = await import('./ekwiwalent');
    const { obliczRok, placaMinimalna } = await import('./wynagrodzenie');
    return (el) => {
      el.innerHTML = `<h3>Ile pieniędzy dostaniesz na koniec pracy?</h3>
        <label>Pensja brutto (składniki stałe) <output data-o="b"></output><input type="range" min="4950" max="25000" step="50" value="${el.dataset.brutto ?? 7000}" data-i="b"></label>
        <label>Niewykorzystany urlop (dni) <output data-o="u"></output><input type="range" min="0" max="40" step="1" value="10" data-i="u"></label>
        <label>Odprawa<select data-i="o"><option value="0">nie przysługuje</option><option value="1">redukcja, staż do 2 lat – 1 pensja</option><option value="2">redukcja, staż 2–8 lat – 2 pensje</option><option value="3">redukcja, ponad 8 lat – 3 pensje</option><option value="e">emerytura lub renta – 1 pensja</option></select></label>
        <label>Zakaz konkurencji po odejściu (miesiące) <output data-o="z"></output><input type="range" min="0" max="12" step="1" value="0" data-i="z"></label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement | HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const b = +i('b').value, dni = +i('u').value, od = i('o').value, zm = +i('z').value;
        o('b').textContent = zl(b); o('u').textContent = String(dni); o('z').textContent = String(zm);
        const ekw = obliczEkwiwalent({ koniec: '2027-06-30', stale: b, tryb: 'dni', dni }).ekwiwalent;
        const nettoB = obliczRok({ rok: 2027, brutto: b, pit2: 300 }).miesiace[0].netto, nettoBE = obliczRok({ rok: 2027, brutto: b + ekw, pit2: 300 }).miesiace[0].netto;
        const ekwNetto = Math.max(0, nettoBE - nettoB);
        const mies = od === 'e' ? 1 : +od;
        const odp = od === 'e' ? b : Math.min(b * mies, 15 * placaMinimalna(2027));
        const odpNetto = odp - Math.round(odp * 0.12);
        const zakaz = 0.25 * b * zm;
        const rows: [string, number, number][] = [['ekwiwalent za urlop', ekw, 0], ['odprawa', odp, 2], ['odszkodowanie za zakaz konkurencji (min.)', zakaz, 3]];
        const max = Math.max(...rows.map((r) => r[1]), 1);
        o('s').innerHTML = rows.map(([n, v, k]) => `<div class="ws-wiersz"><span class="ws-et">${n}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${k})"></i></span><b>${zl(v)}</b></div>`).join('');
        o('werdykt').textContent = `Razem: ${zl(ekw + odp + zakaz)} brutto`;
        const t = [`Ekwiwalent za ${dni} dni urlopu: ${zl(ekw)} brutto, ok. ${zl(ekwNetto)} na rękę (ZUS i podatek jak od pensji).`];
        if (odp) t.push(`Odprawa ${zl(odp)} brutto – ok. ${zl(odpNetto)} na rękę (tylko podatek, bez ZUS).`);
        if (zakaz) t.push(`Za ${zm} mies. zakazu konkurencji – co najmniej ${zl(zakaz)} (25% pensji miesięcznie).`);
        t.push('Do tego pensja za okres wypowiedzenia. Uproszczenie: bez składników zmiennych i premii.');
        o('opis').textContent = t.join(' ');
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // PIT-38: akcje/ETF (strata z lat poprzednich max 50%), kryptowaluty osobno, dywidendy zagraniczne (dopłata do 19%)
  'pit-38': async () => {
    const { obliczPit38 } = await import('./pit38');
    return (el) => {
      el.innerHTML = `<h3>Ile zapłacisz w PIT-38 za 2026 rok?</h3>
        <label>Wynik na akcjach i ETF (przychody minus koszty) <output data-o="a"></output><input type="range" min="-30000" max="100000" step="500" value="${el.dataset.wynik ?? 10000}" data-i="a"></label>
        <label>Strata z akcji z lat 2021–2025 do odliczenia <output data-o="s"></output><input type="range" min="0" max="50000" step="500" value="0" data-i="s"></label>
        <label>Wynik na kryptowalutach (sprzedaż za złotówki minus zakupy) <output data-o="k"></output><input type="range" min="-20000" max="50000" step="500" value="0" data-i="k"></label>
        <label>Dywidendy zagraniczne brutto <output data-o="d"></output><input type="range" min="0" max="20000" step="100" value="0" data-i="d"></label>
        <label>Podatek pobrany od dywidend za granicą<select data-i="p"><option value="0.15">15% – USA z W-8BEN</option><option value="0.3">30% – USA bez W-8BEN</option><option value="0">0% – np. Wielka Brytania</option><option value="0.19">19% lub więcej</option></select></label>
        <div class="wz-slupki" data-o="w"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement | HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const a = +i('a').value, st = +i('s').value, k = +i('k').value, dyw = +i('d').value, pob = +i('p').value;
        o('a').textContent = zl(a); o('s').textContent = zl(st); o('k').textContent = zl(k); o('d').textContent = zl(dyw);
        const w = obliczPit38({ przychod: Math.max(0, a), koszty: Math.max(0, -a), strataWczesniej: st, kryptoPrzychod: Math.max(0, k), kryptoKoszty: Math.max(0, -k), dywidendy: dyw, pobrano: pob, stawkaUpo: pob === 0.3 ? 0.15 : Math.min(pob, 0.19) });
        const rows: [string, number, number][] = [['akcje i ETF', w.podatek, 0], ['kryptowaluty', w.kryptoPodatek, 1], ['dopłata do dywidend', w.dywidendyDoplata, 2]];
        const max = Math.max(...rows.map((r) => r[1]), 1);
        o('w').innerHTML = rows.map(([n, v, c]) => `<div class="ws-wiersz"><span class="ws-et">${n}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${c})"></i></span><b>${zl(v)}</b></div>`).join('');
        o('werdykt').textContent = `Do zapłaty: ${zl(w.razem)}`;
        const t: string[] = ['Termin: 30 kwietnia 2027 r.'];
        if (w.odliczenieStraty) t.push(`Odliczasz ${zl(w.odliczenieStraty)} straty z poprzednich lat (max 50% straty w roku).`);
        if (w.strata) t.push(`Strata ${zl(w.strata)} na akcjach – wykaż ją w PIT-38 i odliczaj od zysków przez 5 kolejnych lat.`);
        if (w.kryptoNaKolejnyRok) t.push(`Nadwyżka kosztów kryptowalut ${zl(w.kryptoNaKolejnyRok)} przechodzi na 2027 r. – trzeba ją wykazać w PIT-38.`);
        if (a > 0 && k < 0) t.push('Stratą na kryptowalutach nie obniżysz zysku z akcji – to osobne źródła.');
        if (w.nadwyzkaZagranica) t.push(`Za granicą pobrano o ${zl(w.nadwyzkaZagranica)} za dużo – w Polsce odliczysz tylko 15%, resztę trzeba odzyskiwać w USA.`);
        if (t.length === 1) t.push('Podatek liczy się osobno od akcji i ETF, od kryptowalut i od dywidend zagranicznych.');
        o('opis').textContent = t.join(' ');
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // sprzedaż mieszkania przed 5 latami: ulga mieszkaniowa (spłata kredytu + nowe mieszkanie / remont) – lib kalkulatora
  'ulga-mieszkaniowa': async () => {
    const { obliczSprzedaz } = await import('./sprzedaz-mieszkania');
    return (el) => {
      el.innerHTML = `<h3>Ile podatku zapłacisz po wydaniu pieniędzy na mieszkanie?</h3>
        <label>Cena sprzedaży (po kosztach pośrednika) <output data-o="c"></output><input type="range" min="200000" max="1500000" step="10000" value="${el.dataset.cena ?? 600000}" data-i="c"></label>
        <label>Cena zakupu z remontami i kosztami nabycia <output data-o="k"></output><input type="range" min="100000" max="1500000" step="10000" value="${el.dataset.koszt ?? 450000}" data-i="k"></label>
        <label>Spłata kredytu na to mieszkanie z ceny sprzedaży <output data-o="s"></output><input type="range" min="0" max="1500000" step="10000" value="250000" data-i="s"></label>
        <label>Nowe mieszkanie, wkład własny, remont (w 3 lata) <output data-o="n"></output><input type="range" min="0" max="1500000" step="10000" value="100000" data-i="n"></label>
        <div class="wz-slupki" data-o="w"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const c = +i('c').value, k = +i('k').value, sp = +i('s').value, n = +i('n').value;
        o('c').textContent = zl(c); o('k').textContent = zl(k); o('s').textContent = zl(sp); o('n').textContent = zl(n);
        const baza = { cena: c, nabycie: 'kupno' as const, rokNabycia: 2023, rokSprzedazy: 2027, kosztNabycia: k };
        const bez = obliczSprzedaz(baza), z = obliczSprzedaz({ ...baza, wydatkiMieszkaniowe: sp + n });
        const max = Math.max(bez.podatek, 1);
        o('w').innerHTML = [['bez ulgi', bez.podatek, 1], ['z ulgą mieszkaniową', z.podatek, 0]].map(([t, v, q]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((+v / max) * 100).toFixed(1)}%;--k:var(--w${q})"></i></span><b>${zl(+v)}</b></div>`).join('');
        if (!bez.dochod) { o('werdykt').textContent = 'Brak dochodu – podatek 0 zł'; o('opis').textContent = 'Sprzedaż bez zysku (albo ze stratą) nie daje podatku – ale PIT-39 i tak trzeba złożyć.'; return; }
        o('werdykt').textContent = `Podatek: ${zl(z.podatek)} zamiast ${zl(bez.podatek)}`;
        const brak = Math.max(0, bez.przychod - (sp + n));
        o('opis').textContent = `Dochód ${zl(bez.dochod)}, z tego ${zl(z.zwolniony)} zwolnione (${Math.round((Math.min(sp + n, bez.przychod) / bez.przychod) * 100)}% ceny wydane na cele mieszkaniowe). ${brak ? `Żeby nie płacić podatku wcale, wydaj na cele mieszkaniowe jeszcze ${zl(brak)} – do końca 2030 r. przy sprzedaży w 2027 r.` : 'Cała cena wydana na cele mieszkaniowe – podatek 0 zł.'} Przykład: zakup w 2023 r., sprzedaż w 2027 r.`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // renta rodzinna: 85/90/95% świadczenia zmarłego, podział, dodatek dla sierot, renta wdowia przy własnej emeryturze
  'renta-rodzinna': async () => {
    const { obliczRenteRodzinna } = await import('./renta-rodzinna');
    const { obliczRenteWdowia } = await import('./renta-wdowia');
    return (el) => {
      el.innerHTML = `<h3>Ile wyniesie renta rodzinna?</h3>
        <label>Emerytura lub renta zmarłego (brutto) <output data-o="e"></output><input type="range" min="1500" max="10000" step="50" value="${el.dataset.emerytura ?? 3500}" data-i="e"></label>
        <label>Ile osób ma prawo do renty<select data-i="n"><option value="1">1 osoba</option><option value="2">2 osoby</option><option value="3">3 osoby</option><option value="4">4 osoby i więcej</option></select></label>
        <label>Ile z nich to sieroty zupełne<select data-i="s"><option value="0">żadna</option><option value="1">1</option><option value="2">2</option><option value="3">3</option></select></label>
        <label>Własna emerytura wdowy lub wdowca (brutto, 0 – brak) <output data-o="w"></output><input type="range" min="0" max="8000" step="50" value="0" data-i="w"></label>
        <div class="wz-slupki" data-o="t"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement | HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const e = +i('e').value, n = +i('n').value, sier = +i('s').value, wl = +i('w').value;
        o('e').textContent = zl(e); o('w').textContent = zl(wl);
        const r = obliczRenteRodzinna(e, n, sier);
        const rows: [string, number, number][] = n > 1 ? [['renta łącznie', r.laczna, 0], ['część na osobę', r.naOsobe, 2]] : [['renta rodzinna', r.laczna, 0]];
        let opis = `${r.procent}% świadczenia zmarłego${r.najnizsza ? ' – podniesione do najniższej renty rodzinnej (1978,49 zł do lutego 2027 r.)' : ''}. ${n > 1 ? 'Renta jest jedna i dzieli się ją po równo – gdy ktoś straci prawo, pozostałym ZUS przelicza ją z urzędu.' : ''}`;
        if (r.dodatki) opis += ` Do tego dodatek dla sierot zupełnych: ${zl(r.dodatki)} (689,17 zł na każdą sierotę).`;
        if (wl > 0 && n === 1) {
          const rw = obliczRenteWdowia({ wlasne: wl, rodzinna: r.laczna, rok: 2027 });
          rows.push(['z rentą wdowią (2027 r.)', rw.brutto, 3]);
          opis += ` Przy własnej emeryturze ${zl(wl)} renta wdowia daje ${zl(rw.brutto)} brutto – ${rw.lepszy === 'rodzinna' ? '100% renty rodzinnej + 25% emerytury' : '100% emerytury + 25% renty rodzinnej'}${rw.pomniejszenie ? ` (limit 3 × najniższa emerytura ${zl(5935.47)})` : ''}.`;
        } else if (wl > 0) opis += ' Renta wdowia dotyczy wdowy lub wdowca uprawnionych do renty rodzinnej samodzielnie – przy kilku osobach policz ją w kalkulatorze renty wdowiej.';
        const max = Math.max(...rows.map((x) => x[1]), 1);
        o('t').innerHTML = rows.map(([t, v, k]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${k})"></i></span><b>${zl(v)}</b></div>`).join('');
        o('werdykt').textContent = `Renta rodzinna: ${zl(r.laczna)} brutto`;
        o('opis').textContent = opis;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // który PIT złożyć za 2026 r.: źródła dochodu → formularze, załączniki i to, co przygotuje Twój e-PIT
  'ktory-pit': async () => (el) => {
    const Z: [string, string][] = [
      ['etat', 'etat, zlecenie, dzieło (PIT-11)'],
      ['emer', 'emerytura lub renta (PIT-40A / PIT-11A)'],
      ['ulgi', 'chcę odliczyć ulgi albo rozliczyć się z małżonkiem lub dzieckiem'],
      ['dzsk', 'firma na skali (12/32%)'],
      ['dzlin', 'firma na podatku liniowym'],
      ['ryczalt', 'firma na ryczałcie albo najem prywatny'],
      ['nierej', 'działalność nierejestrowana albo przychody bez płatnika'],
      ['zagr', 'praca lub dochody za granicą'],
      ['akcje', 'sprzedaż akcji, ETF, kryptowalut, dywidendy z zagranicy'],
      ['nier', 'sprzedaż mieszkania lub działki przed upływem 5 lat'],
    ];
    el.innerHTML = `<h3>Który PIT musisz złożyć za 2026 rok?</h3>
      <p class="wz-pyt">Zaznacz wszystko, co dotyczy Ciebie w 2026 r.:</p>
      ${Z.map(([k, n]) => `<label class="przelacznik"><input type="checkbox" data-i="${k}"${k === 'etat' ? ' checked' : ''}> ${n}</label>`).join('')}
      <div class="wz-slupki" data-o="s"></div>
      <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
    const on = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.checked;
    const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
    const licz = () => {
      const f: [string, string][] = [];
      const skala36 = on('dzsk') || on('nierej') || on('zagr');
      const zPlatnikiem = on('etat') || (on('emer') && on('ulgi'));
      if (skala36) f.push(['PIT-36', `wszystkie dochody na skali razem${on('zagr') ? ' + załącznik PIT/ZG' : ''}${on('dzsk') ? ' + PIT/B przy spółce' : ''}`]);
      else if (zPlatnikiem || (on('ulgi') && !on('dzlin') && !on('ryczalt'))) f.push(['PIT-37', 'etat, zlecenie, emerytura – rozliczenie przez płatnika']);
      if (on('dzlin')) f.push(['PIT-36L', 'firma na podatku liniowym (osobno od pensji)']);
      if (on('ryczalt')) f.push(['PIT-28', 'ryczałt z firmy lub z najmu prywatnego']);
      if (on('akcje')) f.push(['PIT-38', 'zyski kapitałowe, kryptowaluty, dywidendy z zagranicy']);
      if (on('nier')) f.push(['PIT-39', 'sprzedaż nieruchomości przed 5 latami']);
      if (on('ulgi') && f.some(([n]) => ['PIT-36', 'PIT-37', 'PIT-36L', 'PIT-28'].includes(n))) f.push(['PIT/O', 'załącznik z ulgami (do zeznania, w którym je odliczasz)']);
      o('s').innerHTML = f.map(([n, d]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et"><b>${n}</b></span><b>${d}</b></div>`).join('');
      if (!f.length) {
        o('werdykt').textContent = on('emer') ? 'Nie musisz nic składać' : 'Zaznacz swoje źródła dochodu';
        o('opis').textContent = on('emer') ? 'ZUS rozliczył emeryturę w PIT-40A. Zeznanie (PIT-37) składa się tylko po to, by odliczyć ulgi albo rozliczyć się z małżonkiem.' : '';
        return;
      }
      o('werdykt').textContent = `Do złożenia: ${f.filter(([n]) => !n.startsWith('PIT/')).map(([n]) => n).join(', ')}`;
      o('opis').textContent = 'Termin: od 15 lutego do 30 kwietnia 2027 r. – dla wszystkich tych zeznań. Twój e-PIT przygotowuje wypełnione PIT-37 i PIT-38 oraz wstępnie PIT-36, PIT-36L i PIT-28 – firmę, zagranicę i ulgi trzeba uzupełnić samodzielnie.';
    };
    el.addEventListener('input', licz);
    licz();
  },
  // PIT-2: pomniejszenie zaliczek u 1–2 płatników (art. 31b) a wynik zeznania – etat + zlecenie u innej firmy
  'pit-2': async () => {
    const { obliczZwrot } = await import('./zwrot-pit');
    return (el) => {
      el.innerHTML = `<h3>Gdzie złożyć PIT-2?</h3>
        <label>Pensja z etatu brutto miesięcznie <output data-o="b"></output><input type="range" min="4800" max="15000" step="50" value="${el.dataset.brutto ?? 6000}" data-i="b"></label>
        <label>Zlecenie u innej firmy miesięcznie (0 – brak) <output data-o="z"></output><input type="range" min="0" max="6000" step="100" value="1500" data-i="z"></label>
        <label>PIT-2<select data-i="w"><option value="1">tylko u pracodawcy (300 zł)</option><option value="2">u obu po 150 zł (1/24)</option><option value="3">u obu po 300 zł</option><option value="0">nigdzie</option></select></label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement | HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const b = +i('b').value, zl_ = +i('z').value, wariant = i('w').value;
        o('b').textContent = zl(b); o('z').textContent = zl(zl_);
        const [redE, redZ] = wariant === '1' ? [300, 0] : wariant === '2' ? [150, 150] : wariant === '3' ? [300, 300] : [0, 0];
        // etat: składki społeczne 13,71%, koszty 250 zł; zlecenie u innej firmy przy etacie co najmniej minimalnym: bez składek społecznych, koszty 20%
        const spE = Math.round(b * 0.1371 * 100) / 100, dochE = Math.round(b - spE - 250);
        const zalE = Math.max(0, Math.round(dochE * 0.12 - redE));
        const dochZ = Math.round(zl_ * 0.8), zalZ = zl_ ? Math.max(0, Math.round(dochZ * 0.12 - redZ)) : 0;
        const nettoE = b - spE - Math.round((b - spE) * 0.09 * 100) / 100 - zalE;
        const w = obliczZwrot({ rok: 2026, zrodla: [
          { przychod: 12 * b, koszty: 3000, spoleczne: 12 * spE, zdrowotna: 12 * (b - spE) * 0.09, zaliczki: 12 * zalE },
          ...(zl_ ? [{ przychod: 12 * zl_, koszty: 12 * zl_ * 0.2, spoleczne: 0, zdrowotna: 12 * zl_ * 0.09, zaliczki: 12 * zalZ }] : []),
        ] });
        const rows: [string, number, number][] = [['zaliczki w roku', 12 * (zalE + zalZ), 0], ['podatek z zeznania', w.podatek, 2]];
        const max = Math.max(...rows.map((r) => r[1]), 1);
        o('s').innerHTML = rows.map(([n, v, k]) => `<div class="ws-wiersz"><span class="ws-et">${n}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${k})"></i></span><b>${zl(v)}</b></div>`).join('');
        o('werdykt').textContent = w.saldo > 0 ? `Zwrot w zeznaniu: ${zl(w.saldo)}` : w.saldo < 0 ? `Dopłata w zeznaniu: ${zl(-w.saldo)}` : 'Zeznanie na zero';
        const t = [`Z etatu na rękę ok. ${zl(nettoE)} miesięcznie.`];
        if (wariant === '0') t.push('Bez PIT-2 płacisz o 300 zł miesięcznie wyższe zaliczki – pieniądze wrócą dopiero w zwrocie podatku.');
        if (wariant === '3') t.push('Kwota zmniejszająca podatek przysługuje raz w roku (3600 zł) – PIT-2 na pełne 300 zł u dwóch płatników oznacza dopłatę.');
        if (wariant === '2') t.push('Podział 1/24 + 1/24 to razem 300 zł miesięcznie – tyle, ile wolno.');
        t.push('Uproszczenie: stałe kwoty przez cały 2026 r., zlecenie u innej firmy przy pensji co najmniej minimalnej (bez składek społecznych).');
        o('opis').textContent = t.join(' ');
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // ulgi w PIT za 2026: ile obniżą podatek – dochód na skali, internet, IKZE, darowizny, inne od dochodu, dzieci
  'ulgi-pit': async () => {
    const { obliczZwrot } = await import('./zwrot-pit');
    return (el) => {
      el.innerHTML = `<h3>Ile dadzą Ci ulgi w PIT za 2026 rok?</h3>
        <label>Dochód roczny (po kosztach i składkach) <output data-o="d"></output><input type="range" min="20000" max="250000" step="1000" value="${el.dataset.dochod ?? 70000}" data-i="d"></label>
        <label>Dzieci <output data-o="n"></output><input type="range" min="0" max="5" step="1" value="1" data-i="n"></label>
        <label class="przelacznik"><input type="checkbox" data-i="int" checked> ulga na internet (760 zł)</label>
        <label>Wpłaty na IKZE <output data-o="ik"></output><input type="range" min="0" max="11304" step="100" value="3000" data-i="ik"></label>
        <label>Darowizny i inne ulgi od dochodu (rehabilitacyjna, termomodernizacyjna) <output data-o="in"></output><input type="range" min="0" max="20000" step="100" value="0" data-i="in"></label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const d = +i('d').value, n = +i('n').value, ik = +i('ik').value, inn = +i('in').value, net = i('int').checked ? 760 : 0;
        o('d').textContent = zl(d); o('n').textContent = String(n); o('ik').textContent = zl(ik); o('in').textContent = zl(inn);
        // składki tak, by limit zwrotu ulgi na dzieci był realny dla etatu (ok. 13,71% przychodu + zdrowotna)
        const z = { przychod: d, koszty: 0, spoleczne: 0, zdrowotna: 0, zaliczki: 0 };
        const limitSkl = Math.round(d * 0.25);
        const baza = obliczZwrot({ rok: 2026, zrodla: [z] }).podatek;
        const krok = (x: Parameters<typeof obliczZwrot>[0]) => { const w = obliczZwrot(x); return w.podatek - w.ulgaZwrot; };
        const zr = [{ ...z, spoleczne: 0, zdrowotna: limitSkl }];
        const pInt = krok({ rok: 2026, zrodla: zr, internet: net });
        const pIk = krok({ rok: 2026, zrodla: zr, internet: net, ikze: ik });
        const pIn = krok({ rok: 2026, zrodla: zr, internet: net, ikze: ik, inne: inn });
        const pDz = krok({ rok: 2026, zrodla: zr, internet: net, ikze: ik, inne: inn, dzieci: n, sytuacja: 'malzenstwo', dochodMalzonka: 0 });
        const rows: [string, number, number][] = [['internet', baza - pInt, 0], ['IKZE', pInt - pIk, 2], ['inne od dochodu', pIk - pIn, 3], ['ulga na dzieci', pIn - pDz, 4]];
        const max = Math.max(...rows.map((r) => r[1]), 1);
        o('s').innerHTML = rows.map(([t, v, k]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${k})"></i></span><b>${zl(v)}</b></div>`).join('');
        o('werdykt').textContent = `Mniej podatku: ${zl(baza - pDz)}`;
        o('opis').textContent = `Podatek bez ulg ${zl(baza)}, z ulgami ${zl(pDz)}${pDz < 0 ? ' – ujemny wynik to zwrot niewykorzystanej ulgi na dzieci (do wysokości składek)' : ''}. Ulgi od dochodu dają ${d - Math.min(d, net + ik + inn) > 120000 ? '32%' : '12%'} odliczonej kwoty, ulga na dzieci – złotówka za złotówkę. Uproszczenie: skala, rozliczenie indywidualne; przy jednym dziecku limit 112 000 zł dochodu (jak u małżonków bez dochodu drugiej osoby).`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // ulga termomodernizacyjna: limit 53 000 zł na osobę, dotacje odejmowane, odliczanie do 6 lat; skala (z kwotą wolną) albo liniowy
  'ulga-termo': async () => {
    const { pit, podatekSkala } = await import('./ikze');
    return (el) => {
      el.innerHTML = `<h3>Ile odzyskasz z ulgi termomodernizacyjnej?</h3>
        <label>Wydatki z fakturami (brutto) <output data-o="w"></output><input type="range" min="5000" max="150000" step="1000" value="${el.dataset.wydatki ?? 60000}" data-i="w"></label>
        <label>Dotacja (np. Czyste Powietrze, Mój Prąd) <output data-o="t"></output><input type="range" min="0" max="80000" step="1000" value="20000" data-i="t"></label>
        <label>Dochód roczny (po kosztach i składkach) <output data-o="d"></output><input type="range" min="20000" max="250000" step="1000" value="80000" data-i="d"></label>
        <label>Kto odlicza<select data-i="k"><option value="1">jedna osoba (limit 53 000 zł)</option><option value="2">małżonkowie – współwłaściciele, po połowie</option></select></label>
        <label>Forma opodatkowania<select data-i="f"><option value="skala">skala 12/32%</option><option value="liniowy">podatek liniowy 19%</option></select></label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement | HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const p = pit(2026);
      const licz = () => {
        const wyd = +i('w').value, dot = +i('t').value, doch = +i('d').value, osoby = +i('k').value, liniowy = i('f').value === 'liniowy';
        o('w').textContent = zl(wyd); o('t').textContent = zl(dot); o('d').textContent = zl(doch);
        const odlNaOsobe = Math.min(Math.max(0, wyd - dot) / osoby, 53000);
        const podatek = (x: number) => (liniowy ? Math.round(Math.max(0, x) * 0.19) : Math.round(podatekSkala(Math.max(0, Math.round(x)), p)));
        const lata: number[] = [];
        let zostalo = odlNaOsobe;
        for (let r = 0; r < 7 && zostalo > 0.5; r++) { const teraz = Math.min(zostalo, doch); lata.push(osoby * (podatek(doch) - podatek(doch - teraz))); zostalo -= teraz; }
        const suma = lata.reduce((a, b) => a + b, 0);
        const max = Math.max(...lata, 1);
        o('s').innerHTML = lata.map((v, r) => `<div class="ws-wiersz"><span class="ws-et">${2026 + r} r.</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${r ? 2 : 0})"></i></span><b>${zl(v)}</b></div>`).join('');
        o('werdykt').textContent = `Mniej podatku: ${zl(suma)}`;
        const t = [`Odliczenie: ${zl(odlNaOsobe)}${osoby > 1 ? ' u każdego z małżonków' : ''} (wydatki minus dotacja${Math.max(0, wyd - dot) / osoby > 53000 ? ', ograniczone limitem 53 000 zł' : ''}).`];
        if (lata.length > 1) t.push(`Dochód nie wystarcza na całe odliczenie w jednym roku – resztę odliczasz w kolejnych latach (najdłużej 6 lat od końca roku pierwszego wydatku).`);
        if (!liniowy && doch <= 30000) t.push('Dochód mieści się w kwocie wolnej – ulga niewiele da.');
        t.push('Założenie: ten sam dochód w kolejnych latach, cały wydatek w 2026 r.');
        o('opis').textContent = t.join(' ');
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // ulga rehabilitacyjna: ryczałty 2280 zł (samochód, pies, przewodnik), środki chłonne do 2280 zł, leki ponad 100 zł/mies., reszta w faktycznej kwocie
  'ulga-rehab': async () => {
    const { pit, podatekSkala } = await import('./ikze');
    return (el) => {
      el.innerHTML = `<h3>Ile odliczysz w uldze rehabilitacyjnej?</h3>
        <label class="przelacznik"><input type="checkbox" data-i="auto" checked> samochód osobowy (ryczałt 2280 zł)</label>
        <label class="przelacznik"><input type="checkbox" data-i="pies"> pies asystujący (ryczałt 2280 zł)</label>
        <label class="przelacznik"><input type="checkbox" data-i="przew"> przewodnik osoby niewidomej (do 2280 zł)</label>
        <label>Leki zalecone przez specjalistę – miesięcznie <output data-o="l"></output><input type="range" min="0" max="1000" step="10" value="250" data-i="l"></label>
        <label>Pieluchomajtki, podkłady – rocznie <output data-o="p"></output><input type="range" min="0" max="5000" step="50" value="0" data-i="p"></label>
        <label>Turnusy, zabiegi, sprzęt, adaptacja mieszkania – rocznie <output data-o="r"></output><input type="range" min="0" max="30000" step="100" value="2000" data-i="r"></label>
        <label>Dochód roczny podatnika <output data-o="d"></output><input type="range" min="20000" max="200000" step="1000" value="60000" data-i="d"></label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const p = pit(2026);
      const licz = () => {
        const lm = +i('l').value, pm = +i('p').value, rm = +i('r').value, d = +i('d').value;
        o('l').textContent = zl(lm); o('p').textContent = zl(pm); o('r').textContent = zl(rm); o('d').textContent = zl(d);
        const ryczalty = (i('auto').checked ? 2280 : 0) + (i('pies').checked ? 2280 : 0) + (i('przew').checked ? 2280 : 0);
        const leki = Math.max(0, lm - 100) * 12, chlonne = Math.min(pm, 2280);
        const odl = ryczalty + leki + chlonne + rm;
        const rows: [string, number, number][] = [['ryczałty (bez rachunków)', ryczalty, 0], ['leki ponad 100 zł/mies.', leki, 2], ['środki chłonne', chlonne, 3], ['pozostałe wydatki', rm, 4]];
        const max = Math.max(...rows.map((r) => r[1]), 1);
        o('s').innerHTML = rows.map(([t, v, k]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${k})"></i></span><b>${zl(v)}</b></div>`).join('');
        const zysk = Math.round(podatekSkala(d, p)) - Math.round(podatekSkala(Math.max(0, d - odl), p));
        o('werdykt').textContent = `Odliczenie ${zl(odl)} – mniej podatku o ${zl(zysk)}`;
        o('opis').textContent = `Ulga zmniejsza dochód, więc oszczędność to 12% odliczenia (32% w drugim progu). Leki: liczy się nadwyżka ponad 100 zł w każdym miesiącu osobno – tu ${zl(Math.max(0, lm - 100))} miesięcznie.${pm > 2280 ? ' Środki chłonne – najwyżej 2280 zł rocznie.' : ''} Wydatki pokryte z PFRON, NFZ czy ZFŚS odejmij przed wpisaniem.`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // PIT emeryta: netto emerytury (zdrowotna 9%, zaliczka 12% − 300 zł) i czy trzeba składać zeznanie (PIT-40A / PIT-11A)
  'pit-emeryta': async () => {
    const { nettoEmerytury } = await import('./emerytura');
    return (el) => {
      const Q: [string, string][] = [
        ['ulgi', 'chcę odliczyć ulgę (np. rehabilitacyjną, darowizny)'],
        ['wsp', 'chcę rozliczyć się z małżonkiem albo jako samotny rodzic'],
        ['praca', 'obok emerytury praca w 2026 r. (etat, zlecenie)'],
        ['11a', 'ZUS przysłał PIT-11A zamiast PIT-40A'],
        ['najem', 'wynajmuję mieszkanie (najem prywatny)'],
        ['zagr', 'mam emeryturę z zagranicy opodatkowaną w Polsce (niemieckiej z Deutsche Rentenversicherung nie zaznaczaj)'],
        ['kap', 'sprzedaż akcji albo mieszkania przed upływem 5 lat'],
      ];
      el.innerHTML = `<h3>Czy jako emeryt musisz składać PIT za 2026 rok?</h3>
        <label>Emerytura brutto miesięcznie <output data-o="e"></output><input type="range" min="1980" max="8000" step="10" value="${el.dataset.emerytura ?? 3500}" data-i="e"></label>
        ${Q.map(([k, n]) => `<label class="przelacznik"><input type="checkbox" data-i="${k}"> ${n}</label>`).join('')}
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const e = +i('e').value; o('e').textContent = zl(e);
        const netto = nettoEmerytury(e), zdr = Math.round(e * 0.09 * 100) / 100, pod = Math.round((e - netto - zdr) * 100) / 100;
        const rows: [string, number, number][] = [['na rękę', netto, 0], ['składka zdrowotna 9%', zdr, 2], ['zaliczka na podatek', Math.max(0, pod), 3]];
        const max = Math.max(...rows.map((r) => r[1]), 1);
        o('s').innerHTML = rows.map(([t, v, k]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${k})"></i></span><b>${zl(v)}</b></div>`).join('');
        const f: string[] = [];
        if (i('zagr').checked) f.push('PIT-36 (emerytura z zagranicy + PIT/ZG)');
        else if (i('ulgi').checked || i('wsp').checked || i('praca').checked || i('11a').checked) f.push('PIT-37 (z danymi z PIT-40A / PIT-11A)');
        if (i('najem').checked) f.push('PIT-28 (najem)');
        if (i('kap').checked) f.push('PIT-38 lub PIT-39');
        o('werdykt').textContent = f.length ? `Złóż: ${f.join(', ')}` : 'Nie musisz nic składać';
        o('opis').textContent = (f.length ? 'Termin: 15 lutego – 30 kwietnia 2027 r. ' : 'ZUS rozliczy podatek w PIT-40A (do końca lutego 2027 r.) – to Twoje roczne rozliczenie. ') + `Emerytura do 2500 zł brutto miesięcznie jest wolna od podatku; płacisz tylko składkę zdrowotną.${i('11a').checked ? ' PIT-11A zamiast PIT-40A oznacza zwykle nadpłatę zaliczek albo złożony wcześniej wniosek – zeznanie musisz złożyć samodzielnie, inaczej nadpłata nie wróci.' : ''}`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // świąteczne od pracodawcy: premia / bon / pieniądze lub paczka z ZFŚS (zwolnienie PIT do 1000 zł, bez ZUS) / paczka od firmy bez ZFŚS
  'swiateczne': async () => (el) => {
    el.innerHTML = `<h3>Ile zostanie z prezentu świątecznego od pracodawcy?</h3>
      <label>Wartość <output data-o="v"></output><input type="range" min="100" max="3000" step="50" value="${el.dataset.wartosc ?? 500}" data-i="v"></label>
      <label>Forma<select data-i="f"><option value="premia">premia pieniężna</option><option value="zfssPln">pieniądze z ZFŚS</option><option value="zfssPaczka">paczka z ZFŚS</option><option value="zfssBon">bon lub karta z ZFŚS</option><option value="firma">paczka/bon – firma bez ZFŚS</option></select></label>
      <label>Inne świadczenia z ZFŚS w 2026 r. (wczasy pod gruszą, dopłaty) <output data-o="u"></output><input type="range" min="0" max="2000" step="50" value="0" data-i="u"></label>
      <div class="wz-slupki" data-o="s"></div>
      <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
    const i = (k: string) => el.querySelector<HTMLInputElement | HTMLSelectElement>(`[data-i="${k}"]`)!;
    const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
    const r2 = (n: number) => Math.round(n * 100) / 100;
    const licz = () => {
      const v = +i('v').value, f = i('f').value, u = +i('u').value;
      o('v').textContent = zl(v); o('u').textContent = zl(u);
      let zus = 0, zdr = 0, pit = 0, zusF = 0;
      if (f === 'premia' || f === 'firma') { zus = r2(v * 0.1371); zdr = r2((v - zus) * 0.09); pit = Math.round((v - zus) * 0.12); zusF = r2(v * 0.2048); }
      else if (f === 'zfssBon') pit = Math.round(v * 0.12);
      else { const wolne = Math.max(0, 1000 - u); pit = Math.round(Math.max(0, v - wolne) * 0.12); }
      const netto = r2(v - zus - zdr - pit);
      const rows: [string, number, number][] = [['dla pracownika', netto, 0], ['składki pracownika', r2(zus + zdr), 2], ['podatek', pit, 3]];
      const max = Math.max(v, 1);
      o('s').innerHTML = rows.map(([t, x, k]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((x / max) * 100).toFixed(1)}%;--k:var(--w${k})"></i></span><b>${zl(x)}</b></div>`).join('');
      o('werdykt').textContent = f === 'premia' ? `Na rękę: ${zl(netto)}` : `Podatek i składki: ${zl(r2(v - netto))}`;
      const t: string[] = [];
      if (f === 'premia') t.push(`Premia to wynagrodzenie – pełne składki i podatek (12%, w drugim progu 32%). Firmę kosztuje ${zl(r2(v + zusF))}.`);
      if (f === 'firma') t.push(`Bez ZFŚS prezent jest przychodem pracownika – podatek i składki potrąca się z pensji. Firmę kosztuje ${zl(r2(v + zusF))}.`);
      if (f === 'zfssBon') t.push('Bony z ZFŚS nie korzystają ze zwolnienia z PIT (przepis wyłącza bony, talony i inne znaki) – ale nie ma od nich składek ZUS.');
      if (f === 'zfssPln' || f === 'zfssPaczka') t.push(`Świadczenia z ZFŚS są zwolnione z PIT do 1000 zł rocznie łącznie${u ? ` – wykorzystano już ${zl(Math.min(u, 1000))}` : ''}; ZUS nie ma.`);
      o('opis').textContent = t.join(' ') + ' Uproszczenie: pierwszy próg podatkowy, bez PPK.';
    };
    el.addEventListener('input', licz);
    licz();
  },
  // KSeF od 2027: czy obowiązek dotyczy firmy i jaka maksymalna kara za fakturę poza KSeF od 1.01.2028 (Dz.U. 2026 poz. 1745; art. 106ni: 100% VAT albo 18,7% należności)
  'ksef': async () => (el) => {
    el.innerHTML = `<h3>Czy od 2027 roku musisz wystawiać faktury w KSeF?</h3>
      <label>Komu sprzedajesz<select data-i="k"><option value="firmy">firmom (B2B)</option><option value="oba">firmom i osobom prywatnym</option><option value="konsumenci">tylko osobom prywatnym</option></select></label>
      <label>VAT<select data-i="v"><option value="czynny">czynny podatnik VAT</option><option value="zw">zwolniony z VAT (do 240 000 zł)</option></select></label>
      <label>Kwota faktury brutto <output data-o="b"></output><input type="range" min="100" max="50000" step="100" value="${el.dataset.kwota ?? 5000}" data-i="b"></label>
      <div class="wz-slupki" data-o="s"></div>
      <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
    const i = (k: string) => el.querySelector<HTMLInputElement | HTMLSelectElement>(`[data-i="${k}"]`)!;
    const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
    const licz = () => {
      const k = i('k').value, czynny = i('v').value === 'czynny', b = +i('b').value;
      o('b').textContent = zl(b);
      const vat = czynny ? Math.round((b - b / 1.23) * 100) / 100 : 0;
      const kara = czynny ? vat : Math.round(b * 0.187 * 100) / 100;
      const rows: [string, number, number][] = [['kwota faktury', b, 0], [czynny ? 'VAT na fakturze (23%)' : 'bez VAT', vat, 2], ['kara od 2028 r. (do)', kara, 1]];
      const max = Math.max(b, 1);
      o('s').innerHTML = rows.map(([t, v, c]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${c})"></i></span><b>${zl(v)}</b></div>`).join('');
      if (k === 'konsumenci') {
        o('werdykt').textContent = 'KSeF nie jest obowiązkowy';
        o('opis').textContent = 'Faktury dla osób prywatnych możesz wystawiać poza KSeF (papierowo albo jako PDF) – albo w KSeF, jeśli tak wygodniej. Faktury od dostawców i tak odbierasz w KSeF.';
        return;
      }
      o('werdykt').textContent = 'Tak – od 1 stycznia 2027 r.';
      o('opis').textContent = `${czynny ? '' : 'Zwolnienie z VAT nie zwalnia z KSeF – kończy się wyjątek dla sprzedaży do 10 000 zł miesięcznie. '}W 2027 r. kar jeszcze nie ma. Od 2028 r. za fakturę dla firmy poza KSeF grozi kara do ${czynny ? '100% VAT z faktury' : '18,7% kwoty należności'} – tu do ${zl(kara)}.${k === 'oba' ? ' Faktury dla konsumentów możesz nadal wystawiać poza KSeF.' : ''}`;
    };
    el.addEventListener('input', licz);
    licz();
  },
  // wspólne rozliczenie: dwa dochody (po kosztach i składkach) → podatek osobno vs razem (2 × podatek od połowy)
  'wspolne': async () => {
    const { pit, podatekSkala } = await import('./ikze');
    return (el) => {
      el.innerHTML = `<h3>Ile zyskacie na wspólnym rozliczeniu?</h3>
        <label>Dochód pierwszej osoby (po kosztach i składkach) <output data-o="a"></output><input type="range" min="0" max="300000" step="1000" value="${el.dataset.a ?? 150000}" data-i="a"></label>
        <label>Dochód drugiej osoby <output data-o="b"></output><input type="range" min="0" max="300000" step="1000" value="${el.dataset.b ?? 20000}" data-i="b"></label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const p = pit(2026);
      const t = (x: number) => Math.round(podatekSkala(Math.round(x), p));
      const licz = () => {
        const a = +i('a').value, b = +i('b').value;
        o('a').textContent = zl(a); o('b').textContent = zl(b);
        const osobno = t(a) + t(b), razem = 2 * t((a + b) / 2), zysk = osobno - razem;
        const max = Math.max(osobno, 1);
        o('s').innerHTML = [['osobno', osobno, 1], ['wspólnie', razem, 0]].map(([n, v, k]) => `<div class="ws-wiersz"><span class="ws-et">${n}</span><span class="ws-pasek"><i style="--w:${((+v / max) * 100).toFixed(1)}%;--k:var(--w${k})"></i></span><b>${zl(+v)}</b></div>`).join('');
        o('werdykt').textContent = zysk > 0 ? `Zyskujecie ${zl(zysk)}` : 'Wspólne rozliczenie nic nie zmienia';
        const pow: string[] = [];
        const mn = Math.min(a, b), mx = Math.max(a, b);
        if (zysk > 0 && mn < 30000) pow.push(`niewykorzystana kwota wolna mniej zarabiającej osoby (${zl(30000 - mn)} dochodu bez podatku)`);
        if (zysk > 0 && mx > 120000) pow.push('przesunięcie części dochodu z progu 32% do 12%');
        o('opis').textContent = zysk > 0 ? `Skąd korzyść: ${pow.join(' i ')}. Najwięcej zyskuje się, gdy jedno zarabia ponad 120 000 zł, a drugie mniej albo wcale.` : 'Oboje mieścicie się w tym samym progu i każde wykorzystuje swoją kwotę wolną – podatek wychodzi taki sam. Wspólne rozliczenie nie szkodzi, ale też nie pomaga.';
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // 13. i 14. emerytura 2027 – kwota zależy od wskaźnika waloryzacji (najniższa emerytura od 1 marca); 14. maleje powyżej 2900 zł
  '13-emerytura': async () => {
    const { obliczWaloryzacje, WARIANTY } = await import('./waloryzacja');
    return (el) => {
      el.innerHTML = `<h3>Ile wyniesie Twoja 13. i 14. emerytura w 2027 roku?</h3>
        <label>Emerytura brutto (luty 2027) <output data-o="e"></output><input type="range" min="1980" max="6000" step="10" value="${el.dataset.emerytura ?? 3000}" data-i="e"></label>
        <label>Wskaźnik waloryzacji od 1 marca<select data-i="w">${WARIANTY.map((v, k) => `<option value="${v.wskaznik}"${k === 0 ? ' selected' : ''}>${String(v.wskaznik).replace('.', ',')}% – ${v.opis}</option>`).join('')}</select></label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement | HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const e = +i('e').value, w = obliczWaloryzacje(e, +i('w').value);
        o('e').textContent = zl(e);
        const rows: [string, number, number][] = [['13. emerytura brutto', w.trzynasta.brutto, 0], ['13. na rękę', w.trzynasta.netto, 2], ['14. emerytura brutto', w.czternasta.brutto, 3], ['14. na rękę', w.czternasta.netto, 4]];
        const max = Math.max(...rows.map((r) => r[1]), 1);
        o('s').innerHTML = rows.map(([t, v, k]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${k})"></i></span><b>${zl(v)}</b></div>`).join('');
        o('werdykt').textContent = `13. emerytura: ${zl(w.trzynasta.netto)} na rękę w kwietniu`;
        o('opis').textContent = `Tyle wynosi najniższa emerytura od 1 marca 2027 r. (${zl(w.najnizsza)} brutto) – 13. emerytura jest taka sama dla wszystkich. ${w.czternasta.brutto > 0 ? `14. emerytura (jesienią): ${zl(w.czternasta.brutto)} brutto${w.po.brutto > 2900 ? ' – pomniejszona o nadwyżkę emerytury ponad 2900 zł' : ' – w pełnej wysokości'}.` : '14. emerytura nie przysługuje – świadczenie jest za wysokie.'} Na rękę po składce zdrowotnej 9% i podatku 12%.`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // ulga na powrót: warunki (art. 21 ust. 43) i porównanie startu od roku przeprowadzki albo od roku następnego
  'powrot': async () => {
    const { planUlgi, sprawdzWarunki } = await import('./powrot');
    return (el) => {
      const teraz = new Date().getFullYear();
      const lata = [2021, 2022, 2023, 2024, 2025, 2026, 2027, 2028].filter((r) => r <= teraz + 1);
      const mies = ['styczeń', 'luty', 'marzec', 'kwiecień', 'maj', 'czerwiec', 'lipiec', 'sierpień', 'wrzesień', 'październik', 'listopad', 'grudzień'];
      el.innerHTML = `<h3>Ile da Ci ulga na powrót?</h3>
        <label>Rok przeprowadzki do Polski<select data-i="r">${lata.map((r) => `<option value="${r}"${r === Math.min(teraz, 2027) ? ' selected' : ''}>${r === 2021 ? '2021 lub wcześniej' : r}</option>`).join('')}</select></label>
        <label>Miesiąc przeprowadzki<select data-i="m">${mies.map((m, k) => `<option value="${k + 1}"${k === 8 ? ' selected' : ''}>${m}</option>`).join('')}</select></label>
        <label>Pensja w Polsce brutto miesięcznie <output data-o="b"></output><input type="range" min="4800" max="30000" step="100" value="${el.dataset.brutto ?? 9000}" data-i="b"></label>
        <label>Obywatelstwo<select data-i="o"><option value="pl">polskie</option><option value="karta">Karta Polaka</option><option value="ue">UE, EOG, Szwajcaria</option><option value="lista">inne – kraj z listy*</option><option value="inne">inne – kraj spoza listy</option></select></label>
        <label>Pełne lata za granicą przed rokiem powrotu<select data-i="z"><option value="1">1</option><option value="2">2</option><option value="3" selected>3 lub więcej</option></select></label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement | HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const zakres = (s: number) => `${s}–${s + 3}`;
      const licz = () => {
        const r = +i('r').value, m = +i('m').value, b = +i('b').value;
        o('b').textContent = zl(b);
        const w = sprawdzWarunki({ rokPrzeprowadzki: r, latZaGranica: +i('z').value, obywatelstwo: i('o').value as 'pl' });
        if (!w.ok) {
          o('s').innerHTML = '';
          o('werdykt').textContent = 'Ulga na powrót nie przysługuje';
          o('opis').textContent = w.powody.join(' ');
          return;
        }
        const p = planUlgi(r, m, b);
        const rows: [string, number, number][] = [[`od ${r} (${zakres(r)})`, p.od.suma, 0], [`od ${r + 1} (${zakres(r + 1)})`, p.nastepny.suma, 2]];
        const max = Math.max(...rows.map((x) => x[1]), 1);
        o('s').innerHTML = rows.map(([t, v, k]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${k})"></i></span><b>${zl(v)}</b></div>`).join('');
        const lepszy = p.nastepny.suma > p.od.suma + 50 ? p.nastepny : p.od;
        o('werdykt').textContent = `Lepiej od ${lepszy.start} r. – ok. ${zl(lepszy.suma)} mniej podatku przez 4 lata`;
        const t = [`Pełny rok daje ok. ${zl(p.nastepny.lata[0].oszczednosc)} (${zl(p.nastepny.lata[0].oszczednosc / 12)} miesięcznie).`];
        if (lepszy === p.nastepny) t.push(`W ${r} r. pracujesz w Polsce tylko ${13 - m} mies. – ulga dałaby wtedy ${zl(p.od.lata[0].oszczednosc)}, więc opłaca się zacząć od ${r + 1} r. i mieć 4 pełne lata.`);
        else t.push('Przy przeprowadzce na początku roku pierwszy rok daje pełną korzyść, a ulga działa od razu.');
        if (lepszy.start < teraz) t.push(`Za lata już rozliczone ulgę można ująć w korekcie zeznania.`);
        t.push('Uproszczenie: etat ze stałą pensją, stawki z 2026 r.');
        o('opis').textContent = t.join(' ');
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // odprawa emerytalna: Kodeks pracy (1 pensja) albo przepisy szczególne (nauczyciele, samorząd, urzędy, służba cywilna)
  'odprawa-emerytalna': async () => {
    const { pensjeEmerytalnej } = await import('./odprawa');
    return (el) => {
      el.innerHTML = `<h3>Ile wyniesie Twoja odprawa emerytalna?</h3>
        <label>Gdzie pracujesz?<select data-i="s"><option value="kp">firma prywatna, inne (Kodeks pracy)</option><option value="nauczyciel">szkoła – nauczyciel</option><option value="samorzad">urząd gminy, powiatu, województwa</option><option value="urzednik">urząd państwowy (urzędnik)</option><option value="sc">służba cywilna</option></select></label>
        <label><span data-o="lt">Staż pracy (wszystkie umowy)</span> <output data-o="l"></output><input type="range" min="0" max="45" step="1" value="25" data-i="l"></label>
        <label>Wynagrodzenie miesięczne (jak do urlopu) <output data-o="w"></output><input type="range" min="4800" max="15000" step="50" value="${el.dataset.pensja ?? 7000}" data-i="w"></label>
        <label class="przelacznik"><input type="checkbox" data-i="p"> Dochód w roku odejścia przekroczy 120 000 zł (zaliczka 32%)</label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const s = i('s').value as 'kp', l = +i('l').value, w = +i('w').value, stawka = i('p').checked ? 0.32 : 0.12;
        o('lt').textContent = s === 'sc' ? 'Lata w służbie cywilnej' : s === 'urzednik' ? 'Lata pracy w urzędach' : 'Staż pracy (wszystkie umowy)';
        o('l').textContent = `${l} ${l === 1 ? 'rok' : l % 10 >= 2 && l % 10 <= 4 && (l % 100 < 12 || l % 100 > 14) ? 'lata' : 'lat'}`;
        o('w').textContent = zl(w);
        const n = pensjeEmerytalnej(s, l), brutto = n * w, pit = Math.round(brutto * stawka), netto = brutto - pit;
        const rows: [string, number, number][] = [['odprawa brutto', brutto, 0], ['na rękę', netto, 2], ...(s === 'kp' ? [] : [['z Kodeksu pracy', w, 4] as [string, number, number]])];
        const max = Math.max(...rows.map((r) => r[1]), 1);
        o('s').innerHTML = rows.map(([t, v, k]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${k})"></i></span><b>${zl(v)}</b></div>`).join('');
        const sl = (k: number) => (k === 1 ? 'pensja' : k < 5 ? 'pensje' : 'pensji'), slowo = sl(n);
        o('werdykt').textContent = `${n} ${slowo} – ${zl(netto)} na rękę`;
        const t: string[] = [];
        if (s === 'kp') t.push('Kodeks pracy gwarantuje 1 pensję – więcej może dać układ zbiorowy lub regulamin wynagradzania.');
        else if (s === 'sc') t.push(l >= 20 ? 'Po 20 latach w służbie cywilnej – 6 pensji (art. 94 ustawy o służbie cywilnej).' : `3 pensje bez względu na staż, a po 20 latach w służbie cywilnej – 6 (brakuje ${20 - l} ${20 - l === 1 ? 'roku' : 'lat'}).`);
        else {
          const nast = l < 10 ? 10 : l < 15 ? 15 : l < 20 ? 20 : 0;
          t.push(n === 1 ? 'Poniżej 10 lat pracy przepisy szczególne nie dają odprawy – przyjmuje się 1 pensję z Kodeksu pracy.' : `Po ${l >= 20 ? 20 : l >= 15 ? 15 : 10} latach pracy – ${n} ${slowo}.`);
          if (nast) t.push(`Po ${nast} latach ${pensjeEmerytalnej(s, nast) < 5 ? 'będą' : 'będzie'} ${pensjeEmerytalnej(s, nast)} ${sl(pensjeEmerytalnej(s, nast))}${nast - l <= 2 ? ` – brakuje tylko ${nast - l} ${nast - l === 1 ? 'roku' : 'lat'}` : ''}.`);
        }
        t.push(`Bez składek ZUS i zdrowotnej, zaliczka na podatek ${Math.round(stawka * 100)}%: ${zl(pit)}.`);
        o('opis').textContent = t.join(' ');
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // planer długich weekendów: budżet urlopu na jeden wyjazd → najlepsze okresy przy każdym święcie
  'dni-wolne': async () => {
    const { najlepsze, listaSwiat } = await import('./dni-wolne');
    return (el) => {
      const rok = +(el.dataset.rok ?? 2027);
      const M = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
      const dt = (iso: string) => `${+iso.slice(8)} ${M[+iso.slice(5, 7) - 1]}${+iso.slice(0, 4) !== rok ? ` ${iso.slice(0, 4)}` : ''}`;
      el.innerHTML = `<h3>Jak zaplanować długie weekendy w ${rok} roku?</h3>
        <label>Dni urlopu na jeden wyjazd <output data-o="b"></output><input type="range" min="1" max="8" step="1" value="${el.dataset.urlop ?? 4}" data-i="b"></label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = el.querySelector<HTMLInputElement>('[data-i="b"]')!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const b = +i.value;
        o('b').textContent = `${b} ${b === 1 ? 'dzień' : 'dni'}`;
        const l = najlepsze(rok, b).filter((x) => x.urlop > 0);
        const max = Math.max(...l.map((x) => x.dni), 1);
        const top = [...l].sort((a, c) => c.dni / c.urlop - a.dni / a.urlop || c.dni - a.dni)[0];
        o('s').innerHTML = l.map((x) => `<div class="ws-wiersz"><span class="ws-et">${dt(x.od)} – ${dt(x.do)}</span><span class="ws-pasek"><i style="--w:${((x.dni / max) * 100).toFixed(1)}%;--k:var(--w${x === top ? 2 : 0})"></i></span><b>${x.dni} dni</b></div>`).join('');
        if (!top) { o('werdykt').textContent = ''; o('opis').textContent = ''; return; }
        o('werdykt').textContent = `Najlepiej: ${dt(top.od)} – ${dt(top.do)}, ${top.dni} dni wolnego za ${top.urlop} ${top.urlop === 1 ? 'dzień' : 'dni'} urlopu`;
        const sob = listaSwiat(rok).filter((s) => s.sobota).map((s) => dt(s.data));
        o('opis').textContent = `Urlop: ${top.dniUrlopu.map(dt).join(', ')}. Zielony pasek – najwięcej dni wolnego za 1 dzień urlopu.${sob.length ? ` Do tego dochodzi dzień wolny za święto w sobotę (${sob.join(', ')}) – jego termin wyznacza pracodawca.` : ''}`;
      };
      i.addEventListener('input', licz);
      licz();
    };
  },
  // praca w święto: dzień wolny albo normalne wynagrodzenie + dodatek 100% (art. 151¹¹ KP)
  'praca-w-swieto': async () => {
    const { pracaWSwieto, listaSwiat } = await import('./dni-wolne');
    return (el) => {
      const rok = +(el.dataset.rok ?? 2027);
      const M = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
      const sw = listaSwiat(rok);
      el.innerHTML = `<h3>Ile dostaniesz za pracę w święto?</h3>
        <label>Święto<select data-i="s">${sw.map((s, k) => `<option value="${k}"${s.data.endsWith('12-24') ? ' selected' : ''}>${+s.data.slice(8)} ${M[+s.data.slice(5, 7) - 1]} – ${s.nazwa.replace(' Bożego Narodzenia', '').replace('Narodowe ', '').replace(' (1. dzień)', '').replace(' (2. dzień)', ' – 2. dzień').replace('Święto Konstytucji 3 Maja', '3 Maja')}</option>`).join('')}</select></label>
        <label>Pensja zasadnicza brutto <output data-o="p"></output><input type="range" min="4800" max="15000" step="50" value="${el.dataset.pensja ?? 6000}" data-i="p"></label>
        <label>Godziny pracy w święto <output data-o="g"></output><input type="range" min="1" max="12" step="1" value="8" data-i="g"></label>
        <label class="przelacznik"><input type="checkbox" data-i="w"> Pracodawca da inny dzień wolny w okresie rozliczeniowym</label>
        <div class="wz-slupki" data-o="sl"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const s = sw[+i('s').value], p = +i('p').value, g = +i('g').value, wolne = i('w').checked;
        o('p').textContent = zl(p); o('g').textContent = `${g} h`;
        const r = pracaWSwieto({ pensja: p, rok, miesiac: +s.data.slice(5, 7), godziny: g, dzienWolny: wolne });
        const bez = pracaWSwieto({ pensja: p, rok, miesiac: +s.data.slice(5, 7), godziny: g, dzienWolny: false });
        const rows: [string, number, number][] = [['wynagrodzenie za godziny', bez.normalne, 0], ['dodatek 100%', bez.dodatek, 2]];
        const max = Math.max(bez.brutto, 1);
        o('sl').innerHTML = wolne ? '' : rows.map(([t, v, k]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${k})"></i></span><b>${zl(v)}</b></div>`).join('');
        o('werdykt').textContent = wolne ? 'Dzień wolny zamiast dodatku – pensja bez zmian' : `${zl(r.brutto)} brutto ekstra (ok. ${zl(r.netto)} na rękę)`;
        const t = [`Stawka godzinowa: ${r.stawka.toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} zł (pensja / ${r.wymiar} h wymiaru w ${['styczniu', 'lutym', 'marcu', 'kwietniu', 'maju', 'czerwcu', 'lipcu', 'sierpniu', 'wrześniu', 'październiku', 'listopadzie', 'grudniu'][+s.data.slice(5, 7) - 1]} ${rok} r.).`];
        if (wolne) t.push(`Za ${g} h pracy w święto pracodawca daje cały dzień wolny w okresie rozliczeniowym – bez dodatkowych pieniędzy. Bez dnia wolnego byłoby to ${zl(bez.brutto)} brutto.`);
        else t.push('Bez dnia wolnego za każdą godzinę należy się normalne wynagrodzenie i dodatek 100% (art. 151¹¹ § 3 KP).');
        o('opis').textContent = t.join(' ');
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // 1,5% podatku dla OPP (art. 45c ustawy o PIT, art. 21b ustawy o ryczałcie): od podatku należnego, w dół do 10 groszy
  '1-5-procent': async () => {
    const { obliczRok } = await import('./wynagrodzenie');
    return (el) => {
      el.innerHTML = `<h3>Ile przekażesz organizacji z 1,5% podatku?</h3>
        <label>Źródło dochodu<select data-i="z"><option value="p">pensja z etatu</option><option value="e">emerytura lub renta</option></select></label>
        <label><span data-o="lt">Pensja brutto miesięcznie</span> <output data-o="k"></output><input type="range" min="2000" max="20000" step="100" value="${el.dataset.kwota ?? 7000}" data-i="k"></label>
        <label class="przelacznik"><input type="checkbox" data-i="m"> Ulga zerowego PIT (do 26 lat, na powrót, 4+, senior)</label>
        <div class="wz-wynik"><small>Organizacja dostanie</small><b data-o="w"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const e = i('z').value === 'e', k = +i('k').value, m = i('m').checked;
        o('lt').textContent = e ? 'Emerytura brutto miesięcznie' : 'Pensja brutto miesięcznie';
        o('k').textContent = zl(k);
        let podatek: number;
        if (e) {
          // emerytura: podatek 12% od przychodu po odjęciu kwoty zmniejszającej 3600 zł (składki zdrowotnej się nie odlicza)
          const przychod = 12 * k, zw = m ? Math.min(przychod, 85528) : 0;
          podatek = Math.max(0, Math.round(Math.round(przychod - zw) * 0.12 - 3600));
        } else podatek = obliczRok({ rok: 2026, brutto: k, pit2: 300, zwolnienie: m ? 'mlodzi' : 'brak' }).pit37.podatek;
        const kwota = Math.floor(podatek * 0.015 * 10) / 10;
        o('w').textContent = kwota > 0 ? `${kwota.toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} zł` : '0 zł';
        o('opis').textContent = kwota > 0
          ? `1,5% z ${zl(podatek)} podatku za 2026 r. Ty nie płacisz nic więcej – zwrot lub dopłata w zeznaniu się nie zmienia.${e ? ' Przy samym PIT-40A wystarczy oświadczenie PIT-OP do 30 kwietnia.' : ''}`
          : 'Podatek należny wynosi 0 zł – nie ma z czego przekazać 1,5%. Organizację można wesprzeć bezpośrednio, np. wpłatą lub wolontariatem.';
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // trzynastka w budżetówce: 8,5% rocznych zarobków, minimum 6 miesięcy pracy (z wyjątkami), L4 obniża podstawę
  'trzynastka': async () => {
    const { obliczTrzynastke } = await import('./trzynastka');
    return (el) => {
      el.innerHTML = `<h3>Ile wyniesie Twoja trzynastka za 2026 rok?</h3>
        <label>Pensja brutto miesięcznie (z dodatkami) <output data-o="p"></output><input type="range" min="4800" max="15000" step="50" value="${el.dataset.pensja ?? 6000}" data-i="p"></label>
        <label>Miesiące pracy u pracodawcy w 2026 r. <output data-o="m"></output><input type="range" min="1" max="12" step="1" value="12" data-i="m"></label>
        <label>Miesiące na L4 lub zasiłku <output data-o="l"></output><input type="range" min="0" max="6" step="0.5" value="0" data-i="l"></label>
        <label class="przelacznik" data-o="wy"><input type="checkbox" data-i="w"> Krócej niż 6 miesięcy, ale z wyjątkiem (np. emerytura, urlop rodzicielski, likwidacja)</label>
        <label class="przelacznik"><input type="checkbox" data-i="t"> Dochód w 2027 r. ponad 120 000 zł (zaliczka 32%)</label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const p = +i('p').value, m = +i('m').value, l = Math.min(+i('l').value, m);
        o('p').textContent = zl(p); o('m').textContent = String(m); o('l').textContent = String(l).replace('.', ',');
        o('wy').style.display = m < 6 ? '' : 'none';
        const r = obliczTrzynastke({ pensja: p, miesiace: m, l4: l, wyjatek: i('w').checked, prog32: i('t').checked });
        if (r.powod) {
          o('s').innerHTML = '';
          o('werdykt').textContent = 'Trzynastka nie przysługuje';
          o('opis').textContent = 'Przy pracy krótszej niż 6 miesięcy trzynastka należy się tylko w wyjątkach z art. 2 ust. 3 ustawy – np. przy przejściu na emeryturę, urlopie macierzyńskim, rodzicielskim lub wychowawczym, likwidacji pracodawcy, a nauczycielom przy zatrudnieniu zgodnym z organizacją roku szkolnego.';
          return;
        }
        const rows: [string, number, number][] = [['brutto', r.brutto, 0], ['ZUS i zdrowotna', r.spoleczne + r.zdrowotna, 4], ['podatek', r.pit, 3], ['na rękę', r.netto, 2]];
        const max = Math.max(r.brutto, 1);
        o('s').innerHTML = rows.map(([t, v, k]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${k})"></i></span><b>${zl(v)}</b></div>`).join('');
        o('werdykt').textContent = `${zl(r.netto)} na rękę (${zl(r.brutto)} brutto)`;
        o('opis').textContent = `8,5% z ${zl(r.podstawa)} wynagrodzenia za 2026 r.${l > 0 ? ' Wynagrodzenie chorobowe i zasiłki nie wchodzą do podstawy, więc L4 obniża trzynastkę.' : ''} Wypłata do 31 marca 2027 r.`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // podatek od nieruchomości 2027: mieszkanie albo dom, grunt, inne budynki; stawki maksymalne albo gminy; raty
  'podatek-nieruchomosci': async () => {
    const { podatekNieruchomosci, STAWKI_MAX } = await import('./podatek-nieruchomosci');
    return (el) => {
      const s = STAWKI_MAX[2027];
      const f2 = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      el.innerHTML = `<h3>Ile zapłacisz podatku od nieruchomości w 2027 roku?</h3>
        <label>Rodzaj<select data-i="t"><option value="m">mieszkanie w bloku</option><option value="d">dom</option></select></label>
        <label>Powierzchnia użytkowa (m²) <output data-o="p"></output><input type="range" min="20" max="300" step="1" value="${el.dataset.pow ?? 60}" data-i="p"></label>
        <label data-o="nl">Skosy poddasza 1,40–2,20 m (m²) <output data-o="n"></output><input type="range" min="0" max="80" step="1" value="0" data-i="n"></label>
        <label><span data-o="gt">Udział w gruncie pod blokiem (m²)</span> <output data-o="g"></output><input type="range" min="0" max="3000" step="5" value="25" data-i="g"></label>
        <label data-o="il">Garaż wolnostojący, budynek gospodarczy (m²) <output data-o="i"></output><input type="range" min="0" max="100" step="1" value="0" data-i="i"></label>
        <label>Stawka gminy za m² mieszkania (maks. ${f2(s.mieszkalne)} zł)<input type="number" min="0" max="${s.mieszkalne}" step="0.01" value="${s.mieszkalne}" data-i="sm"></label>
        <label>Stawka gminy za m² gruntu (maks. ${f2(s.gruntPozostaly)} zł)<input type="number" min="0" max="${s.gruntPozostaly}" step="0.01" value="${s.gruntPozostaly}" data-i="sg"></label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      let typ = '';
      const licz = () => {
        const dom = i('t').value === 'd';
        if (i('t').value !== typ) { typ = i('t').value; i('g').value = dom ? '800' : '25'; i('p').value = dom ? '140' : '60'; }
        o('nl').style.display = dom ? '' : 'none'; o('il').style.display = dom ? '' : 'none';
        o('gt').textContent = dom ? 'Działka (m²)' : 'Udział w gruncie pod blokiem (m²)';
        const sm = Math.min(+i('sm').value || 0, s.mieszkalne), sg = Math.min(+i('sg').value || 0, s.gruntPozostaly);
        const r = podatekNieruchomosci({ mieszkalne: +i('p').value, niskie: dom ? +i('n').value : 0, grunt: +i('g').value, inne: dom ? +i('i').value : 0, stawki: { mieszkalne: sm, gruntPozostaly: sg } });
        o('p').textContent = i('p').value; o('n').textContent = i('n').value; o('g').textContent = i('g').value; o('i').textContent = i('i').value;
        const rows: [string, number, number][] = [['budynek', r.budynki, 0], ['grunt', r.grunt, 2], ...(r.inne ? [['inne budynki', r.inne, 3] as [string, number, number]] : [])];
        const max = Math.max(...rows.map((x) => x[1]), 1);
        o('s').innerHTML = rows.map(([t, v, k]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${k})"></i></span><b>${f2(v)} zł</b></div>`).join('');
        o('werdykt').textContent = `${zl(r.razem)} podatku za 2027 rok`;
        o('opis').textContent = r.jednorazowo
          ? 'Do 100 zł płaci się jednorazowo – do 15 marca 2027 r.'
          : `4 raty po ok. ${f2(r.rata)} zł – do 15 marca, 15 maja, 15 września i 15 listopada 2027 r. Dokładną kwotę poda decyzja z urzędu gminy.`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // zasiłek pogrzebowy: rodzina 7000 zł, inna osoba – koszty do 7000 zł, podział przy kilku płacących
  'zasilek-pogrzebowy': async () => {
    const { zasilekPogrzebowy } = await import('./zasilek-pogrzebowy');
    return (el) => {
      el.innerHTML = `<h3>Ile wyniesie zasiłek pogrzebowy?</h3>
        <label>Kto składa wniosek?<select data-i="r"><option value="1">członek rodziny zmarłego</option><option value="0">inna osoba, pracodawca, gmina</option></select></label>
        <label>Data śmierci<select data-i="d"><option value="2027-01-01">w 2026 r. lub później</option><option value="2025-12-31">przed 1 stycznia 2026 r.</option></select></label>
        <label>Twoje koszty pogrzebu <output data-o="k"></output><input type="range" min="1000" max="20000" step="100" value="9000" data-i="k"></label>
        <label>Koszty poniesione przez inne osoby <output data-o="i"></output><input type="range" min="0" max="20000" step="100" value="0" data-i="i"></label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const rodzina = i('r').value === '1', k = +i('k').value, inni = +i('i').value;
        o('k').textContent = zl(k); o('i').textContent = zl(inni);
        const r = zasilekPogrzebowy({ dataSmierci: i('d').value, rodzina, koszty: k, kosztyInnych: inni });
        const rows: [string, number, number][] = [['Twoje koszty', k, 4], ['zasiłek dla Ciebie', r.zasilek, 2]];
        const max = Math.max(k, r.zasilek, 1);
        o('s').innerHTML = rows.map(([t, v, c]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${c})"></i></span><b>${zl(v)}</b></div>`).join('');
        o('werdykt').textContent = `Zasiłek: ${zl(r.zasilek)}`;
        const t: string[] = [];
        t.push(rodzina ? `Członek rodziny dostaje pełne ${zl(r.kwota)} – niezależnie od kosztów pogrzebu.` : `Osoba spoza rodziny dostaje zwrot udokumentowanych kosztów, najwyżej ${zl(r.kwota)}.`);
        if (inni > 0) t.push(`Koszty pokryło kilka osób – zasiłek dzieli się proporcjonalnie (Twój udział ${Math.round(r.udzial * 100)}%).`);
        if (r.nadwyzka > 0) t.push(`Pozostaje ${zl(r.nadwyzka)} z własnej kieszeni. Tylko przy kosztach nadzwyczajnych i trudnych do przewidzenia (np. sprowadzenie zwłok z zagranicy) ośrodek pomocy społecznej może przyznać zasiłek celowy.`);
        t.push('Zasiłek jest wolny od podatku. Wniosek Z-12 – w ciągu 12 miesięcy od śmierci.');
        o('opis').textContent = t.join(' ');
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // abonament RTV 2027: stawka za okres, koszt roczny, oszczędność, zwolnienia, kara za brak rejestracji
  'abonament-rtv': async () => {
    const { STAWKI_RTV, kosztRoczny, kara } = await import('./abonament');
    return (el) => {
      const rok = 2027;
      const f2 = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' zł';
      el.innerHTML = `<h3>Ile zapłacisz za abonament RTV w 2027 roku?</h3>
        <label>Odbiornik<select data-i="o"><option value="tv">telewizor (albo radio i telewizor)</option><option value="radio">tylko radio</option></select></label>
        <label>Płatność z góry za<select data-i="k"><option value="1">1 miesiąc</option><option value="2">2 miesiące</option><option value="3">3 miesiące</option><option value="6">6 miesięcy</option><option value="12" selected>cały rok</option></select></label>
        <label>Zwolnienie<select data-i="z"><option value="">nie przysługuje</option><option value="75">ukończone 75 lat</option><option value="60">60+ i emerytura do 50% przeciętnej płacy</option><option value="n">znaczny stopień niepełnosprawności, całkowita niezdolność do pracy</option><option value="i">inne (bezrobotni, świadczenie przedemerytalne, renta socjalna…)</option></select></label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const od = i('o').value as 'tv' | 'radio', k = +i('k').value, z = i('z').value;
        if (z) {
          o('s').innerHTML = '';
          o('werdykt').textContent = 'Zwolnienie z abonamentu – 0 zł';
          o('opis').textContent = z === '75'
            ? 'Zwolnienie przysługuje od miesiąca po 75. urodzinach – bez składania oświadczenia (art. 4 ust. 3a). Wcześniej zarejestrowany odbiornik zostaje w rejestrze, ale opłaty nie ma.'
            : 'Zwolnienie przysługuje od miesiąca po złożeniu w placówce Poczty Polskiej oświadczenia z dokumentem potwierdzającym uprawnienie (np. orzeczeniem, decyzją o emeryturze, zaświadczeniem z urzędu pracy). Za wcześniejsze miesiące opłata się należy.';
          return;
        }
        const s = STAWKI_RTV[rok][od];
        const rows: [string, number, number][] = [['co miesiąc', kosztRoczny(rok, od, 1), 4], ['co pół roku', kosztRoczny(rok, od, 6), 0], ['raz w roku', kosztRoczny(rok, od, 12), 2]];
        const max = Math.max(...rows.map((r) => r[1]));
        o('s').innerHTML = rows.map(([t, v, c]) => `<div class="ws-wiersz"><span class="ws-et">${t} – rocznie</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${c})"></i></span><b>${f2(v)}</b></div>`).join('');
        const rocznie = kosztRoczny(rok, od, k), oszcz = Math.round((kosztRoczny(rok, od, 1) - rocznie) * 100) / 100;
        o('werdykt').textContent = `${f2(s[k])} ${k === 12 ? 'za cały 2027 rok' : k === 1 ? 'miesięcznie' : `za ${k} miesiące`.replace('za 6 miesiące', 'za 6 miesięcy')}`;
        o('opis').textContent = `Rocznie ${f2(rocznie)}${oszcz > 0 ? ` – o ${f2(oszcz)} mniej niż przy płaceniu co miesiąc` : ''}. Termin: do 25. dnia pierwszego opłacanego miesiąca${k === 12 ? ' (za rok z góry – do 25 stycznia 2027 r.)' : ''}. Za używanie niezarejestrowanego odbiornika grozi ${f2(kara(rok, od))} (30-krotność opłaty miesięcznej).`;
      };
      el.addEventListener('change', licz);
      licz();
    };
  },
  // koszty uzyskania przychodu na etacie: 250 / 300 zł i 50% od praw autorskich – wpływ na podatek i pensję na rękę
  'koszty-uzyskania': async () => {
    const { obliczRok } = await import('./wynagrodzenie');
    return (el) => {
      el.innerHTML = `<h3>Ile dają Ci koszty uzyskania przychodu?</h3>
        <label>Pensja brutto miesięcznie <output data-o="b"></output><input type="range" min="4950" max="25000" step="50" value="${el.dataset.brutto ?? 8000}" data-i="b"></label>
        <label>Koszty pracownicze<select data-i="k"><option value="0">250 zł – praca w tej samej miejscowości</option><option value="1">300 zł – dojazd z innej miejscowości</option></select></label>
        <label>Część pensji za prawa autorskie (koszty 50%) <output data-o="a"></output><input type="range" min="0" max="100" step="10" value="0" data-i="a"></label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const b = +i('b').value, pod = i('k').value === '1', aut = +i('a').value / 100;
        o('b').textContent = zl(b); o('a').textContent = `${Math.round(aut * 100)}%`;
        const baza = obliczRok({ rok: 2027, brutto: b, pit2: 300 });
        const r = obliczRok({ rok: 2027, brutto: b, pit2: 300, podwyzszoneKoszty: pod, autorskie: aut });
        const rows: [string, number, number][] = [['koszty w roku', r.suma.koszty, 0], ['podatek za rok', r.pit37.podatek, 3], ['podatek przy 250 zł', baza.pit37.podatek, 4]];
        const max = Math.max(...rows.map((x) => x[1]), 1);
        o('s').innerHTML = rows.map(([t, v, c]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${c})"></i></span><b>${zl(v)}</b></div>`).join('');
        const zysk = Math.round(r.suma.netto - baza.suma.netto);
        o('werdykt').textContent = zysk > 0 ? `${zl(zysk)} więcej na rękę w roku` : 'Podstawowe koszty – 3000 zł w roku';
        const t: string[] = [];
        if (pod) t.push('Koszty 300 zł zamiast 250 zł to 600 zł więcej kosztów w roku – zysk 12% lub 32% tej kwoty.');
        if (aut > 0) t.push(`50% kosztów liczy się od części autorskiej po składkach ZUS; limit kosztów autorskich to 120 000 zł w roku${r.suma.koszty >= 120000 ? ' – tu został osiągnięty' : ''}.`);
        t.push('Wyliczenie dla 2027 r., PIT-2 złożony u pracodawcy.');
        o('opis').textContent = t.join(' ');
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // urlop ojcowski i rodzicielski taty: 2 tyg. 100%, 9 tyg. 70%, przejęte tygodnie 70% albo 81,5%
  'tata-urlop': async () => {
    const { podstawaZasilku } = await import('./macierzynski');
    return (el) => {
      el.innerHTML = `<h3>Ile dostaniesz na urlopie ojcowskim i rodzicielskim?</h3>
        <label>Pensja brutto miesięcznie <output data-o="b"></output><input type="range" min="4950" max="20000" step="50" value="${el.dataset.brutto ?? 7000}" data-i="b"></label>
        <label class="przelacznik"><input type="checkbox" data-i="o" checked> Urlop ojcowski – 2 tygodnie (100%)</label>
        <label class="przelacznik"><input type="checkbox" data-i="r" checked> Własne 9 tygodni rodzicielskiego (70%)</label>
        <label>Tygodnie przejęte od mamy <output data-o="p"></output><input type="range" min="0" max="23" step="1" value="0" data-i="p"></label>
        <label>Mama wybrała zasiłek<select data-i="w"><option value="815">81,5% za cały urlop</option><option value="70">100% + 70%</option></select></label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const b = +i('b').value, p = +i('p').value, st = i('w').value === '815' ? 0.815 : 0.7;
        o('b').textContent = zl(b); o('p').textContent = `${p} tyg.`;
        const pod = podstawaZasilku(b), dz = pod / 30;
        const oj = i('o').checked ? dz * 14 : 0, wl = i('r').checked ? dz * 0.7 * 63 : 0, pr = dz * st * 7 * p;
        const rows: [string, number, number][] = [['ojcowski 2 tyg.', oj, 2], ['własne 9 tyg.', wl, 0], ['przejęte od mamy', pr, 3]];
        const max = Math.max(...rows.map((r) => r[1]), 1);
        o('s').innerHTML = rows.filter((r) => r[1] > 0).map(([t, v, c]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${c})"></i></span><b>${zl(v)}</b></div>`).join('');
        const razem = oj + wl + pr, tyg = (i('o').checked ? 2 : 0) + (i('r').checked ? 9 : 0) + p;
        o('werdykt').textContent = tyg ? `${zl(razem)} brutto za ${tyg} tyg. (ok. ${zl(razem * 0.88)} na rękę)` : 'Wybierz urlop';
        o('opis').textContent = `Podstawa zasiłku: ${zl(pod)} (pensja minus 13,71% składek). Zasiłek za miesiąc ojcowskiego to ${zl(pod)}, rodzicielskiego – ${zl(pod * 0.7)}. Własne 9 tygodni zawsze płatne 70%; przejęte tygodnie – ${st === 0.815 ? '81,5%, bo mama złożyła wniosek o 81,5%' : '70%'}. Na rękę – po zaliczce 12%, bez składek ZUS.`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // urlop rodzicielski łączony z pracą do 1/2 etatu: wydłużenie urlopu, zasiłek i pensja
  'urlop-rodzicielski': async () => {
    const { pracaNaRodzicielskim, tygodnieDni } = await import('./urlop-rodzicielski');
    return (el) => {
      el.innerHTML = `<h3>Ile zyskasz, łącząc urlop z pracą?</h3>
        <label>Pensja brutto na pełnym etacie <output data-o="b"></output><input type="range" min="4950" max="20000" step="50" value="${el.dataset.brutto ?? 7000}" data-i="b"></label>
        <label>Tygodnie urlopu połączone z pracą <output data-o="t"></output><input type="range" min="1" max="34" step="1" value="32" data-i="t"></label>
        <label>Wymiar pracy<select data-i="e"><option value="0.5">1/2 etatu</option><option value="0.25">1/4 etatu</option><option value="0.125">1/8 etatu</option></select></label>
        <label>Stawka zasiłku<select data-i="p"><option value="70">70%</option><option value="81.5">81,5% (wniosek mamy do 21 dni po porodzie)</option></select></label>
        <label class="przelacznik"><input type="checkbox" data-i="d"> Pracuję też w czasie, o który urlop się wydłuży</label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const b = +i('b').value, t = +i('t').value;
        o('b').textContent = zl(b); o('t').textContent = `${t} tyg.`;
        const r = pracaNaRodzicielskim({ brutto: b, tygodnie: t, etat: +i('e').value, procent: +i('p').value as 70 | 81.5, dalej: i('d').checked });
        const rows: [string, number, number][] = [['bez pracy', r.zasilekBezPracy, 4], ['z pracą', r.razem, 2]];
        o('s').innerHTML = rows.map(([n, v, c]) => `<div class="ws-wiersz"><span class="ws-et">${n}</span><span class="ws-pasek"><i style="--w:${((v / r.razem) * 100).toFixed(1)}%;--k:var(--w${c})"></i></span><b>${zl(v)}</b></div>`).join('');
        o('werdykt').textContent = `${zl(r.razem)} brutto zamiast ${zl(r.zasilekBezPracy)}`;
        o('opis').textContent = `Urlop potrwa ${tygodnieDni(r.razemDni)} zamiast ${tygodnieDni(r.dni)}. W miesiącu z pracą dostaniesz ${zl(r.pensjaMies)} pensji i ${zl(r.zasilekMiesPraca)} zasiłku, a bez pracy ${zl(r.zasilekMies)} zasiłku. Łącznie: ${zl(r.zasilek)} zasiłku i ${zl(r.pensja)} pensji. Kwoty brutto.`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // urlop macierzyński: daty wniosków, koniec 14 tygodni i całego urlopu
  'macierzynski-terminy': async () => {
    const [{ terminyMacierzynskiego }, { dodajDni }] = await Promise.all([import('./macierzynski-terminy'), import('./kalendarz')]);
    return (el) => {
      const dzis = new Date().toISOString().slice(0, 10);
      const pl = (iso: string) => new Date(iso + 'T12:00:00Z').toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
      el.innerHTML = `<h3>Kiedy złożyć wnioski i kiedy skończy się urlop?</h3>
        <label>Data porodu (może być przewidywana)<input type="date" value="${dodajDni(dzis, 60)}" data-i="p"></label>
        <label>Liczba dzieci<select data-i="n"><option value="1">jedno</option><option value="2">bliźnięta</option><option value="3">trojaczki</option><option value="4">czworaczki</option><option value="5">pięcioro lub więcej</option></select></label>
        <label>Tygodnie urlopu przed porodem <output data-o="t"></output><input type="range" min="0" max="6" step="1" value="0" data-i="t"></label>
        <div class="wz-wynik" aria-live="polite"><b data-o="werdykt"></b><small data-o="opis"></small></div>
        <div class="wz-daty"><ol data-o="lista"></ol></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const porod = i('p').value, przed = +i('t').value;
        o('t').textContent = przed ? `${przed} tyg.` : 'bez';
        if (!/^20\d\d-\d\d-\d\d$/.test(porod)) { o('werdykt').textContent = 'Podaj datę porodu'; o('opis').textContent = ''; o('lista').innerHTML = ''; return; }
        const r = terminyMacierzynskiego({ porod, przed, dzieci: +i('n').value as 1 });
        o('werdykt').textContent = `Urlop macierzyński: od ${pl(r.start)} do ${pl(r.koniec)}`;
        o('opis').textContent = `To ${r.tygodnie} tygodni, z czego ${r.poPorodzie} po porodzie. Od ${pl(r.rodzicielski)} może ruszyć urlop rodzicielski. Jeśli do 21 dni po porodzie złożysz wniosek o cały urlop, osobny wniosek o rodzicielski nie jest potrzebny.`;
        o('lista').innerHTML = r.terminy.map((x) => `<li${x.data < dzis ? ' class="minal"' : ''}><b>${pl(x.data)}</b><br><span>${x.nazwa}</span></li>`).join('');
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // zasiłek dla bezrobotnych: 365 dni w 18 miesiącach przed rejestracją (ustawa o rynku pracy art. 218–220)
  'zasilek-365': async () => {
    const [{ sprawdzZasilek, TYPY }, { dodajDni }] = await Promise.all([import('./dni-zasilku'), import('./kalendarz')]);
    return (el) => {
      const dzis = new Date().toISOString().slice(0, 10);
      const pl = (iso: string) => new Date(iso + 'T12:00:00Z').toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
      const wybor = (typ: string) => TYPY.map(([k, n]) => `<option value="${k}"${k === typ ? ' selected' : ''}>${n}</option>`).join('');
      const okres = (n: number, nazwa: string, typ: string, od = '', kon = '') => `<fieldset class="wz-okres"><legend>${nazwa}</legend>
        <label>Rodzaj<select data-i="t${n}">${wybor(typ)}</select></label>
        <label>Od<input type="date" value="${od}" data-i="a${n}"></label>
        <label>Do<input type="date" value="${kon}" data-i="b${n}"></label></fieldset>`;
      el.innerHTML = `<h3>Czy masz 365 dni do zasiłku?</h3>
        <label>Dzień rejestracji w urzędzie pracy<input type="date" value="${dzis}" data-i="r"></label>
        ${okres(1, 'Ostatnia praca', 'etat', dodajDni(dzis, -300), dodajDni(dzis, -1))}
        <details class="wz-daty"><summary>Dodaj wcześniejsze okresy</summary>${okres(2, 'Drugi okres', 'zlecenie')}${okres(3, 'Trzeci okres', 'etat')}${okres(4, 'Czwarty okres', 'etat')}</details>
        <label>Jak skończyła się ostatnia umowa o pracę?<select data-i="k"><option value="zwykly">wygasła lub zwolniła mnie firma</option><option value="zwykly">nie było umowy o pracę</option><option value="porozumienie">za porozumieniem stron</option><option value="zwykly">porozumienie z powodu redukcji</option><option value="wlasne">moim wypowiedzeniem</option><option value="dyscyplinarka">dyscyplinarnie</option><option value="zawieszenie">mam zawieszoną firmę</option></select></label>
        <div class="wz-wynik" aria-live="polite"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const rejestracja = i('r').value;
        if (!/^20\d\d-\d\d-\d\d$/.test(rejestracja)) { o('werdykt').textContent = 'Podaj dzień rejestracji'; o('opis').textContent = ''; return; }
        const okresy = [1, 2, 3, 4].map((n) => ({ typ: i(`t${n}`).value as 'etat', od: i(`a${n}`).value, do: i(`b${n}`).value }));
        const w = sprawdzZasilek({ rejestracja, okresy, koniec: i('k').value as 'zwykly' });
        const t = [`Liczy się czas od ${pl(w.od)} do ${pl(w.do)}.`];
        if (okresy.some((x) => x.od && x.do && x.do < x.od)) t.push('Uwaga: w jednym z okresów data końca jest przed datą początku.');
        if (!w.wystarczy) {
          o('werdykt').textContent = `Masz ${w.dni} z 365 dni`;
          t.push(`Brakuje ${w.brakuje} ${w.brakuje === 1 ? 'dnia' : 'dni'}. Dodaj wcześniejsze umowy, wychowawczy albo zasiłki z ZUS, jeśli je pominięto.`);
          if (okresy.some((x) => x.typ === 'wojsko' && x.od && x.do)) t.push('Po zasadniczej lub okresowej służbie wojskowej wystarczy 240 dni tej służby.');
        } else if (w.zakaz) {
          o('werdykt').textContent = `Masz ${w.dni} dni, ale zasiłek nie przysługuje`;
          t.push(i('k').value === 'wlasne' ? 'Odbiera go własne wypowiedzenie. Wyjątki to przeprowadzka i odejście z winy pracodawcy.' : 'Odbiera go zwolnienie dyscyplinarne.', 'Mimo to możesz się zarejestrować i mieć ubezpieczenie zdrowotne.');
        } else {
          o('werdykt').textContent = `Masz ${w.dni} dni. Zasiłek od ${pl(w.zasilekOd)}`;
          if (w.zasilekOd !== rejestracja) t.push('Pierwsze 90 dni po rejestracji jest bez pieniędzy.');
          t.push(`365 dni zachowasz przy rejestracji najpóźniej ${pl(w.najpozniej)}, ale zwłoka to dni bez zasiłku.`);
        }
        o('opis').textContent = t.join(' ');
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // zawieszenie działalności: składki, które odpadają; zdrowotna tylko za pełne miesiące; VAT od 6 miesięcy
  'zawieszenie-dzialalnosci': async () => {
    const { obliczZawieszenie } = await import('./zawieszenie');
    return (el) => {
      el.innerHTML = `<h3>Ile ZUS odpadnie w czasie zawieszenia?</h3>
        <label>Pierwszy dzień zawieszenia<input type="date" value="2027-02-01" min="2026-02-01" max="2027-12-01" data-i="od"></label>
        <label>Dzień wznowienia firmy<input type="date" value="2027-05-01" min="2026-03-01" max="2028-01-01" data-i="do"></label>
        <label>Twój ZUS<select data-i="e"><option value="pelny">pełny</option><option value="pref">preferencyjny (30% płacy minimalnej)</option><option value="start">ulga na start</option><option value="etat">mam też etat z pensją co najmniej minimalną</option></select></label>
        <label class="przelacznik"><input type="checkbox" checked data-i="c"> Opłacam dobrowolną chorobową</label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const od = i('od').value, wz = i('do').value;
        const r = obliczZawieszenie({ od, wznowienie: wz, etap: i('e').value as 'pelny', chorobowe: i('c').checked });
        if (!r || od < '2026-02-01' || wz > '2028-01-01') { o('s').innerHTML = ''; o('werdykt').textContent = 'Sprawdź daty'; o('opis').textContent = 'Wznowienie musi być po zawieszeniu. Liczymy przerwy od lutego 2026 r. do końca 2027 r.'; return; }
        if (r.zaKrotko) { o('s').innerHTML = ''; o('werdykt').textContent = 'Za krótka przerwa'; o('opis').textContent = `Wychodzi ${r.dni} dni, a zawieszenie musi trwać co najmniej 30 (wyjątek: cały luty).`; return; }
        const rows: [string, number, number][] = [['społeczne i FP', r.spoleczne, 1], ['zdrowotna', r.zdrowotna, 2]];
        o('s').innerHTML = rows.map(([n, v, c]) => `<div class="ws-wiersz"><span class="ws-et">${n}</span><span class="ws-pasek"><i style="--w:${r.razem ? ((v / r.razem) * 100).toFixed(1) : 0}%;--k:var(--w${c})"></i></span><b>${zl(v)}</b></div>`).join('');
        o('werdykt').textContent = `Nie zapłacisz ${zl(r.razem)}`;
        const czesc = r.miesiace.filter((m) => m.dniZaw < m.dniMies).length;
        o('opis').textContent = `Przerwa trwa ${r.dni} dni. Miesiące bez zdrowotnej: ${r.pelne}.${czesc ? ` W ${czesc === 1 ? 'jednym miesiącu' : 'dwóch miesiącach'} firma działa choć jeden dzień, więc zdrowotną płacisz w całości. Lepiej zawiesić i wznowić firmę 1. dnia miesiąca.` : ''}${r.vat ? ' Przy przerwie od 6 miesięcy urząd wykreśli cię z VAT i przywróci w dniu wznowienia.' : ''} Zdrowotna minimalna, dla skali i podatku liniowego.`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // dodatek mieszkaniowy: kryterium dochodu, normatywna powierzchnia, udział własny, limit 70%
  'dodatek-mieszkaniowy': async () => {
    const { obliczDodatek } = await import('./dodatek-mieszkaniowy');
    return (el) => {
      el.innerHTML = `<h3>Czy dostaniesz dodatek mieszkaniowy?</h3>
        <label>Osoby w gospodarstwie <output data-o="o"></output><input type="range" min="1" max="8" step="1" value="1" data-i="o"></label>
        <label>Dochód netto gospodarstwa miesięcznie <output data-o="d"></output><input type="range" min="0" max="12000" step="50" value="${el.dataset.dochod ?? 2600}" data-i="d"></label>
        <label>Powierzchnia mieszkania (m²) <output data-o="p"></output><input type="range" min="15" max="120" step="1" value="40" data-i="p"></label>
        <label>Czynsz i opłaty miesięcznie (bez prądu i gazu) <output data-o="w"></output><input type="range" min="200" max="3000" step="10" value="900" data-i="w"></label>
        <label class="przelacznik"><input type="checkbox" data-i="k"> Pokoje i kuchnia to najwyżej 60% powierzchni</label>
        <label class="przelacznik"><input type="checkbox" data-i="n"> W domu mieszka osoba na wózku albo wymagająca osobnego pokoju</label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const f2 = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' zł';
      const licz = () => {
        const osoby = +i('o').value, d = +i('d').value, p = +i('p').value, w = +i('w').value;
        o('o').textContent = String(osoby); o('d').textContent = zl(d); o('p').textContent = String(p); o('w').textContent = zl(w);
        const r = obliczDodatek({ osoby, dochod: d, powierzchnia: p, wydatki: w, pokoje60: i('k').checked, niepelnosprawny: i('n').checked });
        if (r.powod === 'powierzchnia') {
          o('s').innerHTML = '';
          o('werdykt').textContent = 'Mieszkanie jest za duże';
          o('opis').textContent = `Normatywna powierzchnia dla ${osoby} ${osoby === 1 ? 'osoby' : 'osób'} to ${r.norm} m², a ustawa dopuszcza najwyżej ${Math.floor(r.maksPow)} m². Gmina może w uchwale podwyższyć te limity – sprawdź w urzędzie.`;
          return;
        }
        const rows: [string, number, number][] = [['wydatki na normatywną pow.', r.wydNorm ?? 0, 4], ['Twój udział', r.udzial ?? 0, 3], ['dodatek', r.dodatek, 2]];
        const max = Math.max(...rows.map((x) => x[1]), 1);
        o('s').innerHTML = rows.map(([t, v, c]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${c})"></i></span><b>${f2(v)}</b></div>`).join('');
        o('werdykt').textContent = r.dodatek > 0 ? `Dodatek: ok. ${f2(r.dodatek)} miesięcznie` : 'Dodatek nie przysługuje';
        const t = [`Dochód na osobę: ${f2(r.naOsobe)}, próg: ${f2(r.prog)} (${osoby === 1 ? '40' : '30'}% przeciętnej płacy).`];
        if (r.powod === 'minimum') t.push('Wyliczony dodatek jest niższy niż 0,5% przeciętnej płacy (ok. 44,52 zł) – takiego się nie przyznaje.');
        if (r.powod === 'dochod') t.push('Nadwyżka dochodu ponad próg jest większa niż dodatek.');
        if (r.powod === 'wydatki') t.push('Twój udział własny pokrywa wydatki.');
        t.push('Przyznaje się go na 6 miesięcy; gmina może mieć wyższe progi – wyliczenie według progów ustawowych.');
        o('opis').textContent = t.join(' ');
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // urlop wychowawczy: składki z budżetu od 60% prognozowanego wynagrodzenia vs praca – kapitał i emerytura
  'wychowawczy': async () => {
    const { kapitalWychowawczego } = await import('./wychowawczy');
    const { dalszeTrwanie } = await import('./emerytura');
    return (el) => {
      el.innerHTML = `<h3>Ile kosztuje Cię urlop wychowawczy w emeryturze?</h3>
        <label>Średnia pensja brutto przed urlopem <output data-o="b"></output><input type="range" min="4950" max="15000" step="50" value="${el.dataset.brutto ?? 7000}" data-i="b"></label>
        <label>Miesiące urlopu wychowawczego <output data-o="m"></output><input type="range" min="1" max="36" step="1" value="12" data-i="m"></label>
        <label>Emerytura w wieku<select data-i="w"><option value="60">60 lat</option><option value="65">65 lat</option></select></label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const b = +i('b').value, m = +i('m').value, wiek = +i('w').value;
        o('b').textContent = zl(b); o('m').textContent = String(m);
        const k = kapitalWychowawczego(2027, b, m);
        const rows: [string, number, number][] = [['składki przy pracy', k.praca, 0], ['składki z budżetu na urlopie', k.urlop, 2]];
        const max = Math.max(k.praca, 1);
        o('s').innerHTML = rows.map(([t, v, c]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${c})"></i></span><b>${zl(v)}</b></div>`).join('');
        const mniej = k.roznica / dalszeTrwanie(wiek);
        o('werdykt').textContent = k.roznica > 0 ? `Emerytura niższa o ok. ${zl(mniej)} miesięcznie` : 'Składki jak przy pracy – emerytura bez strat';
        o('opis').textContent = `Na urlopie budżet płaci składkę emerytalną od ${zl(k.podstawa)} miesięcznie (60% prognozowanej przeciętnej płacy, nie więcej niż Twoja pensja). Przez ${m} mies. na konto w ZUS trafi ${zl(k.urlop)} zamiast ${zl(k.praca)}. Szacunek bez waloryzacji kapitału, według tablic dalszego trwania życia GUS.`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // dodatek pielęgnacyjny 2027: uprawnienie (75+ albo niezdolność do samodzielnej egzystencji) i kwota po waloryzacji
  'pielegnacyjny': async () => {
    const { pielegnacyjny2027, DODATEK_2026 } = await import('./pielegnacyjny');
    const { WARIANTY } = await import('./waloryzacja');
    return (el) => {
      const f2 = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' zł';
      el.innerHTML = `<h3>Czy dostaniesz dodatek pielęgnacyjny i ile?</h3>
        <label>Wiek<select data-i="w"><option value="75">75 lat lub więcej</option><option value="0">poniżej 75 lat</option></select></label>
        <label class="przelacznik" data-o="ol"><input type="checkbox" data-i="o"> Orzeczenie o całkowitej niezdolności do pracy i do samodzielnej egzystencji</label>
        <label class="przelacznik"><input type="checkbox" data-i="z"> Pobyt w zakładzie opiekuńczo-leczniczym lub pielęgnacyjno-opiekuńczym</label>
        <label>Wskaźnik waloryzacji od 1 marca 2027 r.<select data-i="k">${WARIANTY.map((v, k) => `<option value="${v.wskaznik}"${k === 0 ? ' selected' : ''}>${String(v.wskaznik).replace('.', ',')}% – ${v.opis}</option>`).join('')}</select></label>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const s75 = i('w').value === '75', orz = i('o').checked, zol = i('z').checked;
        o('ol').style.display = s75 ? 'none' : '';
        const kw = pielegnacyjny2027(+i('k').value), rok = Math.round((2 * DODATEK_2026 + 10 * kw) * 100) / 100;
        if (!s75 && !orz) { o('werdykt').textContent = 'Dodatek nie przysługuje'; o('opis').textContent = 'Przed 75. urodzinami dodatek dostaje tylko osoba uznana przez lekarza orzecznika ZUS za całkowicie niezdolną do pracy i samodzielnej egzystencji. Wniosek składa się w ZUS z zaświadczeniem lekarskim OL-9.'; return; }
        if (zol) { o('werdykt').textContent = 'Dodatek wstrzymany'; o('opis').textContent = 'W zakładzie opiekuńczo-leczniczym i pielęgnacyjno-opiekuńczym dodatek nie przysługuje – chyba że w danym miesiącu przebywasz poza placówką dłużej niż 2 tygodnie.'; return; }
        o('werdykt').textContent = `${f2(kw)} miesięcznie od marca 2027 r.`;
        o('opis').textContent = `${s75 ? 'Po 75. urodzinach ZUS przyznaje dodatek z urzędu, bez wniosku.' : 'Dodatek przysługuje na podstawie orzeczenia lekarza orzecznika ZUS.'} Do lutego 2027 r. – ${f2(DODATEK_2026)}. W całym 2027 r. ok. ${f2(rok)}. Dodatek jest wolny od podatku.`;
      };
      el.addEventListener('change', licz);
      licz();
    };
  },
  // zasiłek pielęgnacyjny: komu przysługuje i wyrównanie przy wniosku w 3 miesiące od orzeczenia
  'zasilek-pielegnacyjny': async () => {
    const { przeszkoda, odKiedy, ZASILEK } = await import('./zasilek-pielegnacyjny');
    return (el) => {
      const f2 = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' zł';
      const teraz = new Date();
      const iso = (mies: number, d: number) => new Date(Date.UTC(teraz.getFullYear(), teraz.getMonth() - mies, d)).toISOString().slice(0, 10);
      const dzien = (s: string) => new Date(s + 'T12:00:00Z').toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' });
      const miesiac = (s: string) => new Date(s + '-15T12:00:00Z').toLocaleDateString('pl-PL', { month: 'long', year: 'numeric' });
      el.innerHTML = `<h3>Sprawdź zasiłek pielęgnacyjny</h3>
        <label>Dla kogo?<select data-i="s"><option value="znaczny">znaczny stopień niepełnosprawności</option><option value="dziecko">dziecko do 16 lat z orzeczeniem</option><option value="umiarkowany21">umiarkowany stopień, powstał przed 21. urodzinami</option><option value="umiarkowany">umiarkowany stopień, powstał później</option><option value="lekki">lekki stopień</option><option value="75">75 lat lub więcej, bez orzeczenia</option></select></label>
        <label>Gdzie mieszka ta osoba?<select data-i="m"><option value="dom">w domu</option><option value="dps-platny">w DPS i płaci choć część kosztów</option><option value="dps-darmowy">w DPS całkowicie bezpłatnie</option><option value="zol">w zakładzie opiekuńczo-leczniczym</option></select></label>
        <label class="przelacznik"><input type="checkbox" data-i="d"> Ma prawo do dodatku pielęgnacyjnego z ZUS lub KRUS</label>
        <div data-o="daty">
          <label>Wniosek o orzeczenie złożony<input type="date" value="${iso(4, 10)}" data-i="wo"></label>
          <label>Orzeczenie wydane<input type="date" value="${iso(1, 15)}" data-i="o"></label>
          <label>Wniosek w gminie<input type="date" value="${iso(0, teraz.getDate())}" data-i="wg"></label>
        </div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const s = i('s').value as 'znaczny', m = i('m').value as 'dom', wiek = i('s').value === '75';
        const p = przeszkoda(s, i('d').checked, m);
        o('daty').style.display = p || wiek ? 'none' : '';
        const pokaz = (a: string, b: string) => { o('werdykt').textContent = a; o('opis').textContent = b; };
        if (p === 'orzeczenie') return pokaz('Zasiłek nie przysługuje', i('s').value === 'lekki' ? 'Lekki stopień niepełnosprawności nie daje prawa do zasiłku pielęgnacyjnego. Wyjątkiem jest wiek od 75 lat.' : 'Przy umiarkowanym stopniu niepełnosprawność musi powstać przed ukończeniem 21 lat. Wyjątkiem jest wiek od 75 lat.');
        if (p === 'dodatek') return pokaz('Zasiłek nie przysługuje – jest wyższy dodatek', 'Dodatek pielęgnacyjny wynosi 366,68 zł, a od marca 2027 r. wzrośnie. Obu świadczeń nie można pobierać razem.');
        if (p === 'placowka') return pokaz('Zasiłek nie przysługuje', 'Placówka zapewnia pełne utrzymanie nieodpłatnie. Gdyby mieszkaniec płacił choć część kosztów, zasiłek by przysługiwał.');
        const zol = m === ('zol' as string) ? ' ZOL nie jest na ustawowej liście placówek, które odbierają zasiłek, ale urząd może mieć inne zdanie. Dołącz dowód opłat za pobyt.' : '';
        if (wiek) return pokaz(`${f2(ZASILEK)} miesięcznie`, `Zasiłek przysługuje od miesiąca, w którym złożysz wniosek w gminie, bez wyrównania. Emeryt lub rencista po 75. roku życia dostaje zamiast niego wyższy dodatek z ZUS.${zol}`);
        const [wo, orz, wg] = [i('wo').value, i('o').value, i('wg').value];
        if (!wo || !orz || !wg || wo > orz || orz > wg) return pokaz('Sprawdź daty', 'Najpierw składa się wniosek o orzeczenie, potem zapada orzeczenie, a na końcu składa się wniosek w gminie.');
        const r = odKiedy(wo, orz, wg);
        pokaz(`${f2(ZASILEK)} miesięcznie, od: ${miesiac(r.od)}`, (r.wTerminie
          ? `Wniosek mieści się w 3 miesiącach od orzeczenia (do ${dzien(r.termin)}). ${r.miesiace ? `Wyrównanie za wcześniejsze miesiące: ${f2(r.wyrownanie)}.` : 'Wszystko w jednym miesiącu, więc nie ma czego wyrównywać.'}`
          : `Termin 3 miesięcy minął ${dzien(r.termin)}. Zasiłek przysługuje dopiero od miesiąca wniosku w gminie${r.utracone ? `, a ${f2(r.utracone)} za wcześniejsze miesiące przepada` : ''}.`) + zol);
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // PCC przy kupnie auta: 2% od wartości rynkowej, wyłączenia (firma, zagranica, do 3000 zł), termin PCC-3
  'pcc-auto': async () => {
    const { pccAuto, progZwolnienia } = await import('./pcc-auto');
    return (el) => {
      const dzis = new Date().toISOString().slice(0, 10);
      const pl = (iso: string) => new Date(iso + 'T12:00:00Z').toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' });
      el.innerHTML = `<h3>Ile PCC zapłacisz za samochód?</h3>
        <label>Wartość rynkowa auta <output data-o="w"></output><input type="range" min="500" max="150000" step="500" value="${el.dataset.wartosc ?? 30000}" data-i="w"></label>
        <label>Od kogo kupujesz?<select data-i="s"><option value="osoba">od osoby prywatnej</option><option value="firma">od firmy (faktura, VAT marża)</option></select></label>
        <label class="przelacznik"><input type="checkbox" data-i="z"> Umowa zawarta za granicą, auto było za granicą</label>
        <label>Data umowy<input type="date" value="${dzis}" data-i="d"></label>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const w = +i('w').value;
        o('w').textContent = zl(w);
        const r = pccAuto({ wartosc: w, sprzedawca: i('s').value as 'osoba', zagranica: i('z').checked, data: i('d').value || dzis });
        if (r.powod === 'firma') { o('werdykt').textContent = 'Bez PCC'; o('opis').textContent = 'Sprzedaż przez firmę jest opodatkowana VAT (także VAT marża) albo z niego zwolniona – wtedy PCC nie ma (art. 2 pkt 4 ustawy o PCC). Nie składasz PCC-3.'; return; }
        if (r.powod === 'zagranica') { o('werdykt').textContent = 'Bez PCC w Polsce'; o('opis').textContent = 'Umowa zawarta za granicą na auto, które było za granicą, nie podlega polskiemu PCC (art. 1 ust. 4). Przy imporcie auta z innego kraju dochodzą inne opłaty, np. akcyza.'; return; }
        if (r.powod === 'zwolnienie') { o('werdykt').textContent = 'Zwolnione z PCC'; o('opis').textContent = `Przy wartości do ${progZwolnienia(i('d').value || dzis).toLocaleString('pl-PL')} zł sprzedaż rzeczy ruchomej jest zwolniona z podatku (art. 9 pkt 6) – nie trzeba składać PCC-3.`; return; }
        o('werdykt').textContent = `PCC: ${zl(r.podatek)} (2% od ${zl(r.podstawa)})`;
        o('opis').textContent = `Deklarację PCC-3 złóż i zapłać podatek do ${pl(r.termin!)} – 14 dni od umowy (termin przesuwa się na dzień roboczy). Podstawą jest wartość rynkowa, nie zawsze cena z umowy – przy zaniżonej kwocie urząd może wezwać do jej podwyższenia.`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // karta podatkowa 2027 – stawka z tabeli, obniżki, odliczenie 19% zdrowotnej, porównanie z 2026 r. i ze skalą
  'karta-podatkowa': async () => {
    const { karta, usluga, jestTaxi, progSkala, USLUGI, TAXI, POPULARNE } = await import('./karta-podatkowa');
    return (el) => {
      const op = (u: { id: string; n: string }) => `<option value="${u.id}">${u.n}</option>`;
      const pop = POPULARNE.map((id) => usluga(id)!);
      const reszta = [...USLUGI, ...TAXI].filter((u) => !POPULARNE.includes(u.id)).sort((a, b) => a.n.localeCompare(b.n, 'pl'));
      el.innerHTML = `<h3>Ile wyniesie Twoja karta podatkowa?</h3>
        <label>Usługa<select data-i="u"><optgroup label="Najczęstsze">${pop.map(op).join('')}</optgroup><optgroup label="Pozostałe">${reszta.map(op).join('')}</optgroup></select></label>
        <label>Liczba mieszkańców miejscowości<select data-i="m"></select></label>
        <label data-p>Pracownicy na umowie o pracę<select data-i="p"></select></label>
        <label data-ul>Obniżka<select data-i="r"><option value="brak">żadna</option><option value="wiek">60+ lub niepełnosprawność (20%)</option><option value="etat">mam też pełny etat (80%)</option></select></label>
        <label class="przelacznik"><input type="checkbox" data-i="z"> nie płacę zdrowotnej z firmy (np. emerytura do 4950 zł)</label>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const q = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      let taxiByl: boolean | null = null;
      const pola = () => {
        const u = usluga(q('u').value)!, taxi = jestTaxi(u.id), prac = q('p').value;
        if (taxi !== taxiByl) {
          const m = taxi ? ['do 25 000', '25 000–100 000', '100 000–500 000', 'ponad 500 000'] : ['do 5000', '5000–50 000', 'ponad 50 000'];
          q('m').innerHTML = m.map((t, i) => `<option value="${i}"${i === 1 ? ' selected' : ''}>${t}</option>`).join('');
          taxiByl = taxi;
        }
        q('p').innerHTML = u.s27.map((_, i) => `<option value="${i}">${i === 0 ? 'bez pracowników' : i}</option>`).join('');
        q('p').value = +prac < u.s27.length ? prac || '0' : '0';
        el.querySelector<HTMLElement>('[data-p]')!.hidden = u.s27.length < 2;
        q('r').querySelector<HTMLOptionElement>('[value="etat"]')!.disabled = taxi;
        if (taxi && q('r').value === 'etat') q('r').value = 'brak';
      };
      const licz = () => {
        const d = { id: q('u').value, miejsce: +q('m').value, pracownicy: +q('p').value, ulga: (+q('p').value ? 'brak' : q('r').value) as 'brak' | 'wiek' | 'etat', zdrowotna: !q('z').checked };
        el.querySelector<HTMLElement>('[data-ul]')!.hidden = d.pracownicy > 0;
        const a = karta(d, 2027)!, b = karta(d, 2026)!;
        o('werdykt').textContent = `${zl(a.razem)} miesięcznie, ${zl(a.rok)} rocznie`;
        const ob = a.obnizka ? `, po obniżce ${zl(a.poObnizce)}` : '';
        const zd = a.zdrowotna ? `Podatek po odliczeniu składki: ${zl(a.podatek)}. Zdrowotna: 445,50 zł.` : 'Bez zdrowotnej z firmy nie ma też odliczenia od podatku.';
        const prog = d.zdrowotna && d.ulga === 'brak' ? ` Karta jest tańsza niż skala od ok. ${zl(Math.round(progSkala(a) / 100) * 100)} dochodu rocznie.` : '';
        o('opis').textContent = `Stawka z tabeli: ${zl(a.stawka)}${ob}. ${zd} W 2026 r. było to razem ${zl(b.razem)} miesięcznie.${prog}`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', (e) => { if ((e.target as HTMLElement).dataset.i === 'u') pola(); licz(); });
      pola();
      licz();
    };
  },
  // podwyżki w budżetówce 2027 – +3% brutto i na rękę, wyrównanie, zastrzeżenia dla samorządów
  'podwyzka-budzetowka': async () => {
    const { podwyzka } = await import('./budzetowka');
    return (el) => {
      el.innerHTML = `<h3>Ile dostaniesz po podwyżce?</h3>
        <label>Gdzie pracujesz?<select data-i="g"><option value="cywilna">służba cywilna (urząd państwowy)</option><option value="inna">inna państwowa jednostka, sąd, prokuratura</option><option value="samorzad">samorząd: urząd gminy, szkoła, pomoc społeczna</option><option value="mundur">policja, wojsko, straż, służba więzienna</option></select></label>
        <label>Pensja brutto na pełnym etacie, bez dodatku stażowego (zł)<input type="number" inputmode="decimal" min="0" step="100" value="6000" data-i="b"></label>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const q = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const b = +q('b').value, grupa = q('g').value as 'cywilna' | 'inna' | 'samorzad' | 'mundur';
        if (!(b >= 1000 && b <= 100000)) { o('werdykt').textContent = 'Wpisz pensję brutto'; o('opis').textContent = 'Podaj kwotę miesięczną od 1000 zł do 100 000 zł.'; return; }
        const x = podwyzka(b, grupa);
        o('werdykt').textContent = `${grupa === 'samorzad' ? 'Przy podwyżce o 3%: ' : ''}+${zl(x.nettoPo - x.nettoTeraz)} na rękę miesięcznie`;
        const uwaga = { cywilna: '', inna: ' To średnia: o podziale pieniędzy zwykle decyduje pracodawca.', samorzad: ' W samorządzie 3% nie jest gwarantowane, decyduje pracodawca.', mundur: ' Dokładną stawkę poda rozporządzenie.' }[grupa];
        o('opis').textContent = `Brutto: z ${zl(x.teraz)} do ${zl(x.po)}. Wyrównanie za 3 miesiące: ok. ${zl(x.wyrownanie)} brutto.${uwaga}${x.ponizejMinimalnej ? ' Na pełnym etacie od stycznia należy Ci się co najmniej 4950 zł brutto, bez czekania na podwyżki.' : ''}`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // wynagrodzenie nauczycieli – pensja teraz (stawki 2026) i prognoza po podwyżce 2027
  'pensja-nauczyciela': async () => {
    const { pensja } = await import('./nauczyciel');
    return (el) => {
      el.innerHTML = `<h3>Ile wyniesie Twoja pensja po podwyżce?</h3>
        <label>Stopień awansu<select data-i="s"><option value="poczatkujacy">początkujący</option><option value="mianowany" selected>mianowany</option><option value="dyplomowany">dyplomowany</option></select></label>
        <label>Wykształcenie<select data-i="m"><option value="1">magister z przygotowaniem pedagogicznym</option><option value="">pozostałe</option></select></label>
        <label>Pełne lata pracy <output data-o="l"></output><input type="range" min="0" max="40" step="1" value="8" data-i="l"></label>
        <label class="przelacznik"><input type="checkbox" data-i="w"> mam wychowawstwo (300 zł)</label>
        <label class="przelacznik"><input type="checkbox" data-i="d"> uczę na wsi lub w mieście do 5000 mieszkańców</label>
        <label class="przelacznik"><input type="checkbox" data-i="u"> mam mniej niż 26 lat</label>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const q = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const d = { stopien: q('s').value as 'poczatkujacy' | 'mianowany' | 'dyplomowany', mgr: !!q('m').value, lata: +q('l').value, wychowawca: q('w').checked, wies: q('d').checked, do26: q('u').checked };
        const a = pensja(2026, d), b = pensja(2027, d);
        o('l').textContent = String(d.lata);
        o('werdykt').textContent = `${zl(b.netto)} na rękę (${zl(b.brutto)} brutto)`;
        o('opis').textContent = `Teraz: ${zl(a.netto)} na rękę (${zl(a.brutto)} brutto). Podwyżka to ok. ${zl(b.netto - a.netto)} na rękę miesięcznie, a wyrównanie za 3 miesiące ok. ${zl(3 * (b.brutto - a.brutto))} brutto. Kwoty na 2027 r. to prognoza: stawki z 2026 r. plus 3%. Pełny etat, bez dodatku motywacyjnego i godzin ponadwymiarowych.`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // dobrowolne ubezpieczenie w NFZ – składka, opłata za przerwę, data kolejnego progu
  'skladka-dobrowolna': async () => {
    const { dobrowolne } = await import('./skladka-dobrowolna');
    return (el) => {
      const dzis = new Date().toISOString().slice(0, 10), przed = new Date(Date.now() - 150 * 864e5).toISOString().slice(0, 10);
      el.innerHTML = `<h3>Ile zapłacisz za ubezpieczenie w NFZ?</h3>
        <label>Ostatni dzień ubezpieczenia<input type="date" value="${przed}" data-i="o"></label>
        <label>Początek nowej umowy<input type="date" value="${dzis}" data-i="s"></label>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const data = (iso: string) => new Date(iso + 'T12:00:00Z').toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
      const gr = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: n >= 10000 }) + ' zł';
      const licz = () => {
        const a = i('o').value, b = i('s').value;
        if (!/^(19|20)\d\d-/.test(a) || !/^20\d\d-/.test(b) || b <= a) { o('werdykt').textContent = 'Wybierz obie daty'; o('opis').textContent = 'Początek umowy musi być późniejszy niż koniec ubezpieczenia.'; return; }
        const x = dobrowolne(a, b);
        o('werdykt').textContent = x.oplata ? `${gr(x.skladka)} miesięcznie i ${gr(x.oplata)} na start` : `${gr(x.skladka)} miesięcznie, bez opłaty na start`;
        o('opis').textContent = `Pierwszy rok to ok. ${zl(x.pierwszyRok)}.${x.raty > 1 ? ` Opłatę NFZ może rozłożyć na ${x.raty} rat.` : ''}${x.prog ? ` Przy umowie po ${data(x.prog.dzien)} opłata wyniesie ${gr(x.prog.oplata)}.` : ''} Liczone od stawki za IV kwartał 2026 r.`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // mandat – do kiedy zapłacić, ile z kosztami egzekucji, kiedy mijają 3 lata
  'mandat': async () => {
    const { mandatTerminy } = await import('./mandat');
    return (el) => {
      const dzis = new Date().toISOString().slice(0, 10);
      el.innerHTML = `<h3>Do kiedy zapłacić i kiedy mandat się przedawni?</h3>
        <label>Jak mandat do Ciebie trafił?<select data-i="r"><option value="kredytowany">z podpisem odbioru (kredytowany)</option><option value="zaoczny">bez podpisu, za wycieraczką lub listem (zaoczny)</option></select></label>
        <label>Dzień odbioru<input type="date" value="${dzis}" data-i="d"></label>
        <label>Kwota (zł)<input type="number" inputmode="decimal" min="0" step="50" value="500" data-i="k"></label>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const data = (iso: string) => new Date(iso + 'T12:00:00Z').toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
      const licz = () => {
        const d = i('d').value;
        if (!/^20\d\d-/.test(d)) { o('werdykt').textContent = 'Wybierz dzień odbioru'; o('opis').textContent = ''; return; }
        const x = mandatTerminy(i('r').value as 'kredytowany', d, Math.max(0, +i('k').value || 0)), po = x.zaplata < dzis;
        o('werdykt').textContent = x.przedawnienie && x.przedawnienie < dzis ? 'Trzy lata już minęły' : po ? `Termin minął ${data(x.zaplata)}` : `Zapłać do ${data(x.zaplata)}`;
        o('opis').textContent = x.przedawnienie && x.koszty
          ? `Trzy lata na ściągnięcie grzywny kończą się ${data(x.przedawnienie)}. Bez wpłaty dług z upomnieniem i kosztami egzekucji może urosnąć do ${zl(x.koszty.razem)}.`
          : `${po ? 'Niezapłacony' : 'Bez wpłaty'} mandat zaoczny nie staje się prawomocny. Sprawa trafia do sądu, a trzyletni termin liczy się dopiero od prawomocnego wyroku.`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // mandat za prędkość – kwota, punkty, zatrzymanie prawa jazdy
  'mandat-predkosc': async () => {
    const { mandatPredkosc } = await import('./mandat');
    return (el) => {
      el.innerHTML = `<h3>Jaki mandat za taką prędkość?</h3>
        <label>Limit (km/h)<input type="number" inputmode="numeric" min="5" max="140" step="10" value="50" data-i="l"></label>
        <label>Twoja prędkość (km/h)<input type="number" inputmode="numeric" min="0" max="300" step="1" value="82" data-i="v"></label>
        <label>Droga<select data-i="d"><option value="zabudowany">obszar zabudowany</option><option value="jednojezdniowa">poza nim, jedna jezdnia w obie strony</option><option value="inna">autostrada, ekspresowa lub dwujezdniowa</option></select></label>
        <label class="przelacznik"><input type="checkbox" data-i="r"> Mandat za ponad 30 km/h w ostatnich 2 latach</label>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const ponad = (+i('v').value || 0) - (+i('l').value || 0), x = mandatPredkosc(ponad, i('r').checked, i('d').value as 'inna');
        if (!x) { o('werdykt').textContent = 'Bez mandatu za prędkość'; o('opis').textContent = 'Podana prędkość mieści się w limicie.'; return; }
        o('werdykt').textContent = `${zl(x.kwota)} i ${x.punkty} pkt`;
        o('opis').textContent = `Przekroczenie o ${ponad} km/h.${x.zatrzymanie ? ' Do tego utrata prawa jazdy na 3 miesiące.' : ''}${i('r').checked ? (x.podwojenie ? ' Kwota jest podwójna z powodu recydywy.' : ' Przy przekroczeniu do 30 km/h recydywa nie podnosi kwoty.') : ''}`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // pierwsza praca – pierwsza i pełna wypłata na rękę, termin, urlop do końca roku, płatne L4
  'pierwsza-praca': async () => {
    const { pierwszaPraca } = await import('./pierwsza-praca');
    return (el) => {
      const dzis = new Date().toISOString().slice(0, 10), min = '2026-01-01', max = '2027-11-30';
      const start = dzis >= '2027-01-01' && dzis <= max ? dzis : '2027-01-11';
      el.innerHTML = `<h3>Ile dostaniesz za pierwszy miesiąc?</h3>
        <label>Pensja brutto za cały miesiąc (zł)<input type="number" inputmode="decimal" min="0" step="50" value="6000" data-i="b"></label>
        <label>Pierwszy dzień pracy<input type="date" min="${min}" max="${max}" value="${start}" data-i="s"></label>
        <label>Umowa<select data-i="u"><option value="etat">umowa o pracę</option><option value="zlecenie">zlecenie, bez nauki</option><option value="student">zlecenie, uczeń lub student</option></select></label>
        <label class="przelacznik"><input type="checkbox" data-i="m" checked> Nie mam jeszcze 26 lat</label>
        <label class="przelacznik"><input type="checkbox" data-i="p" checked> Składam PIT-2</label>
        <label class="przelacznik"><input type="checkbox" data-i="a"> Szkoła lub dyplom w ostatnich 90 dniach</label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const data = (iso: string) => new Date(iso + 'T12:00:00Z').toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
      const licz = () => {
        const s = i('s').value, umowa = i('u').value as 'etat', do26 = i('m').checked;
        i('p').closest('label')!.hidden = do26;
        i('a').closest('label')!.hidden = umowa !== 'etat';
        if (!/^\d{4}-/.test(s) || s < min || s > max) { o('s').innerHTML = ''; o('werdykt').textContent = 'Wybierz datę'; o('opis').textContent = 'Kalkulator działa dla pracy od stycznia 2026 do listopada 2027 r.'; return; }
        const x = pierwszaPraca({ brutto: Math.max(0, +i('b').value || 0), start: s, umowa, do26, pit2: i('p').checked, absolwent: i('a').checked });
        const rows: [string, number, number][] = [['pierwsza wypłata', x.nettoPierwsza, 1], ['pełny miesiąc', x.nettoPelna, 2]];
        o('s').innerHTML = rows.map(([t, v, c]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${x.nettoPelna ? ((v / x.nettoPelna) * 100).toFixed(1) : 0}%;--k:var(--w${c})"></i></span><b>${zl(v)}</b></div>`).join('');
        o('werdykt').textContent = `${zl(x.nettoPierwsza)} na rękę${x.termin ? ` najpóźniej ${data(x.termin)}` : ''}`;
        const dni = x.dniPrzepracowane === x.dniMiesiaca ? 'To pełny miesiąc.' : `Liczymy ${x.dniPrzepracowane} z ${x.dniMiesiaca} dni roboczych.`;
        o('opis').textContent = umowa === 'etat'
          ? `${dni} Do końca roku uzbierasz ${String(x.urlop).replace('.', ',')} dnia urlopu przy wymiarze 20 dni. Płatne L4 masz ${x.l4Od === s ? 'od pierwszego dnia pracy' : `od ${data(x.l4Od!)}`}. Jeśli to nie jest twoja pierwsza umowa o pracę, urlop liczy się inaczej.`
          : `${dni} Dzień wypłaty wynika z umowy. ${umowa === ('student' as string) && !do26 ? 'Po 26. urodzinach student płaci od zlecenia składki ZUS i zdrowotną.' : 'Na zleceniu ustawa nie daje płatnego urlopu, a L4 jest płatne tylko z dobrowolną składką chorobową.'}`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // zasiłek celowy z MOPS – próg, właściwa ścieżka, sufit specjalnego i widełki okresowego
  'zasilek-celowy': async () => {
    const { zasilekCelowy } = await import('./zasilek-celowy');
    return (el) => {
      el.innerHTML = `<h3>Czy mieścisz się w progu dochodu?</h3>
        <label>Osoby w gospodarstwie <output data-o="n"></output><input type="range" min="1" max="8" step="1" value="1" data-i="n"></label>
        <label>Dochód netto wszystkich osób w miesiącu (zł)<input type="number" inputmode="decimal" min="0" step="10" value="1500" data-i="d"></label>
        <label class="przelacznik"><input type="checkbox" data-i="l"> To strata po pożarze, zalaniu, powodzi itp.</label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const n = +i('n').value, d = Math.max(0, +i('d').value || 0), x = zasilekCelowy(n, d);
        o('n').textContent = String(n);
        const max = Math.max(d, x.progZywnosc);
        const rows: [string, number, number][] = [['twój dochód', d, 4], ['próg zwykły', x.prog, 2], ['próg na żywność', x.progZywnosc, 1]];
        o('s').innerHTML = rows.map(([t, v, c]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((v / max) * 100).toFixed(1)}%;--k:var(--w${c})"></i></span><b>${zl(v)}</b></div>`).join('');
        if (i('l').checked) {
          o('werdykt').textContent = 'Zasiłek celowy bez progu dochodowego';
          o('opis').textContent = 'Po zdarzeniu losowym lub klęsce żywiołowej ośrodek może przyznać pomoc niezależnie od dochodu i bez obowiązku zwrotu. Dołącz zdjęcia, protokół lub kosztorys.';
          return;
        }
        o('werdykt').textContent = { celowy: 'Zwykły zasiłek celowy', zywnosc: 'Zasiłek na żywność lub specjalny celowy', specjalny: 'Specjalny zasiłek celowy' }[x.sciezka];
        const ok = x.okresowy;
        o('opis').textContent = {
          celowy: `Dochód mieści się w progu ${zl(x.prog)}. Kwotę ustala ośrodek, bo ustawa nie podaje ani minimum, ani maksimum.${ok ? ` Poproś też o zasiłek okresowy: ${ok[0] === ok[1] ? zl(ok[0]) : `od ${zl(ok[0])} do ${zl(ok[1])}`} miesięcznie.` : ''}`,
          zywnosc: `Dochód przekracza próg o ${zl(-x.zapas)}. Na posiłek i żywność limit jest wyższy: ${zl(x.progZywnosc)}. Na inne potrzeby zostaje specjalny zasiłek celowy, najwyżej ${zl(x.specjalnyMax)}.`,
          specjalny: `Dochód przekracza próg o ${zl(-x.zapas)}. Specjalny zasiłek celowy może wynieść najwyżej ${zl(x.specjalnyMax)} i nie trzeba go zwracać. We wniosku opisz wyjątkową sytuację.`,
        }[x.sciezka];
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // dobry start (300 plus) – czy przysługuje, ile i do kiedy wypłata
  'dobry-start': async () => {
    const { dobryStart } = await import('./dobry-start');
    return (el) => {
      const dzis = new Date().toISOString().slice(0, 10), r = +dzis.slice(0, 4), md = dzis.slice(5);
      const start = md < '07-01' ? `${r}-07-01` : md > '11-30' ? `${r + 1}-07-01` : dzis;
      const rok = +start.slice(0, 4);
      el.innerHTML = `<h3>Czy dostaniesz 300 plus na dziecko?</h3>
        <label>Rok urodzenia dziecka<select data-i="u">${Array.from({ length: 21 }, (_, k) => rok - 5 - k).map((y) => `<option${y === rok - 10 ? ' selected' : ''}>${y}</option>`).join('')}</select></label>
        <label>Od września uczy się w<select data-i="p"><option value="szkola">szkole podstawowej, liceum, technikum, branżowej</option><option value="policealna">szkole policealnej lub dla dorosłych</option><option value="zerowka">przedszkolu lub zerówce</option><option value="studia">szkole wyższej (studia)</option></select></label>
        <label>Wniosek złożę<input type="date" value="${start}" data-i="w"></label>
        <label class="przelacznik"><input type="checkbox" data-i="o"> Orzeczenie: umiarkowany lub znaczny stopień albo kształcenie specjalne</label>
        <label class="przelacznik"><input type="checkbox" data-i="n"> Opieka naprzemienna orzeczona przez sąd</label>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const data = (iso: string) => new Date(iso + 'T12:00:00Z').toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
      const licz = () => {
        const wniosek = i('w').value || start, w = +wniosek.slice(0, 4), placowka = i('p').value as 'szkola';
        const x = dobryStart({ rokUrodzenia: +i('u').value, placowka, orzeczenie: i('o').checked, naprzemienna: i('n').checked, wniosek });
        o('werdykt').textContent = { ok: `${x.kwota} zł najpóźniej ${data(x.wyplata ?? wniosek)}`, placowka: '300 plus nie przysługuje', wiek: 'Nie przysługuje – przekroczony wiek', 'za-wczesnie': 'Za wcześnie na wniosek', 'po-terminie': 'Po terminie' }[x.powod];
        o('opis').textContent = {
          ok: `Wniosek na rok szkolny ${w}/${w + 1}. ${i('n').checked ? 'Drugie 150 zł dostanie drugi rodzic – musi złożyć własny wniosek.' : 'Kwota nie zależy od dochodu i jest bez podatku.'}`,
          placowka: placowka === ('zerowka' as string) ? 'Zerówka nie jest nauką w szkole, nawet gdy działa w budynku szkoły. Przy zasiłku rodzinnym możesz dostać 100 zł dodatku na rozpoczęcie zerówki.' : 'Program obejmuje szkoły, także policealne, ale nie studia.',
          wiek: `W ${w} r. najstarszy uprawniony rocznik to ${x.rocznik}${i('o').checked ? '' : `, a z orzeczeniem – ${w - 24}`}.`,
          'za-wczesnie': `ZUS przyjmuje wnioski od 1 lipca do 30 listopada ${w} r.`,
          'po-terminie': `Nabór kończy się 30 listopada. Późniejszy wniosek ZUS zostawia bez rozpatrzenia. Wyjątek: w czasie naboru trwało postępowanie o orzeczenie o niepełnosprawności. Kolejny nabór rusza 1 lipca ${w + 1} r.`,
        }[x.powod];
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // 800 plus: termin wniosku na okres czerwiec 2027 – maj 2028, termin wypłaty, utracone miesiące
  '800-plus': async () => {
    const { plan800 } = await import('./800-plus');
    return (el) => {
      const M = ['', '', 'luty', 'marzec', 'kwiecień', 'maj', 'czerwiec', 'lipiec', 'sierpień'];
      el.innerHTML = `<h3>Kiedy złożyć wniosek o 800 plus na 2027/2028?</h3>
        <label>Liczba dzieci do 18 lat <output data-o="n"></output><input type="range" min="1" max="8" step="1" value="2" data-i="n"></label>
        <label>Wniosek złożę w<select data-i="m">${[2, 3, 4, 5, 6, 7, 8].map((m) => `<option value="${m}"${m === 3 ? ' selected' : ''}>${M[m]} 2027</option>`).join('')}</select></label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const n = +i('n').value, m = +i('m').value;
        o('n').textContent = String(n);
        const p = plan800(n, m);
        const rows: [string, number, number][] = [['możliwe w okresie', p.rocznie, 4], ['dostaniesz', p.suma, 2]];
        o('s').innerHTML = rows.map(([t, v, c]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((v / p.rocznie) * 100).toFixed(1)}%;--k:var(--w${c})"></i></span><b>${zl(v)}</b></div>`).join('');
        o('werdykt').textContent = p.utracone ? `Stracisz ${zl(p.strata)} – ${p.utracone} ${p.utracone === 1 ? 'miesiąc' : 'miesiące'} bez świadczenia` : `Pierwsza wypłata najpóźniej ${p.termin}`;
        o('opis').textContent = p.utracone
          ? `Przy wniosku w ${['', '', 'lutym', 'marcu', 'kwietniu', 'maju', 'czerwcu', 'lipcu', 'sierpniu'][m]} prawo do 800 plus przysługuje dopiero od tego miesiąca, a czerwiec${p.utracone > 1 ? ' i lipiec' : ''} przepada. Wypłata do ${p.termin}. Złóż wniosek do 30 czerwca, żeby dostać świadczenie za cały okres.`
          : `${n} × 800 zł × 12 miesięcy = ${zl(p.suma)} za okres od czerwca 2027 do maja 2028 r.${m <= 4 ? ' Wniosek złożony do 30 kwietnia – ZUS wypłaci świadczenie za czerwiec najpóźniej 30 czerwca.' : ''}`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // becikowe: zapomoga 1000 zł (do 1922 zł na osobę) + dodatek z tytułu urodzenia przy prawie do zasiłku rodzinnego
  'becikowe': async () => {
    const { becikowe, rokDochodu, PROG_BECIKOWE } = await import('./becikowe');
    return (el) => {
      const M = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
      const f2 = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' zł';
      el.innerHTML = `<h3>Czy dostaniesz becikowe?</h3>
        <label>Osoby w rodzinie (z noworodkiem) <output data-o="o"></output><input type="range" min="2" max="8" step="1" value="3" data-i="o"></label>
        <label>Dochód netto rodziny miesięcznie <output data-o="d"></output><input type="range" min="0" max="15000" step="50" value="${el.dataset.dochod ?? 5400}" data-i="d"></label>
        <label>Miesiąc narodzin w 2027 r.<select data-i="m">${M.map((m, k) => `<option value="${k + 1}"${k === 2 ? ' selected' : ''}>${m.replace('stycznia', 'styczeń').replace('lutego', 'luty').replace('marca', 'marzec').replace('kwietnia', 'kwiecień').replace('maja', 'maj').replace('czerwca', 'czerwiec').replace('lipca', 'lipiec').replace('sierpnia', 'sierpień').replace('września', 'wrzesień').replace('października', 'październik').replace('listopada', 'listopad').replace('grudnia', 'grudzień')}</option>`).join('')}</select></label>
        <label class="przelacznik"><input type="checkbox" data-i="c" checked> Opieka lekarza lub położnej od 10. tygodnia ciąży</label>
        <label class="przelacznik"><input type="checkbox" data-i="n"> W rodzinie jest dziecko z orzeczeniem o niepełnosprawności</label>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const osoby = +i('o').value, d = +i('d').value, m = +i('m').value;
        o('o').textContent = String(osoby); o('d').textContent = zl(d);
        const r = becikowe({ osoby, dochod: d, opieka10: i('c').checked, niepelnosprawne: i('n').checked });
        const rok = rokDochodu(2027, m);
        if (!i('c').checked) { o('werdykt').textContent = 'Becikowe nie przysługuje'; o('opis').textContent = 'Warunkiem jest opieka lekarza lub położnej najpóźniej od 10. tygodnia ciąży do porodu, potwierdzona zaświadczeniem. Nie dotyczy to opiekunów prawnych i faktycznych ani rodziców adopcyjnych.'; return; }
        o('werdykt').textContent = r.razem ? `${zl(r.razem)} – ${r.dodatek ? 'becikowe i dodatek z tytułu urodzenia' : 'becikowe'}` : 'Dochód za wysoki – becikowe nie przysługuje';
        o('opis').textContent = `Dochód na osobę: ${f2(r.naOsobe)} (próg ${zl(PROG_BECIKOWE)}). Przy narodzinach w ${m >= 11 ? 'listopadzie lub grudniu' : 'styczniu–październiku'} 2027 r. liczy się przeciętny dochód netto z ${rok} r. ${r.dodatek ? 'Dochód mieści się też w kryterium zasiłku rodzinnego – razem z nim przysługuje dodatek z tytułu urodzenia dziecka (1000 zł).' : ''} Wniosek w gminie w 12 miesięcy od narodzin.`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // świadczenie pielęgnacyjne 2027: 3488 zł, +100% na każde kolejne dziecko z orzeczeniem, składki z gminy
  'pielegnacyjne': async () => {
    const { pielegnacyjne } = await import('./pielegnacyjne');
    return (el) => {
      el.innerHTML = `<h3>Ile wyniesie świadczenie pielęgnacyjne w 2027 roku?</h3>
        <label>Dzieci z orzeczeniem pod Twoją opieką <output data-o="n"></output><input type="range" min="1" max="4" step="1" value="1" data-i="n"></label>
        <div class="wz-slupki" data-o="s"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = el.querySelector<HTMLInputElement>('[data-i="n"]')!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const n = +i.value; o('n').textContent = String(n);
        const a = pielegnacyjne(2026, n), b = pielegnacyjne(2027, n);
        const rows: [string, number, number][] = [['2026 r.', a.miesiecznie, 4], ['2027 r.', b.miesiecznie, 2]];
        o('s').innerHTML = rows.map(([t, v, c]) => `<div class="ws-wiersz"><span class="ws-et">${t} – miesięcznie</span><span class="ws-pasek"><i style="--w:${((v / b.miesiecznie) * 100).toFixed(1)}%;--k:var(--w${c})"></i></span><b>${zl(v)}</b></div>`).join('');
        o('werdykt').textContent = `${zl(b.miesiecznie)} miesięcznie, ${zl(b.rocznie)} w 2027 r.`;
        o('opis').textContent = `${n > 1 ? `Na drugie i każde kolejne dziecko świadczenie rośnie o 100% – ${n} × ${zl(b.kwota)}. ` : ''}Bez kryterium dochodowego i bez podatku. Gmina opłaca składki emerytalne i rentowe od kwoty świadczenia – na konto w ZUS trafia ok. ${zl(b.skladkaEmerytalna)} miesięcznie (jeśli nie masz innego tytułu do ubezpieczeń). Możesz pracować bez limitu zarobków.`;
      };
      i.addEventListener('input', licz);
      licz();
    };
  },
  // renta socjalna 2027: kwota po waloryzacji, dodatek dopełniający, dorabianie (progi 70% i 130%)
  'renta-socjalna': async () => {
    const { rentaSocjalna2027, dorabianie, DODATEK_DOPELNIAJACY_2026, PROG_70, PROG_130 } = await import('./renta-socjalna');
    const { nettoEmerytury } = await import('./emerytura');
    const { WARIANTY } = await import('./waloryzacja');
    return (el) => {
      const f2 = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' zł';
      el.innerHTML = `<h3>Ile wyniesie renta socjalna w 2027 roku?</h3>
        <label>Wskaźnik waloryzacji od 1 marca 2027 r.<select data-i="k">${WARIANTY.map((v, k) => `<option value="${v.wskaznik}"${k === 0 ? ' selected' : ''}>${String(v.wskaznik).replace('.', ',')}% – ${v.opis}</option>`).join('')}</select></label>
        <label>Przychód z pracy miesięcznie (brutto) <output data-o="p"></output><input type="range" min="0" max="14000" step="100" value="0" data-i="p"></label>
        <label class="przelacznik"><input type="checkbox" data-i="d"> Orzeczona niezdolność do samodzielnej egzystencji (dodatek dopełniający)</label>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const r27 = rentaSocjalna2027(+i('k').value), p = +i('p').value;
        o('p').textContent = zl(p);
        const d = dorabianie(p, r27);
        const t: string[] = [];
        if (d.status === 'zawieszona') { o('werdykt').textContent = 'Renta socjalna zawieszona'; t.push(`Przychód ponad 130% przeciętnego wynagrodzenia (${f2(PROG_130)}) zawiesza rentę i dodatek dopełniający.`); }
        else {
          o('werdykt').textContent = `${f2(d.renta)} brutto od marca 2027 r. (${f2(d.netto)} na rękę)`;
          t.push(d.status === 'zmniejszona' ? `Przychód ponad ${f2(PROG_70)} zmniejsza rentę o nadwyżkę, najwyżej o 989,41 zł.` : `Pełna renta – 100% najniższej renty (${f2(r27)} brutto, na rękę ${f2(nettoEmerytury(r27))}).`);
          if (i('d').checked) t.push(`Do tego dodatek dopełniający – ${f2(DODATEK_DOPELNIAJACY_2026)} (kwota od marca 2026 r.; od marca 2027 r. wzrośnie o inflację)${d.status === 'zmniejszona' ? ' – przy dorabianiu też podlega zmniejszeniu' : ''}.`);
        }
        t.push('Progi dorabiania ZUS zmienia co kwartał – tu według kwot od 1 grudnia 2026 r.');
        o('opis').textContent = t.join(' ');
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // kasa fiskalna 2027: limit 20 000 zł (proporcjonalny przy starcie), od kiedy kasa, czynności obowiązkowe, ulga 700 zł
  'kasa-fiskalna': async () => {
    const { odKiedyKasa, ulgaNaKase } = await import('./kasa-fiskalna');
    return (el) => {
      const M = ['', 'stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
      const MW = ['', 'styczniu', 'lutym', 'marcu', 'kwietniu', 'maju', 'czerwcu', 'lipcu', 'sierpniu', 'wrześniu', 'październiku', 'listopadzie', 'grudniu'];
      el.innerHTML = `<h3>Czy potrzebujesz kasy fiskalnej w 2027 roku?</h3>
        <label>Rodzaj sprzedaży<select data-i="r"><option value="z">zwykła sprzedaż towarów lub usług</option><option value="o">z listy „zawsze z kasą” (np. fryzjer, gastronomia, naprawa aut, elektronika)</option><option value="p">tylko usługi, wszystkie płatności przelewem</option></select></label>
        <label>Sprzedaż dla osób prywatnych w 2027 r. (netto) <output data-o="s"></output><input type="range" min="0" max="120000" step="1000" value="30000" data-i="s"></label>
        <label>Start sprzedaży<select data-i="m"><option value="1">prowadzę cały rok</option>${[2,3,4,5,6,7,8,9,10,11,12].map((m) => `<option value="${m}">od ${M[m]} 2027 r.</option>`).join('')}</select></label>
        <label>Cena kasy netto <output data-o="c"></output><input type="range" min="300" max="3000" step="50" value="1200" data-i="c"></label>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const r = i('r').value, s = +i('s').value, m = +i('m').value, c = +i('c').value;
        o('s').textContent = zl(s); o('c').textContent = zl(c);
        const ulga = ulgaNaKase(c);
        const uw = `Ulga na zakup kasy: ${zl(ulga)} (90% ceny netto, najwyżej 700 zł) – jeśli kupisz ją najpóźniej 6 miesięcy od rozpoczęcia ewidencji.`;
        if (r === 'o') { o('werdykt').textContent = `Kasa od pierwszej sprzedaży${m > 1 ? ` (od ${M[m]})` : ''}`; o('opis').textContent = `Ta czynność jest wyłączona ze zwolnień – kasa jest potrzebna niezależnie od obrotów. ${uw}`; return; }
        if (r === 'p') { o('werdykt').textContent = 'Kasa niepotrzebna'; o('opis').textContent = 'Usługi dla osób prywatnych są zwolnione z kasy, gdy cała zapłata wpływa na rachunek bankowy, a z dokumentów wynika, za jaką usługę (poz. 42 załącznika). Usługa opłacona gotówką nie korzysta z tego zwolnienia – wtedy liczy się limit 20 000 zł.'; return; }
        const k = odKiedyKasa(s, m);
        if (k.od === null && k.miesiacPrzekroczenia === null) { o('werdykt').textContent = 'Kasa niepotrzebna w 2027 r.'; o('opis').textContent = `Sprzedaż mieści się w limicie ${zl(k.limit)}${m > 1 ? ' (20 000 zł w proporcji do miesięcy działalności)' : ''}. Pilnuj limitu na bieżąco – po przekroczeniu masz 2 miesiące na kasę.`; return; }
        o('werdykt').textContent = `Kasa od 1 ${M[k.od!]} ${(k as { rok?: number }).rok ?? 2027} r.`;
        o('opis').textContent = `Przy równej sprzedaży limit ${zl(k.limit)} przekroczysz w ${MW[k.miesiacPrzekroczenia!]}. Zwolnienie traci moc po upływie 2 kolejnych miesięcy. ${uw}`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  'zwolnienie-vat': async () => {
    const { zwolnienieVat, kosztVatDlaKonsumentow } = await import('./zwolnienie-vat');
    return (el) => {
      const M = ['', 'stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
      const MW = ['', 'styczniu', 'lutym', 'marcu', 'kwietniu', 'maju', 'czerwcu', 'lipcu', 'sierpniu', 'wrześniu', 'październiku', 'listopadzie', 'grudniu'];
      el.innerHTML = `<h3>Czy w 2027 roku zostaniesz przy zwolnieniu z VAT?</h3>
        <label>Rodzaj działalności<select data-i="r"><option value="z">zwykłe usługi lub handel</option><option value="w">wyłączona ze zwolnienia (np. usługi prawnicze, doradcze, jubilerskie, windykacja, części do aut)</option></select></label>
        <label>Sprzedaż w 2027 r. <output data-o="s"></output><input type="range" min="0" max="400000" step="5000" value="180000" data-i="s"></label>
        <label>Start działalności<select data-i="m"><option value="1">prowadzę cały rok</option>${[2,3,4,5,6,7,8,9,10,11,12].map((m) => `<option value="${m}">od ${M[m]} 2027 r.</option>`).join('')}</select></label>
        <label>Koszty firmy z VAT rocznie (brutto) <output data-o="k"></output><input type="range" min="0" max="150000" step="1000" value="20000" data-i="k"></label>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small><small data-o="koszt"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const r = i('r').value, s = +i('s').value, m = +i('m').value, k = +i('k').value;
        o('s').textContent = zl(s); o('k').textContent = zl(k);
        const kv = kosztVatDlaKonsumentow(s, k);
        o('koszt').textContent = `Gdyby VAT obejmował całą tę sprzedaż dla osób prywatnych przy tych samych cenach, VAT 23% zabrałby ok. ${zl(kv.vatNalezny)} rocznie, a odliczenie VAT od kosztów oddałoby ${zl(kv.vatNaliczony)} – na czysto ${zl(Math.max(0, kv.koszt))} mniej przychodu. Klientom firmowym VAT zwykle nie przeszkadza, bo go odliczają.`;
        if (r === 'w') { o('werdykt').textContent = `VAT od pierwszej sprzedaży${m > 1 ? ` (od ${M[m]})` : ''}`; o('opis').textContent = 'Ta działalność jest wyłączona ze zwolnienia podmiotowego (art. 113 ust. 13 ustawy o VAT) – limit 240 000 zł jej nie dotyczy. Rejestracja VAT-R przed pierwszą sprzedażą.'; return; }
        const z = zwolnienieVat(s, m);
        if (z.miesiac === null) { o('werdykt').textContent = 'Zwolnienie z VAT przez cały 2027 r.'; o('opis').textContent = `Sprzedaż mieści się w limicie ${zl(z.limit)}${m > 1 ? ' (240 000 zł w proporcji do dni działalności w roku)' : ''}. Pilnuj sumy na bieżąco – liczy się sprzedaż bez VAT od początku roku.`; return; }
        o('werdykt').textContent = `VAT od sprzedaży, która przekroczy ${zl(z.limit)} – przy równej sprzedaży w ${MW[z.miesiac]}`;
        o('opis').textContent = `Zwolnienie traci moc od czynności, którą przekroczysz limit – VAT liczysz od całej tej transakcji (nie tylko od nadwyżki) i od każdej kolejnej. Zgłoszenie VAT-R złóż przed nią. Do zwolnienia wrócisz najwcześniej od 1 stycznia ${z.powrot} r.`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  'nagroda-jubileuszowa': async () => {
    const { nagrodaJubileuszowa, nastepnyJubileusz } = await import('./nagroda-jubileuszowa');
    return (el) => {
      el.innerHTML = `<h3>Ile wyniesie twoja nagroda jubileuszowa?</h3>
        <label>Gdzie pracujesz?<select data-i="s"><option value="b">urząd, samorząd, służba cywilna, szkoła (nauczyciel)</option><option value="p">firma prywatna lub inna jednostka</option></select></label>
        <label>Staż pracy – lata <output data-o="l"></output><input type="range" min="0" max="45" step="1" value="18" data-i="l"></label>
        <label>Staż pracy – miesiące <output data-o="m"></output><input type="range" min="0" max="11" step="1" value="6" data-i="m"></label>
        <label>Wynagrodzenie miesięczne brutto <output data-o="w"></output><input type="range" min="4000" max="20000" step="100" value="7000" data-i="w"></label>
        <label class="przelacznik"><input type="checkbox" data-i="p32"> dochód w roku przekroczy 120 000 zł (PIT 32%)</label>
        <div class="wz-wynik"><small data-o="kiedy"></small><b data-o="kw"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const lat = (n: number) => (n === 1 ? 'rok' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'lata' : 'lat');
      const mies = (n: number) => (n === 1 ? 'miesiąc' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'miesiące' : 'miesięcy');
      const licz = () => {
        const l = +i('l').value, m = +i('m').value, w = +i('w').value, st = i('p32').checked ? 0.32 : 0.12;
        o('l').textContent = `${l} ${lat(l)}`; o('m').textContent = `${m} ${mies(m)}`; o('w').textContent = zl(w);
        const j = nastepnyJubileusz(l, m);
        if (!j) { o('kiedy').textContent = 'Staż 45 lat i więcej'; o('kw').textContent = 'To już ostatni jubileusz'; o('opis').textContent = 'Najwyższa nagroda – 400% pensji – przysługuje po 45 latach pracy. Kolejnych stopni przepisy nie przewidują.'; return; }
        const n = nagrodaJubileuszowa(w, j.procent, st);
        const za = j.brakMiesiecy >= 12 ? `${Math.floor(j.brakMiesiecy / 12)} ${lat(Math.floor(j.brakMiesiecy / 12))}${j.brakMiesiecy % 12 ? ` i ${j.brakMiesiecy % 12} ${mies(j.brakMiesiecy % 12)}` : ''}` : `${j.brakMiesiecy} ${mies(j.brakMiesiecy)}`;
        o('kiedy').textContent = `Najbliższy jubileusz: ${j.lata} lat pracy (${j.procent}% pensji) – za ${za}`;
        o('kw').textContent = `${zl(n.brutto)} brutto · ok. ${zl(n.netto)} na rękę`;
        const em = j.przyEmeryturze && i('s').value === 'b' ? ' Do jubileuszu brakuje mniej niż 12 miesięcy – pracownik samorządowy, który teraz odchodzi na emeryturę lub rentę, dostaje nagrodę w dniu rozwiązania umowy.' : '';
        o('opis').textContent = (i('s').value === 'p'
          ? 'Kodeks pracy nie przewiduje nagrody jubileuszowej – w firmie przysługuje tylko, gdy przewiduje ją regulamin wynagradzania, układ zbiorowy albo umowa. Kwota pokazuje wariant ze skalą z budżetówki.'
          : `Od nagrody nie płaci się składek ZUS ani zdrowotnej – potrąca się tylko zaliczkę na PIT (${Math.round(st * 100)}%): ${zl(n.pit)}. U pracowników samorządowych podstawą jest pensja liczona jak ekwiwalent za urlop, ze stałymi dodatkami.`) + em;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  'fundusz-alimentacyjny': async () => {
    const { swiadczenieFA, terminFA, KRYTERIUM_FA } = await import('./fundusz-alimentacyjny');
    return (el) => {
      const MW = ['', 'styczniu', 'lutym', 'marcu', 'kwietniu', 'maju', 'czerwcu', 'lipcu', 'sierpniu', 'wrześniu', 'październiku', 'listopadzie', 'grudniu'];
      const MO = ['', 'stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
      el.innerHTML = `<h3>Ile dostaniesz z funduszu alimentacyjnego na 2027/2028?</h3>
        <label>Zasądzone alimenty na dziecko miesięcznie <output data-o="a"></output><input type="range" min="100" max="2000" step="50" value="800" data-i="a"></label>
        <label>Dzieci z zasądzonymi alimentami <output data-o="d"></output><input type="range" min="1" max="5" step="1" value="1" data-i="d"></label>
        <label>Osoby w rodzinie (razem z tobą) <output data-o="o"></output><input type="range" min="2" max="8" step="1" value="2" data-i="o"></label>
        <label>Dochód netto rodziny miesięcznie (z 2026 r.) <output data-o="n"></output><input type="range" min="0" max="12000" step="100" value="3600" data-i="n"></label>
        <label>Wniosek złożony w<select data-i="m"><option value="7">lipcu 2027 (tylko elektronicznie)</option><option value="8" selected>sierpniu 2027</option><option value="9">wrześniu 2027</option><option value="10">październiku 2027</option><option value="11">listopadzie 2027</option><option value="12">grudniu 2027</option><option value="1">styczniu 2028</option></select></label>
        <div class="wz-wynik"><small data-o="na"></small><b data-o="kw"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const a = +i('a').value, d = Math.min(+i('d').value, +i('o').value - 1), os = +i('o').value, n = +i('n').value, m = +i('m').value;
        o('a').textContent = zl(a); o('d').textContent = String(d); o('o').textContent = String(os); o('n').textContent = zl(n);
        const naOs = Math.round((n / os) * 100) / 100;
        const s = swiadczenieFA(a, naOs);
        o('na').textContent = `Dochód na osobę: ${zl(naOs)} (kryterium ${zl(KRYTERIUM_FA)})`;
        if (s.kwota === 0) { o('kw').textContent = 'Świadczenie nie przysługuje'; o('opis').textContent = `Dochód przekracza kryterium o ${zl(s.przekroczenie)} na osobę – po odjęciu tej kwoty od ${zl(s.pelne)} zostaje mniej niż 100 zł, a takiego świadczenia się nie wypłaca.`; return; }
        const t = terminFA(m);
        o('kw').textContent = `${zl(s.kwota)} na dziecko${d > 1 ? ` · ${zl(s.kwota * d)} razem` : ''} miesięcznie`;
        const zl1 = s.przekroczenie > 0 ? `Dochód przekracza kryterium o ${zl(s.przekroczenie)} na osobę – o tyle mniej na każde dziecko (zasada „złotówka za złotówkę”). ` : a > 1000 ? 'Świadczenie wynosi najwyżej 1000 zł, nawet przy wyższych alimentach. ' : '';
        o('opis').textContent = zl1 + (t.stracone === 0
          ? `Świadczenie od października 2027 r., pierwsza wypłata do ${t.wyplata}${m === 10 ? ' (z wyrównaniem za październik)' : m === 9 ? ' (z wyrównaniem za październik)' : ''}.`
          : `Prawo od miesiąca wniosku – od ${MO[t.od]}. Przy wniosku w ${MW[m]} przepada ${t.stracone} ${t.stracone === 1 ? 'miesiąc' : 'miesiące'} (${zl(s.kwota * d * t.stracone)}). Wypłata do ${t.wyplata}.`);
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  'zasilek-rodzinny': async () => {
    const { zasilekRodzinny } = await import('./zasilek-rodzinny');
    return (el) => {
      el.innerHTML = `<h3>Ile wyniesie zasiłek rodzinny z dodatkami?</h3>
        <label>Dzieci do 5 lat <output data-o="a"></output><input type="range" min="0" max="5" step="1" value="1" data-i="a"></label>
        <label>Dzieci 5–17 lat <output data-o="b"></output><input type="range" min="0" max="6" step="1" value="1" data-i="b"></label>
        <label>Dzieci 18–23 lata, które się uczą <output data-o="c"></output><input type="range" min="0" max="4" step="1" value="0" data-i="c"></label>
        <label>Osoby w rodzinie (razem z rodzicami) <output data-o="o"></output><input type="range" min="2" max="10" step="1" value="4" data-i="o"></label>
        <label>Dochód netto rodziny miesięcznie (z 2025 r.) <output data-o="d"></output><input type="range" min="0" max="8000" step="50" value="2600" data-i="d"></label>
        <label class="przelacznik"><input type="checkbox" data-i="orz"> dziecko z orzeczeniem o niepełnosprawności</label>
        <label class="przelacznik"><input type="checkbox" data-i="sam"> samotny rodzic – drugi rodzic nie żyje, jest nieznany albo sąd oddalił powództwo o alimenty</label>
        <div class="wz-wynik"><small data-o="kr"></small><b data-o="kw"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const a = +i('a').value, b = +i('b').value, c = +i('c').value, dz = a + b + c;
        const min = dz + 1;
        if (+i('o').value < min) i('o').value = String(min);
        const os = +i('o').value, d = +i('d').value;
        o('a').textContent = String(a); o('b').textContent = String(b); o('c').textContent = String(c); o('o').textContent = String(os); o('d').textContent = zl(d);
        const r = zasilekRodzinny({ do5: a, do18: b, do24: c, osoby: os, dochod: d, orzeczenie: i('orz').checked, samotne: i('sam').checked });
        o('kr').textContent = `Próg dla rodziny: ${zl(r.limit)} netto (${os} × ${zl(r.kryterium)}) · dochód na osobę: ${zl(Math.round((d / os) * 100) / 100)}`;
        if (dz === 0) { o('kw').textContent = 'Dodaj dzieci'; o('opis').textContent = ''; return; }
        if (r.miesiecznie === 0) { o('kw').textContent = 'Zasiłek nie przysługuje'; o('opis').textContent = `Dochód przekracza próg o ${zl(r.przekroczenie)} – po odjęciu tej kwoty od zasiłków z dodatkami zostaje mniej niż 20 zł miesięcznie.`; return; }
        o('kw').textContent = `${zl(r.miesiecznie)} miesięcznie · ${zl(r.rocznie)} rocznie`;
        o('opis').textContent = r.pomniejszone
          ? `Dochód przekracza próg o ${zl(r.przekroczenie)} – zasiłki z dodatkami (z dodatkiem szkolnym w 1/12) zmniejszają się o tę kwotę: złotówka za złotówkę.`
          : `Zasiłki${dz >= 3 ? ', dodatek dla rodziny wielodzietnej' : ''}${i('sam').checked ? ', dodatek dla samotnego rodzica' : ''} – plus ${zl(r.rokSzkolny)} dodatku na rozpoczęcie roku szkolnego raz w roku (przyjmujemy, że dzieci od 5 lat chodzą do szkoły lub zerówki). Kwoty obowiązują do 31 października 2027 r.`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  'swiadczenie-urlopowe': async () => {
    const { swiadczenieUrlopowe } = await import('./swiadczenie-urlopowe');
    return (el) => {
      el.innerHTML = `<h3>Ile może wynieść twoje świadczenie urlopowe?</h3>
        <label>Pracodawca<select data-i="f"><option value="m">mniej niż 50 etatów, bez funduszu socjalnego</option><option value="z">ma fundusz socjalny (ZFŚS) – m.in. 50+ etatów, budżetówka</option></select></label>
        <label>Rodzaj zatrudnienia<select data-i="r"><option value="zwykly">zwykły pracownik</option><option value="szczegolne">praca w szczególnych warunkach lub o szczególnym charakterze</option><option value="mlodociany1">młodociany – 1. rok nauki</option><option value="mlodociany2">młodociany – 2. rok nauki</option><option value="mlodociany3">młodociany – 3. rok nauki</option></select></label>
        <label>Etat<select data-i="e"><option value="1">pełny</option><option value="0.75">3/4</option><option value="0.5">1/2</option><option value="0.25">1/4</option></select></label>
        <label class="przelacznik"><input type="checkbox" data-i="u" checked> w tym roku biorę co najmniej 14 kolejnych dni kalendarzowych urlopu</label>
        <label class="przelacznik"><input type="checkbox" data-i="p32"> dochód w roku przekroczy 120 000 zł (PIT 32%)</label>
        <div class="wz-wynik"><small>Najwyżej (limit z 2026 r.)</small><b data-o="kw"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const s = swiadczenieUrlopowe(2026, +i('e').value, i('r').value as 'zwykly', i('p32').checked ? 0.32 : 0.12)!;
        if (i('f').value === 'z') { o('kw').textContent = 'Świadczenie urlopowe nie przysługuje'; o('opis').textContent = 'Pracodawca z funduszem socjalnym nie wypłaca świadczenia urlopowego – zamiast tego może dofinansować wypoczynek z ZFŚS („wczasy pod gruszą”) według regulaminu funduszu i twojej sytuacji życiowej.'; return; }
        if (!i('u').checked) { o('kw').textContent = 'Świadczenie nie przysługuje'; o('opis').textContent = 'Warunkiem jest urlop wypoczynkowy trwający co najmniej 14 kolejnych dni kalendarzowych w danym roku (weekendy i święta w środku się liczą). Bez takiego urlopu pracodawca nie musi wypłacać świadczenia.'; return; }
        o('kw').textContent = `${zl(s.brutto)} brutto · ok. ${zl(s.netto)} na rękę`;
        o('opis').textContent = `To górna granica – kwotę ustala pracodawca. Od świadczenia nie płaci się składek ZUS ani zdrowotnej, tylko zaliczkę na PIT: ${zl(s.pit)}. Limit na 2027 r. GUS poda w lutym 2027 r. – przy rosnących płacach najpewniej będzie wyższy. Pracodawca może też nie wypłacać świadczenia, jeśli poinformuje o tym pracowników w styczniu (albo zapisze to w regulaminie wynagradzania lub układzie zbiorowym).`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // PIT-11 → PIT-37: kwoty z pozycji wzoru PIT-11(29), bez ulg i innych dochodów
  'pit-11': async () => {
    const { rozliczPit11 } = await import('./pit-11');
    return (el) => {
      el.innerHTML = `<h3>Przepisz PIT-11 – będzie zwrot czy dopłata?</h3>
        <label>Przychód z etatu (poz. 29)<input type="number" min="0" step="0.01" value="72000" data-i="p"></label>
        <label>Koszty uzyskania (poz. 30)<input type="number" min="0" step="0.01" value="3000" data-i="k"></label>
        <label>Składki na ubezpieczenia społeczne (poz. 95)<input type="number" min="0" step="0.01" value="9871.20" data-i="s"></label>
        <label>Zaliczka pobrana przez płatnika (poz. 33)<input type="number" min="0" step="1" value="7092" data-i="z"></label>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => Math.max(0, +el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value || 0);
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const w = rozliczPit11({ przychod: i('p'), koszty: i('k'), skladki: i('s'), zaliczka: i('z') });
        o('werdykt').textContent = w.wynik > 0 ? `Zwrot: ${zl(w.wynik)}` : w.wynik < 0 ? `Dopłata: ${zl(-w.wynik)}` : 'Rozliczenie na zero';
        o('opis').textContent = `Podstawa ${zl(w.podstawa)}, podatek za rok ${zl(w.podatek)}. Bez ulg, wspólnego rozliczenia i innych dochodów – za 2026 r.`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // PIT-37 (31) pole po polu: dane z PIT-11 → numery pozycji zeznania, wynik w poz. 142/143 i 149
  'pit-37-pola': async () => {
    const { pit37 } = await import('./pit37');
    return (el) => {
      const zg = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' } as Intl.NumberFormatOptions) + ' zł';
      el.innerHTML = `<h3>Co wpisać w PIT-37 za 2026 rok?</h3>
        <label>Sposób rozliczenia (poz. 9)<select data-i="s"><option value="indywidualnie">indywidualnie</option><option value="malzonek">z małżonkiem bez dochodów</option><option value="samotny">jako osoba samotnie wychowująca dzieci</option></select></label>
        <label>Przychód z etatu z PIT-11<input type="number" min="0" step="0.01" value="72000" data-i="p"></label>
        <label>Koszty uzyskania z PIT-11<input type="number" min="0" step="0.01" value="3000" data-i="k"></label>
        <label>Zaliczka pobrana przez pracodawcę<input type="number" min="0" step="1" value="3492" data-i="z"></label>
        <label>Składki społeczne (emerytalna, rentowa, chorobowa)<input type="number" min="0" step="0.01" value="9871.20" data-i="sp"></label>
        <label>Składka zdrowotna<input type="number" min="0" step="0.01" value="5591.64" data-i="zd"></label>
        <label>Ulga na dzieci za 2026 r. (0, jeśli brak)<input type="number" min="0" step="0.01" value="2224.08" data-i="d"></label>
        <label>Inne odliczenia od dochodu z PIT/O (IKZE, internet, darowizny)<input type="number" min="0" step="0.01" value="0" data-i="o"></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => Math.max(0, +el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value || 0);
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const sposob = el.querySelector<HTMLSelectElement>('[data-i="s"]')!.value as 'indywidualnie' | 'malzonek' | 'samotny';
        const w = pit37({ sposob, etatPrzychod: i('p'), etatKoszty: i('k'), etatZaliczka: i('z'), spoleczne: i('sp'), zdrowotna: i('zd'), ulgaNaDzieci: i('d'), odliczeniaDochodu: i('o') });
        const wiersze: [string, string][] = [
          ['52 – przychód z etatu', zg(w.p52)], ['53 – koszty', zg(w.p53)], ['54 – dochód', zg(w.p54)], ['56 – zaliczka', zg(w.p56)],
          ['126 – składki społeczne', zg(w.p126)],
          ...(w.p128 ? [['128 – odliczenia z PIT/O', zg(w.p128)] as [string, string]] : []),
          ['131 – dochód po odliczeniach', zg(w.p131)],
          [`133 – podstawa${sposob === 'indywidualnie' ? '' : ' (połowa dochodu)'}`, `${w.p133.toLocaleString('pl-PL', { useGrouping: 'always' } as Intl.NumberFormatOptions)} zł`],
          ['134 – podatek ze skali', zg(w.p134)],
          ...(w.p137 ? [['137 – ulga na dzieci', zg(w.p137)] as [string, string]] : []),
          ['141 – podatek należny', `${w.p141} zł`],
          [w.p142 ? '142 – podatek do zapłaty' : '143 – nadpłata', `${w.p142 || w.p143} zł`],
          ...(w.p148 ? [['144 – składki społeczne i zdrowotna', zg(w.p144)], ['148 – dodatkowy zwrot ulgi na dzieci', zg(w.p148)]] as [string, string][] : []),
          ...(w.p149 ? [['149 – łączny zwrot', zg(w.p149)] as [string, string]] : []),
        ];
        o('lista').innerHTML = wiersze.map(([n, v]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">poz. ${n}</span><b>${v}</b></div>`).join('');
        o('werdykt').textContent = w.wynik > 0 ? `Zwrot: ${zg(w.wynik)}` : w.wynik < 0 ? `Dopłata: ${zl(-w.wynik)}` : 'Rozliczenie na zero';
        o('opis').textContent = `Jeden PIT-11 z etatu, wzór PIT-37 (31), skala za 2026 r. Ulgi na dzieci i odliczenia z PIT/O wpisuje się najpierw w załączniku – tu są tylko ich sumy. Organizacji pożytku publicznego możesz przekazać do ${zg(w.opp)} (poz. 152).`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // alimenty w PIT: dla kogo + kwota → zwolnione, opodatkowane, podatek (art. 21 ust. 1 pkt 127)
  'alimenty-pit': async () => {
    const { alimentyPit } = await import('./alimenty');
    return (el) => {
      const zc = (n: number) => Math.round(n).toLocaleString('pl-PL', { useGrouping: 'always' } as Intl.NumberFormatOptions) + ' zł';
      el.innerHTML = `<h3>Czy od Twoich alimentów trzeba zapłacić podatek?</h3>
        <label>Na kogo są alimenty?<select data-i="o"><option value="dziecko">dziecko do 25 lat lub z zasiłkiem pielęgn.</option><option value="inna-sad">inna osoba – z wyroku lub ugody sądu</option><option value="inna-dobrowolnie">inna osoba – dobrowolnie, bez sądu</option></select></label>
        <label>Kwota miesięcznie <output data-o="k"></output><input type="range" min="100" max="5000" step="50" value="1500" data-i="k"></label>
        <label>Liczba miesięcy w 2026 r.<input type="number" min="1" max="12" step="1" value="12" data-i="m"></label>
        <label>Twoje inne dochody na skali w roku (po kosztach i składkach)<input type="number" min="0" step="1000" value="70000" data-i="d"></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const v = (k: string) => el.querySelector<HTMLInputElement | HTMLSelectElement>(`[data-i="${k}"]`)!.value;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const w = alimentyPit({ odbiorca: v('o') as 'dziecko', miesiecznie: +v('k') || 0, miesiecy: +v('m') || 12, inneDochody: +v('d') || 0 });
        o('k').textContent = zc(+v('k'));
        o('lista').innerHTML = ([['Alimenty w roku', zc(w.razem)], ['Zwolnione z podatku', zc(w.zwolnione)], ['Do opodatkowania', zc(w.opodatkowane)], ['Podatek od alimentów', zc(w.podatek)]] as [string, string][])
          .map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join('');
        o('werdykt').textContent = !w.pit36 ? 'Alimenty są w całości wolne od podatku' : w.podatek ? `Podatek: ${zc(w.podatek)}` : 'Podatek 0 zł, ale alimenty trzeba wykazać';
        o('opis').textContent = !w.pit36 ? 'Nie wpisujesz ich do zeznania.' : 'Opodatkowaną część wykazujesz w PIT-36 jako przychód z innych źródeł, razem z pozostałymi dochodami na skali. Wyliczenie według skali 12% i 32% za 2026 r., bez ulg.';
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // samotny rodzic: pensja brutto + liczba dzieci → zwrot osobno i jako samotny rodzic (art. 6 ust. 4c–4d)
  'samotny-rodzic': async () => {
    const [{ obliczWspolne }, { obliczRok }] = await Promise.all([import('./wspolne-rozliczenie'), import('./wynagrodzenie')]);
    return (el) => {
      const zc = (n: number) => Math.round(n).toLocaleString('pl-PL', { useGrouping: 'always' } as Intl.NumberFormatOptions) + ' zł';
      el.innerHTML = `<h3>Ile zyskasz, rozliczając się jako samotny rodzic?</h3>
        <label>Pensja brutto miesięcznie w 2026 r. <output data-o="b"></output><input type="range" min="4800" max="25000" step="100" value="${el.dataset.brutto ?? 6000}" data-i="b"></label>
        <label>Liczba dzieci<select data-i="d"><option>1</option><option selected>2</option><option>3</option><option>4</option></select></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const b = +el.querySelector<HTMLInputElement>('[data-i="b"]')!.value, d = +el.querySelector<HTMLSelectElement>('[data-i="d"]')!.value;
        o('b').textContent = zc(b);
        const r = obliczRok({ rok: 2026, brutto: b, pit2: 300 });
        const w = obliczWspolne({ rok: 2026, tryb: 'samotny', dzieci: d, a: { przychod: r.suma.brutto, koszty: r.suma.koszty, spoleczne: r.suma.spoleczne, zdrowotna: r.suma.zdrowotna, zaliczki: r.suma.zaliczka } });
        const wynik = (s: number) => (s >= 0 ? `zwrot ${zc(s)}` : `dopłata ${zc(-s)}`);
        o('lista').innerHTML = ([
          ['Dochód po składkach', zc(w.osoby[0].dochod)],
          ['Zaliczki pobrane przez pracodawcę', zc(r.suma.zaliczka)],
          ['Podatek osobno (przed ulgą na dzieci)', zc(w.osobno.podatekPrzedUlga)],
          ['Podatek jako samotny rodzic (przed ulgą)', zc(w.razem.podatekPrzedUlga)],
          ['Ulga na dzieci', zc(w.ulga)],
          ['Wynik PIT-37 osobno', wynik(w.osobno.saldo)],
          ['Wynik PIT-37 jako samotny rodzic', wynik(w.razem.saldo)],
        ] as [string, string][]).map(([n, v]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${v}</b></div>`).join('');
        o('werdykt').textContent = w.oszczednosc > 0 ? `Zyskujesz ${zc(w.oszczednosc)} rocznie` : 'Przy tym dochodzie nie zyskujesz nic';
        o('opis').textContent = `Etat przez cały 2026 r., PIT-2 złożony, skala 12% i 32%. ${w.uwagi.join(' ')} Ulgę na dzieci liczymy dla jednego rodzica – jeśli dzielisz ją z drugim rodzicem, będzie niższa.`.trim();
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // Czy to wpisać do PIT? – zwolnienia z art. 21 i wpływy poza PIT
  'zwolnione-z-pit': async () => {
    const { POZYCJE, ocen } = await import('./zwolnienia-pit');
    return (el) => {
      const okres: Record<string, string> = { rok: 'w roku', miesiac: 'miesięcznie', jednorazowo: 'jednorazowo' };
      el.innerHTML = `<h3>Czy to trzeba wpisać do PIT?</h3>
        <label>Co dostajesz?<select data-i="id">${POZYCJE.map((p) => `<option value="${p.id}">${p.nazwa}</option>`).join('')}</select></label>
        <label data-o="kw"><span data-o="okres"></span><input type="number" min="0" step="1" value="1500" data-i="k"></label>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const sel = el.querySelector<HTMLSelectElement>('[data-i="id"]')!;
      const inp = el.querySelector<HTMLInputElement>('[data-i="k"]')!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      sel.value = el.dataset.start ?? 'zfss';
      const licz = () => {
        const p = POZYCJE.find((x) => x.id === sel.value)!;
        const zLimitem = !!p.limit;
        o('kw').hidden = !zLimitem;
        o('okres').textContent = zLimitem ? `Kwota ${okres[p.okres!]} (zł)` : '';
        const w = ocen(p.id, zLimitem ? +inp.value || 0 : 0);
        o('werdykt').textContent = w.werdykt;
        o('opis').textContent = w.opis;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // Wdowa/wdowiec: PIT-37 wspólnie ze zmarłym małżonkiem (art. 6a) vs osobno
  'pit-zmarly': async () => {
    const { wdowaPit } = await import('./pit-zmarly');
    return (el) => {
      const zc = (n: number) => Math.round(n).toLocaleString('pl-PL', { useGrouping: 'always' } as Intl.NumberFormatOptions) + ' zł';
      el.innerHTML = `<h3>Ile da rozliczenie ze zmarłym małżonkiem?</h3>
        <label>Twoja pensja brutto miesięcznie w 2026 r. <output data-o="b"></output><input type="range" min="4800" max="25000" step="100" value="${el.dataset.brutto ?? 9000}" data-i="b"></label>
        <label>Dochód zmarłego małżonka<select data-i="r"><option value="emerytura" selected>emerytura</option><option value="etat">pensja z etatu</option></select></label>
        <label>Kwota brutto miesięcznie <output data-o="zb"></output><input type="range" min="0" max="15000" step="100" value="3500" data-i="zb"></label>
        <label>Miesiące wypłat w 2026 r. (do śmierci) <output data-o="m"></output><input type="range" min="0" max="12" step="1" value="3" data-i="m"></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const v = (k: string) => el.querySelector<HTMLInputElement | HTMLSelectElement>(`[data-i="${k}"]`)!.value;
      const licz = () => {
        const b = +v('b'), zb = +v('zb'), m = +v('m'), r = v('r') as 'etat' | 'emerytura';
        o('b').textContent = zc(b); o('zb').textContent = zc(zb); o('m').textContent = String(m);
        const w = wdowaPit({ rok: 2026, brutto: b, zmarly: { rodzaj: r, brutto: zb, miesiecy: m } });
        const [A, B] = w.osoby;
        const wynik = (s: number) => (s >= 0 ? `zwrot ${zc(s)}` : `dopłata ${zc(-s)}`);
        o('lista').innerHTML = ([
          ['Twój dochód', zc(A.dochod)],
          ['Dochód zmarłego małżonka', zc(B.dochod)],
          ['Twój podatek, gdy rozliczasz się sam', zc(A.podatek)],
          ['Podatek obojga przy rozliczeniu wspólnym', zc(w.razem.podatek)],
          ['Twój PIT-37 osobno', wynik(A.zaliczki - A.podatek)],
          ['Wspólny PIT-37 (zaliczki obojga)', wynik(w.razem.saldo)],
        ] as [string, string][]).map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join('');
        o('werdykt').textContent = w.oszczednosc > 1 ? `Wspólne rozliczenie obniża podatek o ${zc(w.oszczednosc)}` : 'Przy tych dochodach wspólne rozliczenie nic nie daje';
        o('opis').textContent = `Twoja pensja przez cały 2026 r., PIT-2 złożony, skala 12% i 32%, bez ulg. Emerytura: zaliczki ZUS 12% minus 300 zł miesięcznie. Liczymy bez ulgi na dzieci. Rozliczenie wspólne wymaga wspólności majątkowej.`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // Podwyższenie alimentów: inflacja od wyroku, WPS, wyrównanie
  'podwyzszenie-alimentow': async () => {
    const { ocenPodwyzszenie } = await import('./podwyzszenie-alimentow');
    return (el) => {
      const zc = (n: number) => Math.round(n).toLocaleString('pl-PL', { useGrouping: 'always' } as Intl.NumberFormatOptions) + ' zł';
      const rokTeraz = 2026;
      const lata = Array.from({ length: 16 }, (_, i) => rokTeraz - i);
      el.innerHTML = `<h3>O ile podnieść alimenty?</h3>
        <label>Obecne alimenty miesięcznie <output data-o="k"></output><input type="range" min="200" max="4000" step="50" value="${el.dataset.kwota ?? 800}" data-i="k"></label>
        <label>Rok wyroku lub ugody<select data-i="r">${lata.map((r) => `<option${r === 2021 ? ' selected' : ''}>${r}</option>`).join('')}</select></label>
        <label>Żądana kwota (0 = po inflacji) <output data-o="z"></output><input type="range" min="0" max="5000" step="50" value="0" data-i="z"></label>
        <label>Ile miesięcy może trwać sprawa <output data-o="m"></output><input type="range" min="1" max="18" step="1" value="6" data-i="m"></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const v = (k: string) => el.querySelector<HTMLInputElement | HTMLSelectElement>(`[data-i="${k}"]`)!.value;
      const licz = () => {
        const k = +v('k'), r = +v('r'), z = +v('z'), m = +v('m');
        o('k').textContent = zc(k); o('z').textContent = z ? zc(z) : 'po inflacji'; o('m').textContent = String(m);
        const w = ocenPodwyzszenie({ obecne: k, rok: r, mies: 6, zadane: z, miesiacyProcesu: m });
        const stan = w.stanNa.split('-').reverse().join('.');
        o('lista').innerHTML = ([
          [`Inflacja od połowy ${r} r. do ${stan}`, `${w.inflacja.toLocaleString('pl-PL')}%`],
          [`${zc(k)} z ${r} r. to dziś`, zc(w.poInflacji)],
          ['Żądane alimenty', zc(w.zadane)],
          ['Wartość przedmiotu sporu (różnica × 12)', zc(w.wps)],
          ['Opłata od pozwu dziecka', '0 zł'],
          [`Wyrównanie od dnia pozwu za ${m} mies.`, zc(w.wyrownanie)],
          ['Więcej rocznie', zc(w.rocznie)],
        ] as [string, string][]).map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join('');
        o('werdykt').textContent = w.roznica > 0 ? `+${zc(w.roznica)} miesięcznie` : 'Żądana kwota nie jest wyższa od obecnej';
        o('opis').textContent = `Inflacja z danych GUS (wskaźnik cen konsumpcyjnych). Sama inflacja to argument, ale sąd oczekuje też dowodów wzrostu potrzeb dziecka lub możliwości rodzica (art. 138 KRO). Gdyby zobowiązany pozwał o obniżenie o tę samą kwotę, zapłaciłby ${zc(w.oplataObnizenie)} opłaty.`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // obniżenie alimentów: WPS, opłata od pozwu (płaci zobowiązany) i ile zostaje w kieszeni
  'obnizenie-alimentow': async () => {
    const { oplataSadowa } = await import('./oplata-sadowa');
    return (el) => {
      const zc = (n: number) => Math.round(n).toLocaleString('pl-PL', { useGrouping: 'always' } as Intl.NumberFormatOptions) + ' zł';
      el.innerHTML = `<h3>Ile kosztuje i ile da obniżenie alimentów?</h3>
        <label>Obecne alimenty miesięcznie <output data-o="k"></output><input type="range" min="300" max="4000" step="50" value="${el.dataset.kwota ?? 1200}" data-i="k"></label>
        <label>Żądasz obniżenia do <output data-o="z"></output><input type="range" min="0" max="4000" step="50" value="${el.dataset.zadane ?? 800}" data-i="z"></label>
        <label>Ile miesięcy może trwać sprawa <output data-o="m"></output><input type="range" min="1" max="18" step="1" value="6" data-i="m"></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const v = (k: string) => +el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value;
      const licz = () => {
        const k = v('k'), z = Math.min(v('z'), k), m = v('m');
        o('k').textContent = zc(k); o('z').textContent = zc(z); o('m').textContent = String(m);
        const roznica = k - z, wps = roznica * 12;
        const oplata = roznica > 0 ? oplataSadowa(wps).oplata : 0;
        o('lista').innerHTML = ([
          ['Wartość przedmiotu sporu (różnica × 12)', zc(wps)],
          ['Opłata od pozwu (płaci powód)', zc(oplata)],
          ['Opłata od apelacji – tyle samo', zc(oplata)],
          [`Mniej przez ${m} mies. procesu – jeśli sąd obniży od dnia pozwu`, zc(roznica * m)],
          ['Mniej rocznie po wyroku', zc(wps)],
        ] as [string, string][]).map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join('');
        o('werdykt').textContent = roznica > 0 ? `−${zc(roznica)} miesięcznie` : 'Żądana kwota musi być niższa od obecnej';
        o('opis').textContent = `Opłata stała z art. 13 ustawy o kosztach sądowych (do 20 000 zł WPS), powyżej – 5% WPS. Dziecko jako pozwany nie płaci kosztów (art. 96 ust. 1 pkt 2). Wynik to rachunek, nie ocena szans – sąd obniży alimenty tylko przy istotnej i trwałej zmianie stosunków.`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // Rozwód krok po kroku: ścieżka (z winą/bez), alimenty na małżonka (art. 60 KRO), orientacyjny przebieg i koszt
  'rozwod-sciezka': async () => {
    const { kosztyRozwodu } = await import('./koszty-rozwodu');
    return (el) => {
      const zc = (n: number) => Math.round(n).toLocaleString('pl-PL', { useGrouping: 'always' } as Intl.NumberFormatOptions) + ' zł';
      const sel = (k: string, opcje: [string, string][]) => `<select data-s="${k}">${opcje.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select>`;
      el.innerHTML = `<h3>Jaki rozwód w Twojej sytuacji?</h3>
        <label>Czy oboje chcecie rozwodu?${sel('zgoda', [['tak', 'tak'], ['nie', 'nie – drugie się sprzeciwia']])}</label>
        <label>Wina rozkładu pożycia${sel('wina', [['bez', 'bez orzekania o winie'], ['malzonek', 'wyłączna wina małżonka'], ['spor', 'spór o winę']])}</label>
        <label>Wspólne małoletnie dzieci${sel('dzieci', [['nie', 'nie'], ['porozumienie', 'tak, mamy porozumienie rodzicielskie'], ['spor', 'tak, spór o dzieci']])}</label>
        <label>Majątek wspólny${sel('majatek', [['nie', 'nie dzielimy teraz'], ['zgoda', 'zgodny projekt podziału'], ['spor', 'spór o majątek']])}</label>
        <label>Czy po rozwodzie zabraknie Ci na podstawowe potrzeby?${sel('niedostatek', [['nie', 'nie'], ['tak', 'tak – będę w niedostatku']])}</label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const s = (k: string) => el.querySelector<HTMLSelectElement>(`[data-s="${k}"]`)!.value;
      const licz = () => {
        const zgoda = s('zgoda') === 'tak', wina = s('wina'), dzieci = s('dzieci'), majatek = s('majatek'), niedostatek = s('niedostatek') === 'tak';
        const bezWiny = wina === 'bez' && zgoda;
        const k = kosztyRozwodu({
          sprawa: 'rozwod', tryb: bezWiny ? 'bez-winy' : 'wina',
          podzial: majatek === 'zgoda' ? 'w-wyroku' : 'brak', podzialZgodny: majatek === 'zgoda', majatek: 0,
          alimentyMalzonek: 0, eksmisja: false, mediacjaPosiedzen: 0, uzasadnienie: false, apelacja: false, pelnomocnik: 0,
        });
        const proste = bezWiny && dzieci !== 'spor' && majatek !== 'spor';
        const przebieg = proste ? (dzieci === 'nie' ? 'zwykle jedna rozprawa' : 'zwykle 1–2 rozprawy') : 'kilka rozpraw, świadkowie, często ponad rok';
        let alimenty = 'nie dotyczy';
        if (niedostatek) alimenty = wina === 'malzonek' ? 'możliwe – bez limitu czasu, jeśli małżonek wyłącznie winny' : bezWiny ? 'możliwe, ale zwykle najwyżej 5 lat (art. 60 § 3)' : 'możliwe, jeśli sąd nie uzna, że to Ty ponosisz wyłączną winę';
        else if (wina === 'malzonek') alimenty = 'możliwe przy istotnym pogorszeniu sytuacji (art. 60 § 2)';
        o('lista').innerHTML = ([
          ['Ścieżka', bezWiny ? 'bez orzekania o winie' : 'z orzekaniem o winie'],
          ['Przebieg w sądzie', przebieg],
          ['Opłaty sądowe – Twój koszt', `${zc(k.twojKoszt)}${k.podzialWWyroku ? ' (z podziałem)' : ''}`],
          ['Dzieci', dzieci === 'nie' ? '–' : dzieci === 'porozumienie' ? 'sąd uwzględni porozumienie, jeśli służy dziecku' : 'wywiad kuratora, czasem opinia OZSS'],
          ['Alimenty na Ciebie od małżonka', alimenty],
          ['Mediacja', proste ? 'opcjonalna' : 'warto – ugoda w sprawie dzieci i majątku skraca proces'],
        ] as [string, string][]).map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join('');
        if (!zgoda && wina === 'bez') {
          o('werdykt').textContent = 'Bez zgody obojga nie ma „rozwodu bez winy”';
          o('opis').textContent = 'Sąd zaniecha orzekania o winie tylko na zgodne żądanie małżonków (art. 57 § 2 KRO). Jeśli drugie się sprzeciwia, sąd ustali winę – albo, gdy brak zupełnego i trwałego rozkładu pożycia, oddali pozew.';
        } else if (proste) {
          o('werdykt').textContent = 'Najprostsza ścieżka: zgodny rozwód';
          o('opis').textContent = `Wystarczy pozew z wnioskiem o rozwód bez orzekania o winie${dzieci === 'porozumienie' ? ' i porozumienie rodzicielskie' : ''}. Sąd przesłucha strony, a po uprawomocnieniu zwróci 300 zł opłaty.`;
        } else {
          o('werdykt').textContent = 'Przygotuj się na dłuższy proces';
          o('opis').textContent = 'Spór o winę, dzieci albo majątek oznacza świadków, dokumenty i zwykle kilka rozpraw. Pełnomocnik i mediacja przy takim sporze zwykle się opłacają.';
        }
      };
      el.addEventListener('change', licz);
      licz();
    };
  },
  // Mama 4 plus (rodzicielskie świadczenie uzupełniające): warunki, kwota dopełnienia, na rękę, ryzyko odmowy (src/lib/mama-4-plus.ts)
  'mama-4-plus': async () => {
    const { mama4plus } = await import('./mama-4-plus');
    return (el) => {
      const zc = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' } as Intl.NumberFormatOptions) + ' zł';
      el.innerHTML = `<h3>Czy dostaniesz Mama 4 plus i ile?</h3>
        <label>Kto składa wniosek<select data-s="rola"><option value="matka">matka</option><option value="ojciec">ojciec</option></select></label>
        <label data-p="oj">Matka dzieci zmarła, porzuciła je lub przestała je wychowywać<select data-s="oj"><option value="tak">tak</option><option value="nie">nie</option></select></label>
        <label>Wiek<input type="number" min="40" max="110" step="1" value="${el.dataset.wiek ?? 62}" data-i="wiek"></label>
        <label>Liczba urodzonych lub wychowanych dzieci<input type="number" min="0" max="20" step="1" value="4" data-i="dzieci"></label>
        <label>Lata życia w Polsce po 16. urodzinach<input type="number" min="0" max="100" step="1" value="40" data-i="pl"></label>
        <label>Twoja emerytura lub renta brutto (0, jeśli brak)<input type="number" min="0" step="10" value="${el.dataset.emerytura ?? 900}" data-i="em"></label>
        <label>Inne dochody na rękę miesięcznie (praca, najem, gospodarstwo)<input type="number" min="0" step="10" value="0" data-i="inne"></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const v = (k: string) => Math.max(0, +el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value || 0);
      const s = (k: string) => el.querySelector<HTMLSelectElement>(`[data-s="${k}"]`)!.value;
      const licz = () => {
        const rola = s('rola') as 'matka' | 'ojciec';
        el.querySelector<HTMLElement>('[data-p="oj"]')!.style.display = rola === 'ojciec' ? '' : 'none';
        const w = mama4plus({ rola, ojciecWarunek: s('oj') === 'tak', wiek: v('wiek'), dzieci: v('dzieci'), lataWPolsce: v('pl'), swiadczenie: v('em'), inne: v('inne') });
        const wiersze: [string, string][] = w.warunki.map((x) => [x.nazwa, x.ok ? '✓ spełniony' : '✗ niespełniony']);
        if (w.spelnia) {
          wiersze.push(['Świadczenie brutto (dopełnienie)', zc(w.kwota)]);
          wiersze.push([v('em') > 0 ? 'Emerytura + świadczenie na rękę' : 'Na rękę', zc(w.razemNetto)]);
        }
        o('lista').innerHTML = wiersze.map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join('');
        if (!w.spelnia) {
          o('werdykt').textContent = 'Nie spełniasz warunków ustawy';
          o('opis').textContent = !w.warunki[w.warunki.length - 1].ok ? 'Świadczenie nie przysługuje, gdy emerytura lub renta jest co najmniej równa najniższej emeryturze (art. 3 ust. 9).' : 'Sprawdź warunki oznaczone ✗ – wszystkie muszą być spełnione jednocześnie.';
          return;
        }
        o('werdykt').textContent = `ZUS może przyznać ${zc(w.kwota)} brutto`;
        o('opis').textContent = w.ryzyko === 'wysokie'
          ? `Uwaga: Twoje dochody (${zc(w.dochod)} na rękę) przekraczają najniższą emeryturę netto (${zc(w.progNetto)}). Świadczenie jest uznaniowe, a ZUS porównuje dochód właśnie z tą kwotą – odmowa jest prawdopodobna.`
          : `Dochody poniżej najniższej emerytury netto (${zc(w.progNetto)}) – warunek „braku niezbędnych środków utrzymania” wygląda na spełniony. Świadczenie przysługuje od miesiąca wydania decyzji, więc nie zwlekaj z wnioskiem.`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // Sprzedaż na Vinted/OLX: raport DAC7 (30 sprzedaży / 2000 euro), PIT od rzeczy sprzedanych przed pół rokiem
  // i od handlu, limit działalności nierejestrowanej (src/lib/sprzedaz-online.ts)
  'vinted-olx': async () => {
    const { sprzedazOnline } = await import('./sprzedaz-online');
    return (el) => {
      const zc = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2, useGrouping: 'always' } as Intl.NumberFormatOptions) + ' zł';
      el.innerHTML = `<h3>Czy trafisz do raportu DAC7 i zapłacisz podatek?</h3>
        <label>Rok sprzedaży<select data-s="rok"><option value="2026">2026</option><option value="2027">2027</option></select></label>
        <label>Liczba sprzedaży w roku na jednej platformie<input type="number" min="0" step="1" value="35" data-i="t"></label>
        <label>Suma wypłat z tej platformy (po prowizjach)<input type="number" min="0" step="100" value="2400" data-i="w"></label>
        <label>Co sprzedajesz<select data-s="rodz">
          <option value="prywatne">własne rzeczy z domu</option>
          <option value="handel">towar do odsprzedaży lub rękodzieło</option>
        </select></label>
        <label data-p="pr">Przychód z rzeczy sprzedanych przed upływem pół roku od zakupu<input type="number" min="0" step="50" value="0" data-i="pk"></label>
        <label data-p="pr">Ile te rzeczy kosztowały przy zakupie<input type="number" min="0" step="50" value="0" data-i="kk"></label>
        <label data-p="ha">Koszty w roku (towar, materiały, wysyłka, opakowania)<input type="number" min="0" step="100" value="0" data-i="ko"></label>
        <label data-p="ha">Najwyższy przychód w jednym kwartale<input type="number" min="0" step="100" value="0" data-i="kw"></label>
        <label>Twoje inne dochody w roku<select data-s="inne">
          <option value="etat">etat, zlecenie, emerytura</option><option value="brak">brak innych dochodów</option><option value="prog32">ponad 120 000 zł rocznie</option>
        </select></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const v = (k: string) => Math.max(0, +el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value || 0);
      const s = (k: string) => el.querySelector<HTMLSelectElement>(`[data-s="${k}"]`)!.value;
      const licz = () => {
        const rodzaj = s('rodz') as 'prywatne' | 'handel';
        el.querySelectorAll<HTMLElement>('[data-p="pr"]').forEach((e) => { e.style.display = rodzaj === 'prywatne' ? '' : 'none'; });
        el.querySelectorAll<HTMLElement>('[data-p="ha"]').forEach((e) => { e.style.display = rodzaj === 'handel' ? '' : 'none'; });
        const rok = +s('rok') as 2026 | 2027;
        const w = sprzedazOnline({ rok, transakcje: v('t'), wynagrodzenie: v('w'), rodzaj, przychodKrotko: v('pk'), kosztKrotko: v('kk'), koszty: v('ko'), maxKwartal: v('kw') || undefined, inne: s('inne') as 'etat' | 'brak' | 'prog32' });
        const wiersze: [string, string][] = [
          [`Próg 2000 euro w ${rok} r.${rok === 2027 ? ' (szacunek)' : ''}`, zc(w.progZl)],
          ['Raport DAC7 do skarbówki', w.raport ? `tak – ${w.powodRaportu}` : 'nie'],
          ['Dochód do opodatkowania', zc(w.dochod)],
          ['Podatek', zc(w.podatek)],
        ];
        if (w.formularz) wiersze.push(['Gdzie rozliczyć', w.formularz]);
        if (rodzaj === 'handel') wiersze.push(['Limit nierejestrowanej na kwartał', zc(w.limitKwartal)]);
        o('lista').innerHTML = wiersze.map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join('');
        o('werdykt').textContent = w.podatek > 0 ? `Do zapłaty ok. ${zc(w.podatek)} PIT` : (w.formularz && w.formularz !== 'PIT-36' ? 'Trzeba zarejestrować firmę' : 'Bez podatku');
        o('opis').textContent = `${w.opis}${w.raport ? ' Raport DAC7 sam w sobie nie oznacza podatku.' : ''}`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // Świadczenie przedemerytalne: ścieżki z art. 2 ust. 1, kwota przy dorabianiu (art. 5) – src/lib/przedemerytalne.ts
  'przedemerytalne': async () => {
    const { swiadczeniePrzedemerytalne, OKRES_KWOT } = await import('./przedemerytalne');
    return (el) => {
      const zc = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' } as Intl.NumberFormatOptions) + ' zł';
      el.innerHTML = `<h3>Czy przysługuje Ci świadczenie przedemerytalne?</h3>
        <label>Płeć (decyduje o progach wieku i stażu)<select data-s="plec"><option value="k">kobieta</option><option value="m">mężczyzna</option></select></label>
        <label>Dlaczego kończy się praca lub świadczenie?<select data-s="prz">
          <option value="zwolnienie">zwolnienie z przyczyn pracodawcy</option>
          <option value="likwidacja">likwidacja lub niewypłacalność pracodawcy</option>
          <option value="upadlosc-firmy">upadłość mojej działalności</option>
          <option value="renta">koniec renty z tytułu niezdolności do pracy</option>
          <option value="opieka">koniec świadczenia pielęgnacyjnego lub zasiłku dla opiekuna</option>
        </select></label>
        <label>Wiek w dniu utraty pracy lub świadczenia<input type="number" min="40" max="70" step="1" value="56" data-i="wiek"></label>
        <label>Staż: lata składkowe i nieskładkowe<input type="number" min="0" max="50" step="1" value="31" data-i="staz"></label>
        <label data-p="m"><span data-o="etm">Miesiące pracy u ostatniego pracodawcy</span><input type="number" min="0" step="1" value="24" data-i="mies"></label>
        <label>Planowany przychód z dorabiania miesięcznie (brutto)<input type="number" min="0" step="100" value="0" data-i="prz"></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const v = (k: string) => Math.max(0, +el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value || 0);
      const s = (k: string) => el.querySelector<HTMLSelectElement>(`[data-s="${k}"]`)!.value;
      const ETYKIETY: Record<string, [string, number]> = {
        zwolnienie: ['Miesiące pracy u ostatniego pracodawcy', 1], likwidacja: ['Miesiące pracy u ostatniego pracodawcy', 1],
        'upadlosc-firmy': ['Lata prowadzenia działalności przed upadłością', 12], renta: ['Lata nieprzerwanego pobierania renty', 12],
        opieka: ['Miesiące pobierania świadczenia opiekuńczego', 1],
      };
      let ostatnia = s('prz');
      const licz = () => {
        const przyczyna = s('prz');
        const [et, mnoznik] = ETYKIETY[przyczyna];
        o('etm').textContent = et;
        if (przyczyna !== ostatnia) {
          el.querySelector<HTMLInputElement>('[data-i="mies"]')!.value = mnoznik === 12 ? '5' : '24';
          ostatnia = przyczyna;
        }
        const w = swiadczeniePrzedemerytalne({ plec: s('plec') as 'k' | 'm', wiek: v('wiek'), staz: v('staz'), przyczyna: przyczyna as 'zwolnienie', miesiacePracy: v('mies') * mnoznik, przychod: v('prz') });
        const wiersze: [string, string][] = w.warunki.map((x) => [x.punkt, x.spelniony ? 'spełnione' : `brakuje: ${x.brakuje.join(', ')}`]);
        if (w.prawo) {
          wiersze.push(
            ['Świadczenie brutto', w.stan === 'zawieszone' ? 'zawieszone' : zc(w.brutto)],
            ['Na rękę', w.stan === 'zawieszone' ? '0,00 zł' : zc(w.netto)],
            ['Wypłata do', `${w.wiekEmerytalny}. urodzin (ok. ${w.latDoEmerytury} ${w.latDoEmerytury === 1 ? 'rok' : w.latDoEmerytury < 5 && w.latDoEmerytury > 1 ? 'lata' : 'lat'})`],
          );
        }
        o('lista').innerHTML = wiersze.map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join('');
        o('werdykt').textContent = !w.prawo ? 'Warunki niespełnione' : w.stan === 'pelne' ? `Tak – ${zc(w.brutto)} brutto` : w.stan === 'zmniejszone' ? `Tak, zmniejszone do ${zc(w.brutto)}` : 'Tak, ale przy tym przychodzie zawieszone';
        o('opis').textContent = w.prawo
          ? `Najpierw 180 dni zasiłku dla bezrobotnych, potem wniosek do ZUS w 30 dni. Kwoty i limity: ${OKRES_KWOT}.`
          : 'Próg wieku i stażu trzeba spełnić w dniu utraty pracy (lub ustania renty czy świadczenia). Staż liczy się jak do emerytury.';
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // Najem okazjonalny: notariusz, kaucja, terminy, waloryzacja kaucji (art. 6, 19a–19d u.o.p.l.) – src/lib/najem-okazjonalny.ts
  'najem-okazjonalny': async () => {
    const { najemOkazjonalny, zwrotKaucji, kosztyOproznienia } = await import('./najem-okazjonalny');
    return (el) => {
      const zc = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2, useGrouping: 'always' } as Intl.NumberFormatOptions) + ' zł';
      const data = (s: string) => s ? new Date(s + 'T12:00:00Z').toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : '–';
      const dzis = new Date().toISOString().slice(0, 10);
      el.innerHTML = `<h3>Ile kosztuje najem okazjonalny i jaka kaucja?</h3>
        <label>Czynsz najmu miesięcznie (bez mediów)<input type="number" min="0" step="100" value="3000" data-i="cz"></label>
        <label>Kaucja – ile czynszów?<select data-s="kr"><option value="0">bez kaucji</option><option value="1">1 czynsz</option><option value="2" selected>2 czynsze</option><option value="3">3 czynsze</option><option value="4">4 czynsze</option><option value="5">5 czynszów</option><option value="6">6 czynszów (maksimum)</option></select></label>
        <label>Wizyta u notariusza w roku<select data-s="rok"><option value="2026">2026 (płaca minimalna 4806 zł)</option><option value="2027" selected>2027 (płaca minimalna 4950 zł)</option></select></label>
        <label>Liczba wypisów aktu<input type="number" min="0" max="6" step="1" value="2" data-i="wy"></label>
        <label>Data rozpoczęcia najmu<input type="date" value="${dzis}" data-t="st"></label>
        <label class="przelacznik"><input type="checkbox" data-c="po" checked> Podpis właściciela lokalu zastępczego poświadczony u notariusza</label>
        <label>Czynsz w dniu zwrotu kaucji (do waloryzacji)<input type="number" min="0" step="100" value="3200" data-i="cz2"></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const v = (k: string) => Math.max(0, +el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value || 0);
      const s = (k: string) => el.querySelector<HTMLSelectElement>(`[data-s="${k}"]`)!.value;
      const licz = () => {
        const w = najemOkazjonalny({ czynsz: v('cz'), krotnosc: +s('kr'), rok: +s('rok'), wypisy: v('wy'), stronAktu: 3, podpisWlasciciela: el.querySelector<HTMLInputElement>('[data-c="po"]')!.checked, start: el.querySelector<HTMLInputElement>('[data-t="st"]')!.value });
        const z = zwrotKaucji(w.kaucja, v('cz'), v('cz2'));
        const e = kosztyOproznienia();
        const wiersze: [string, string][] = w.pozycje.map((p) => [p.nazwa, `${zc(p.brutto)} z VAT`]);
        wiersze.push(
          ['Kaucja (limit 6 czynszów)', `${zc(w.kaucja)} z maks. ${zc(w.kaucjaMaks)}`],
          ['Zwrot kaucji po waloryzacji', w.kaucja > 0 ? zc(z.zwaloryzowana) : '–'],
          ['Zgłoszenie do urzędu skarbowego', `najpóźniej ${data(w.terminUS)}`],
          ['Umowa najdłużej do', data(w.najdluzejDo)],
          ['Koszty eksmisji (podpis, klauzula, komornik)', `ok. ${zc(e.razem)}`],
        );
        o('lista').innerHTML = wiersze.map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join('');
        o('werdykt').textContent = `U notariusza najwyżej ${zc(w.notariusz)}`;
        o('opis').textContent = 'Taksa to górny limit – notariusz może wziąć mniej. Zwykle płaci najemca, ale strony mogą umówić się inaczej. Bez zgłoszenia do urzędu skarbowego w 14 dni umowa działa jak zwykły najem, bez szybkiej eksmisji.';
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // Zadatek a zaliczka: kto ile dostaje, gdy umowa nie dojdzie do skutku (art. 394, 494 KC) – src/lib/zadatek.ts
  'zadatek': async () => {
    const { rozliczenie, procentCeny } = await import('./zadatek');
    return (el) => {
      const zc = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2, useGrouping: 'always' } as Intl.NumberFormatOptions) + ' zł';
      el.innerHTML = `<h3>Kto ile dostanie, gdy transakcja się nie uda?</h3>
        <label>Cena z umowy<input type="number" min="0" step="10000" value="600000" data-i="cena"></label>
        <label>Wpłacona kwota<input type="number" min="0" step="1000" value="50000" data-i="kw"></label>
        <label>Jak nazwano wpłatę w umowie?<select data-s="r"><option value="zadatek">zadatek</option><option value="zaliczka">zaliczka (lub brak nazwy)</option></select></label>
        <label>Co się stało?<select data-s="sc">
          <option value="wina-kupujacego">kupujący się wycofał</option>
          <option value="wina-sprzedajacego">sprzedający się wycofał</option>
          <option value="bez-winy">nikt nie zawinił lub rozwiązanie umowy</option>
          <option value="wykonana">umowa zawarta</option>
        </select></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const v = (k: string) => Math.max(0, +el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value || 0);
      const s = (k: string) => el.querySelector<HTMLSelectElement>(`[data-s="${k}"]`)!.value;
      const licz = () => {
        const rodzaj = s('r') as 'zadatek' | 'zaliczka';
        const sc = s('sc') as 'wykonana';
        const w = rozliczenie(rodzaj, sc, v('kw'), v('cena'));
        const wiersze: [string, string][] = [['Wpłata to', `${procentCeny(v('kw'), v('cena')).toLocaleString('pl-PL')}% ceny`]];
        if (sc === 'wykonana') wiersze.push(['Zaliczone na cenę', zc(w.sprzedajacyZatrzymuje)], ['Do zapłaty przy umowie', zc(w.doZaplaty)]);
        else {
          wiersze.push(['Kupujący odzyskuje', zc(w.kupujacyOdzyskuje)], ['Sprzedający zatrzymuje', zc(w.sprzedajacyZatrzymuje)]);
          if (w.nadwyzka > 0) wiersze.push(['Kupujący zyskuje ponad wpłatę', zc(w.nadwyzka)]);
          wiersze.push(['Odszkodowanie na zasadach ogólnych', w.odszkodowanie ? 'możliwe – trzeba wykazać szkodę' : rodzaj === 'zadatek' && sc !== 'bez-winy' ? 'zamiast zadatku – trzeba wykazać szkodę' : 'nie']);
        }
        wiersze.push(['Podstawa', w.podstawa]);
        o('lista').innerHTML = wiersze.map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join('');
        o('werdykt').textContent = sc === 'wykonana' ? `Do dopłaty ${zc(w.doZaplaty)}`
          : w.sprzedajacyZatrzymuje > 0 ? `Przepada ${zc(w.sprzedajacyZatrzymuje)}`
          : w.nadwyzka > 0 ? `Kupujący dostaje ${zc(w.kupujacyOdzyskuje)}` : `Zwrot ${zc(w.kupujacyOdzyskuje)}`;
        o('opis').textContent = w.opis + (rodzaj === 'zadatek' && sc !== 'wykonana' ? ' Umowa może przewidywać inne skutki zadatku – liczy się jej treść.' : '');
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // BIK: jak długo banki widzą spłacony kredyt (art. 105a Prawa bankowego) + koszt raportów – src/lib/bik.ts
  'bik': async () => {
    const { widocznoscWBik, kosztRaportow } = await import('./bik');
    return (el) => {
      const data = (s: string) => s ? new Date(s + 'T12:00:00Z').toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : '–';
      el.innerHTML = `<h3>Jak długo kredyt będzie widoczny w BIK?</h3>
        <label>Data spłaty kredytu<input type="date" value="2026-06-30" data-t="sp"></label>
        <label>Najdłuższe opóźnienie w spłacie (dni)<input type="number" min="0" max="3650" step="1" value="0" data-i="op"></label>
        <label class="przelacznik"><input type="checkbox" data-c="pw"> Bank pisał, że przetworzy dane bez zgody</label>
        <label class="przelacznik"><input type="checkbox" data-c="zg" checked> Zgoda na przetwarzanie danych po spłacie</label>
        <label>Ile raportów BIK w roku?<input type="number" min="0" max="50" step="1" value="2" data-i="n"></label>
        <label class="przelacznik"><input type="checkbox" data-c="al"> Chcę też Alerty BIK</label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const v = (k: string) => Math.max(0, +el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value || 0);
      const c = (k: string) => el.querySelector<HTMLInputElement>(`[data-c="${k}"]`)!.checked;
      const licz = () => {
        const w = widocznoscWBik({ splata: el.querySelector<HTMLInputElement>('[data-t="sp"]')!.value, opoznienie: v('op'), powiadomiono: c('pw'), zgoda: c('zg') });
        const koszty = kosztRaportow(v('n'), c('al'));
        const wiersze: [string, string][] = [
          ['Banki widzą kredyt', w.tryb === 'zgoda' ? 'do odwołania zgody' : w.tryb === 'bez-zgody' ? `do ${data(w.bankiWidzaDo)}` : 'tylko do spłaty'],
          ['Dane do celów statystycznych', `do ${data(w.statystykaDo)}`],
          ['Podstawa', w.podstawa],
          ...koszty.map((k, i): [string, string] => [i === 0 ? `Najtaniej: ${k.wariant}` : k.wariant, `${k.koszt} zł`]),
        ];
        if (v('n') <= 2) wiersze.push(['Kopia danych (bez oceny punktowej)', '0 zł, raz na 6 miesięcy']);
        o('lista').innerHTML = wiersze.map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join('');
        o('werdykt').textContent = w.tryb === 'bez-zgody' ? `Negatywny wpis do ${data(w.bankiWidzaDo)}` : w.tryb === 'zgoda' ? 'Pozytywna historia – do odwołania zgody' : 'Kredyt zniknie z widoku banków po spłacie';
        o('opis').textContent = w.opis + ' Ceny raportów według cennika BIK od 1.07.2026.';
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // Kwota wolna od podatku: ile daje przy pensji lub emeryturze, PIT-2 (1/12, 1/24, 1/36), ulga dla młodych, wspólne rozliczenie (src/lib/kwota-wolna.ts)
  'kwota-wolna': async () => {
    const { etat, emerytura, efektKwotyWolnej, wspolneRozliczenie, pensjaBezPodatku } = await import('./kwota-wolna');
    return (el) => {
      const zc = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2, useGrouping: 'always' } as Intl.NumberFormatOptions) + ' zł';
      el.innerHTML = `<h3>Ile daje Ci kwota wolna od podatku?</h3>
        <label>Rok<select data-s="rok"><option value="2026">2026 (PIT za 2026)</option><option value="2027" selected>2027</option></select></label>
        <label>Źródło dochodu<select data-s="zr"><option value="etat">pensja z umowy o pracę</option><option value="emer">emerytura lub renta z ZUS</option></select></label>
        <label>Kwota brutto miesięcznie<input type="number" min="0" step="100" value="4950" data-i="b"></label>
        <label>Pomniejszenie zaliczki (PIT-2)<select data-s="p2"><option value="300">300 zł – u jednego płatnika</option><option value="150">150 zł – u dwóch płatników</option><option value="100">100 zł – u trzech płatników</option><option value="0">bez pomniejszenia</option></select></label>
        <label class="przelacznik" data-p="ml"><input type="checkbox" data-c="ml"> Mam mniej niż 26 lat (ulga dla młodych)</label>
        <label class="przelacznik"><input type="checkbox" data-c="mz"> Małżonek bez dochodów – rozliczamy się wspólnie</label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const s = (k: string) => el.querySelector<HTMLSelectElement>(`[data-s="${k}"]`)!.value;
      const c = (k: string) => el.querySelector<HTMLInputElement>(`[data-c="${k}"]`)!.checked;
      const licz = () => {
        const rok = +s('rok'), emer = s('zr') === 'emer', p2 = +s('p2');
        const b = Math.max(0, +el.querySelector<HTMLInputElement>('[data-i="b"]')!.value || 0);
        el.querySelector<HTMLElement>('[data-p="ml"]')!.style.display = emer ? 'none' : '';
        let dochod: number, podatek: number, zalZ: number, zalBez: number, zwrot: number;
        if (emer) {
          const e = emerytura(b, p2);
          dochod = Math.round(b * 12); podatek = e.podatekRoczny; zalZ = e.zaliczka; zalBez = emerytura(b, 0).zaliczka; zwrot = e.zaliczkiRok - podatek;
        } else {
          const e = etat(rok, b, p2, c('ml'));
          dochod = e.dochod; podatek = e.podatek; zalZ = e.zaliczkaStyczen; zalBez = e.zaliczkaBezPit2; zwrot = e.roznicaZeznanie;
        }
        const efekt = efektKwotyWolnej(dochod);
        const wsp = c('mz') ? wspolneRozliczenie(dochod, 0) : null;
        const wiersze: [string, string][] = [
          ['Dochód w roku', zc(dochod)],
          ['Podatek bez kwoty wolnej', zc(podatek + efekt)],
          ['Podatek za rok (PIT)', zc(podatek)],
          ['Kwota wolna to', zc(efekt)],
          [p2 ? `Zaliczka z PIT-2 (−${p2} zł)` : 'Zaliczka miesięcznie', zc(zalZ)],
          ['Zaliczka bez PIT-2', zc(zalBez)],
        ];
        if (Math.abs(zwrot) >= 10) wiersze.push([zwrot > 0 ? 'Zwrot w zeznaniu (ok.)' : 'Dopłata w zeznaniu (ok.)', zc(Math.abs(zwrot))]);
        if (wsp) wiersze.push(['Zysk ze wspólnego rozliczenia', zc(wsp.zysk)]);
        o('lista').innerHTML = wiersze.map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join('');
        o('werdykt').textContent = dochod === 0 ? 'Dochód zwolniony – kwota wolna nie działa'
          : efekt < 3600 ? `Podatek 0 zł – wykorzystujesz ${zc(efekt)} z 3600 zł` : `3600 zł mniej podatku w roku`;
        const prog = emer ? 'Emerytura do 2500 zł brutto miesięcznie jest wolna od podatku.' : `Pensja do ${zc(pensjaBezPodatku(rok))} brutto miesięcznie jest w ${rok} r. wolna od podatku (koszty 250 zł, bez ulg).`;
        o('opis').textContent = `${prog} Składka zdrowotna (9%) i tak jest pobierana. ${wsp ? 'Przy wspólnym rozliczeniu wykorzystujecie także kwotę wolną małżonka. ' : ''}Szacunek: skala 12% i 32%, bez innych ulg.`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // Zwrot podatku z Niemiec za 2026 r.: taryfa §32a EStG, Werbungskosten, Splitting z małżonkiem w Polsce (src/lib/podatek-niemcy.ts)
  'zwrot-niemcy': async () => {
    const { zwrotNiemcy } = await import('./podatek-niemcy');
    return (el) => {
      const eur = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: 0, maximumFractionDigits: 0, useGrouping: 'always' } as Intl.NumberFormatOptions) + ' €';
      el.innerHTML = `<h3>Ile może wrócić z Niemiec za 2026 rok?</h3>
        <label>Stan cywilny<select data-s="st"><option value="s">samotnie</option><option value="m">w małżeństwie (małżonek w PL)</option></select></label>
        <label data-p="kl">Klasa podatkowa w Niemczech<select data-s="kl"><option value="I">I</option><option value="III">III</option></select></label>
        <label>Zarobki brutto w Niemczech w 2026 r. (€)<input type="number" min="0" step="500" value="36000" data-i="b"></label>
        <label>Miesiące pracy w Niemczech<input type="number" min="1" max="12" step="1" value="12" data-i="m"></label>
        <label>Pobrany podatek z Lohnsteuerbescheinigung (€, 0 – oszacuj)<input type="number" min="0" step="50" value="0" data-i="p"></label>
        <label>Twój dochód poza Niemcami w 2026 r., np. w Polsce (€)<input type="number" min="0" step="500" value="0" data-i="pl"></label>
        <label data-p="kl">Dochód małżonka w 2026 r. (€)<input type="number" min="0" step="500" value="0" data-i="plm"></label>
        <label>Dojazd do pracy w Niemczech (km w jedną stronę)<input type="number" min="0" step="1" value="10" data-i="km"></label>
        <label>Dni pracy w roku<input type="number" min="0" max="366" step="1" value="220" data-i="dn"></label>
        <label>Odległość z pracy do domu w Polsce (km, 0 – brak)<input type="number" min="0" step="10" value="0" data-i="kd"></label>
        <label data-p="dom">Przejazdy do domu w roku (najwyżej 1 tygodniowo)<input type="number" min="0" max="53" step="1" value="40" data-i="pd"></label>
        <label data-p="dom">Nocleg w Niemczech miesięcznie (€)<input type="number" min="0" step="50" value="400" data-i="no"></label>
        <label class="przelacznik"><input type="checkbox" data-c="bd"> Nie mam dzieci (wyższa składka pielęgnacyjna)</label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const v = (k: string) => Math.max(0, +el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value || 0);
      const s = (k: string) => el.querySelector<HTMLSelectElement>(`[data-s="${k}"]`)!.value;
      const licz = () => {
        const m = s('st') === 'm', dom = v('kd') > 0, mies = Math.min(12, Math.max(1, v('m') || 12));
        el.querySelectorAll<HTMLElement>('[data-p="kl"]').forEach((x) => (x.style.display = m ? '' : 'none'));
        el.querySelectorAll<HTMLElement>('[data-p="dom"]').forEach((x) => (x.style.display = dom ? '' : 'none'));
        const r = zwrotNiemcy({
          brutto: v('b'), miesiace: mies, malzenstwo: m, klasa: m ? (s('kl') as 'I' | 'III') : 'I', pobrany: v('p'), dochodPl: v('pl'), dochodPlMalzonka: v('plm'),
          kmDojazd: v('km'), dniPracy: v('dn'), kmDom: dom ? v('kd') : 0, przejazdyDom: v('pd'), noclegMies: dom ? v('no') : 0, miesiaceNoclegu: mies,
          bezDzieci: el.querySelector<HTMLInputElement>('[data-c="bd"]')!.checked,
        });
        const w: [string, string][] = [
          ['Koszty pracy (min. 1230 €)', eur(r.koszty.przyjete)],
          ...(r.koszty.dom ? [['w tym przejazdy do domu', eur(r.koszty.dom)] as [string, string]] : []),
          ...(r.koszty.nocleg ? [['w tym nocleg', eur(r.koszty.nocleg)] as [string, string]] : []),
          ['Składki do odliczenia (szacunek)', eur(r.skladki)],
          ['Dochód do opodatkowania', eur(r.zve)],
          [r.splitting ? 'Podatek należny (Splitting)' : 'Podatek należny', eur(r.nalezny)],
          [v('p') ? 'Pobrany podatek' : 'Pobrany podatek (szacunek)', eur(r.pobrany)],
        ];
        o('lista').innerHTML = w.map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join('');
        o('werdykt').textContent = r.zwrot >= 1 ? `Zwrot ok. ${eur(r.zwrot)}` : r.zwrot <= -1 ? `Dopłata ok. ${eur(-r.zwrot)}` : 'Ani zwrotu, ani dopłaty';
        const uw: string[] = [];
        if (m && !r.warunek) uw.push(`Dochody spoza Niemiec przekraczają ${eur(r.limit)} i 10% całości – bez wspólnego rozliczenia, podatek jak dla osoby samotnej.`);
        else if (m) uw.push(`Wspólne rozliczenie wymaga zaświadczenia polskiego urzędu skarbowego o dochodach (Bescheinigung EU/EWR).`);
        else if (!r.warunek) uw.push(`Dochód spoza Niemiec przekracza ${eur(r.limit)} i 10% całości – rozliczysz się jako nierezydent, wynik zwykle podobny.`);
        if (v('pl') || (m && v('plm'))) uw.push('Dochody spoza Niemiec nie są tam opodatkowane, ale podnoszą stawkę od niemieckiej pensji.');
        if (dom) uw.push('Przejazdy do domu i nocleg wolno odliczyć przy podwójnym gospodarstwie domowym: własne mieszkanie w Polsce i udział w jego kosztach.');
        uw.push('Bez podatku kościelnego. Składki według średnich stawek 2026, wynik to szacunek – ostateczną kwotę ustala Finanzamt.');
        o('opis').textContent = uw.join(' ');
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // Elterngeld: Basis, Plus i dopłata różnicy do polskiego świadczenia (src/lib/elterngeld.ts)
  'elterngeld': async () => {
    const { elterngeld } = await import('./elterngeld');
    return (el) => {
      const f = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2, useGrouping: 'always' } as Intl.NumberFormatOptions);
      el.innerHTML = `<h3>Ile wyniesie Twój Elterngeld?</h3>
        <label>Średnie zarobki netto przed porodem (€/mies.)<input type="number" min="0" step="50" value="2000" data-i="ne"></label>
        <label>Zarobki netto w czasie Elterngeld (€/mies.)<input type="number" min="0" step="50" value="0" data-i="po"></label>
        <label>Starsze rodzeństwo<select data-s="ro"><option value="0">nie</option><option value="1">jedno do 3 lat albo dwoje do 6 lat</option></select></label>
        <label>Świadczenie z Polski za ten sam miesiąc, np. zasiłek macierzyński (zł)<input type="number" min="0" step="100" value="0" data-i="pl"></label>
        <label>Kurs euro (zł)<input type="number" min="1" step="0.01" value="4.45" data-i="ku"></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const v = (k: string) => Math.max(0, +el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value || 0);
      const licz = () => {
        const kurs = v('ku') || 4.45;
        const pl = v('pl');
        const r = elterngeld({ netto: v('ne'), nettoPo: v('po'), rodzenstwo: el.querySelector<HTMLSelectElement>('[data-s="ro"]')!.value === '1', polskieZl: pl, kurs });
        const w: [string, string][] = [
          ['Procent zarobków', `${f(r.stawka)}%`],
          ['Basiselterngeld', `${f(r.basis)} € miesięcznie`],
          ['Elterngeld Plus (dwa razy dłużej)', `${f(r.plus)} € miesięcznie`],
        ];
        if (pl) w.push(['Świadczenie z Polski', `ok. ${f(r.polskieEur)} €`], ['Dopłata z Niemiec (Basis)', `${f(r.doplataBasis)} €`]);
        o('lista').innerHTML = w.map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join('');
        const k = pl ? r.doplataBasis : r.basis;
        o('werdykt').textContent = `${pl ? 'Dopłata z Niemiec' : 'Basiselterngeld'}: ok. ${f(k)} € (ok. ${f(Math.round(k * kurs))} zł) miesięcznie`;
        const uw: string[] = [];
        if (v('po')) uw.push('W czasie pobierania wolno pracować średnio do 32 godzin tygodniowo.');
        if (pl) uw.push('Zakładamy, że Polska płaci pierwsza, a polskie świadczenie jest porównywalne z Elterngeld – ostatecznie ocenia to Elterngeldstelle.');
        uw.push('Szacunek. Urząd liczy zarobki netto ryczałtowo, bez premii i trzynastki, więc kwota w decyzji może się trochę różnić.');
        o('opis').textContent = uw.join(' ');
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // Świadczenie rehabilitacyjne: kwota i daty (src/lib/swiadczenie-rehabilitacyjne.ts)
  'swiadczenie-rehabilitacyjne': async () => {
    const { swiadczenieRehabilitacyjne } = await import('./swiadczenie-rehabilitacyjne');
    return (el) => {
      const f = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' } as Intl.NumberFormatOptions) + ' zł';
      const data = (iso: string) => new Date(iso + 'T12:00:00Z').toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
      const t = new Date(); t.setUTCDate(t.getUTCDate() - 120);
      el.innerHTML = `<h3>Ile dostaniesz i kiedy złożyć wniosek?</h3>
        <label>Średnia pensja brutto przed chorobą (zł)<input type="number" min="0" step="100" value="6000" data-i="br"></label>
        <label>Pierwszy dzień choroby (bez dłuższej przerwy)<input type="date" value="${t.toISOString().slice(0, 10)}" data-i="l4"></label>
        <label>Powód<select data-s="po"><option value="choroba">choroba albo uraz po pracy</option><option value="ciaza">niezdolność w ciąży</option><option value="wypadek">wypadek przy pracy, choroba zawodowa</option><option value="droga">wypadek w drodze do pracy lub z pracy</option><option value="gruzlica">gruźlica</option></select></label>
        <label>Na ile miesięcy<input type="number" min="1" max="12" step="1" value="6" data-i="mi"></label>
        <label>Czy umowa już się skończyła?<select data-s="um"><option value="0">nie</option><option value="1">tak</option></select></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const q = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value;
      const s = (k: string) => el.querySelector<HTMLSelectElement>(`[data-s="${k}"]`)!.value;
      const licz = () => {
        if (!q('l4')) { o('lista').innerHTML = ''; o('werdykt').textContent = 'Podaj pierwszy dzień choroby'; o('opis').textContent = ''; return; }
        const r = swiadczenieRehabilitacyjne({ brutto: Math.max(0, +q('br') || 0), poczatekL4: q('l4'), przyczyna: s('po') as never, miesiace: +q('mi') || 1, poUmowie: s('um') === '1' });
        const w: [string, string][] = [['Złóż wniosek najpóźniej', data(r.wniosekDo)], [`Koniec zasiłku (${r.okresZasilkowy} dni)`, data(r.koniecZasilku)], ['Świadczenie', `${data(r.start)} – ${data(r.koniec)}`]];
        if (r.stawka1 === r.stawka2) w.push(['Za 30 dni (100%)', `${f(r.mies1)}, na rękę ok. ${f(r.netto1)}`]);
        else {
          w.push(['Pierwsze 3 miesiące (90%), za 30 dni', `${f(r.mies1)}, na rękę ok. ${f(r.netto1)}`]);
          if (r.dni2) w.push(['Kolejne miesiące (75%), za 30 dni', `${f(r.mies2)}, na rękę ok. ${f(r.netto2)}`]);
        }
        o('lista').innerHTML = w.map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join('');
        o('werdykt').textContent = `Razem przed podatkiem: ${f(r.razem)}`;
        const uw: string[] = [];
        if (r.obcieta) uw.push('Po końcu umowy podstawa jest ograniczona do przeciętnego wynagrodzenia.');
        if (s('po') === 'droga') uw.push('Zasiłek po wypadku w drodze to 100%, ale świadczenie rehabilitacyjne liczy się już jak przy zwykłej chorobie.');
        if (!r.waloryzacjaZnana) uw.push('Nie znamy wskaźnika waloryzacji dla tego kwartału, więc liczymy bez podwyżki podstawy.');
        uw.push('Liczymy jedną nieprzerwaną chorobę. Wcześniejsze zwolnienia mogą skrócić okres zasiłku. O prawie i długości decyduje ZUS.');
        o('opis').textContent = uw.join(' ');
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // Wypadek przy pracy: odszkodowanie i zasiłek (src/lib/wypadek-przy-pracy.ts)
  'wypadek-przy-pracy': async () => {
    const { odszkodowanieZaUszczerbek, zasilekPoWypadku } = await import('./wypadek-przy-pracy');
    return (el) => {
      const f = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2, useGrouping: 'always' } as Intl.NumberFormatOptions) + ' zł';
      el.innerHTML = `<h3>Ile dostaniesz po wypadku?</h3>
        <label>Gdzie był wypadek<select data-s="gd"><option value="praca">w pracy lub w delegacji</option><option value="droga">w drodze do pracy lub z pracy</option></select></label>
        <label>Średnia pensja brutto z 12 miesięcy (zł)<input type="number" min="0" step="100" value="6000" data-i="br"></label>
        <label>Dni zwolnienia lekarskiego<input type="number" min="0" max="182" step="1" value="60" data-i="dn"></label>
        <label>Uszczerbek na zdrowiu (%)<input type="number" min="0" max="100" step="1" value="5" data-i="pr"></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const v = (k: string) => Math.max(0, +el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value || 0);
      const licz = () => {
        const droga = el.querySelector<HTMLSelectElement>('[data-s="gd"]')!.value === 'droga';
        const z = zasilekPoWypadku(v('br'), v('dn'));
        const od = droga ? 0 : odszkodowanieZaUszczerbek(v('pr'));
        const w: [string, string][] = [[`Zwolnienie płatne 100% (${z.dni} dni)`, f(z.wypadek)], ['To samo przy zwykłym L4 (80%)', f(z.choroba)], ['Jednorazowe odszkodowanie', droga ? 'nie ma' : f(od)]];
        o('lista').innerHTML = w.map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join('');
        o('werdykt').textContent = `Razem: ${f(Math.round((z.wypadek + od) * 100) / 100)}`;
        o('opis').textContent = (droga ? 'Po wypadku w drodze ZUS nie wypłaca jednorazowego odszkodowania. Sprawdź własną polisę i OC sprawcy. ' : 'Procent uszczerbku ustala lekarz orzecznik ZUS po leczeniu. Odszkodowanie jest bez podatku. ')
          + 'Kwota za zwolnienie jest przed podatkiem. Stawki odszkodowań obowiązują do 31 marca 2027 r.';
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // Urlop bezpłatny: utracona pensja, urlop wypoczynkowy po powrocie, prawo do leczenia (src/lib/urlop-bezplatny.ts)
  'urlop-bezplatny': async () => {
    const { utraconaPensja, wypoczynkowyPoPowrocie, koniecPrawaDoLeczenia } = await import('./urlop-bezplatny');
    return (el) => {
      const f = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2, useGrouping: 'always' } as Intl.NumberFormatOptions) + ' zł';
      const dt = (s: string) => new Date(`${s}T00:00:00Z`).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
      el.innerHTML = `<h3>Ile kosztuje Twój urlop bezpłatny?</h3>
        <label>Pensja brutto miesięcznie (zł)<input type="number" min="0" step="100" value="6000" data-i="br"></label>
        <label>Pierwszy dzień urlopu<input type="date" value="2027-06-07" data-i="od"></label>
        <label>Ostatni dzień urlopu<input type="date" value="2027-07-31" data-i="do"></label>
        <label>Roczny urlop wypoczynkowy<select data-s="wy"><option value="26">26 dni</option><option value="20">20 dni</option></select></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const i = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value;
      const licz = () => {
        const od = i('od'), doD = i('do');
        const zly = !/^20\d\d-\d\d-\d\d$/.test(od) || !/^20\d\d-\d\d-\d\d$/.test(doD) || doD < od || +doD.slice(0, 4) - +od.slice(0, 4) > 5;
        if (zly) {
          o('lista').innerHTML = '';
          o('werdykt').textContent = 'Popraw daty urlopu';
          o('opis').textContent = 'Ostatni dzień nie może być przed pierwszym, a urlop może trwać tu najwyżej 5 lat.';
          return;
        }
        const wymiar = +el.querySelector<HTMLSelectElement>('[data-s="wy"]')!.value;
        const p = utraconaPensja(Math.max(0, +i('br') || 0), od, doD);
        const w = wypoczynkowyPoPowrocie(od, doD, wymiar);
        const k = koniecPrawaDoLeczenia(od, doD);
        const r: [string, string][] = [
          ['Dni robocze bez pensji', String(p.dniRobocze)],
          [`Urlop wypoczynkowy za ${w.rok} r.`, w.minus ? `${w.dni} zamiast ${wymiar} dni` : `${wymiar} dni, bez zmian`],
          ['Leczenie na NFZ z tej pracy', k ? `do ${dt(k)}` : 'przez cały urlop'],
        ];
        o('lista').innerHTML = r.map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join('');
        o('werdykt').textContent = `Mniej pensji: ${f(p.kwota)} brutto`;
        o('opis').textContent = 'Liczymy pełny etat od poniedziałku do piątku i stałą pensję miesięczną. ' + (w.minus ? 'Jeśli przed wyjazdem wykorzystasz cały roczny urlop, firma go nie obniży, gdy wrócisz w tym samym roku.' : 'Urlop bezpłatny krótszy niż miesiąc nie zmniejsza wypoczynkowego.');
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // Urlop okolicznościowy: ile dni i na co (§ 15 rozporządzenia – src/lib/urlop-okolicznosciowy.ts)
  'urlop-okolicznosciowy': async () => {
    const { dniOkolicznosciowe } = await import('./urlop-okolicznosciowy');
    return (el) => {
      const OSOBY: Record<string, [string, string][]> = {
        slub: [['ja', 'mój własny'], ['dziecko', 'mojego dziecka'], ['rodzenstwo', 'siostry lub brata'], ['rodzic', 'rodzica'], ['wnuk', 'wnuczki lub wnuka'], ['wujek', 'kogoś innego']],
        dziecko: [['ja', 'moje dziecko']],
        pogrzeb: [['rodzic', 'mama lub tata'], ['malzonek', 'żona lub mąż'], ['dziecko', 'dziecko'], ['ojczym', 'macocha lub ojczym'], ['rodzenstwo', 'siostra lub brat'], ['tesciowie', 'teściowa lub teść'], ['dziadkowie', 'babcia lub dziadek'], ['dziadkowie-malzonka', 'babcia lub dziadek żony albo męża'], ['wnuk', 'wnuczka lub wnuk'], ['szwagier', 'szwagierka lub szwagier'], ['wujek', 'ciocia, wujek, kuzynostwo'], ['partner', 'partnerka lub partner bez ślubu']],
      };
      el.innerHTML = `<h3>Ile dni wolnego Ci przysługuje?</h3>
        <label>Co się wydarzyło<select data-s="zd"><option value="pogrzeb">śmierć i pogrzeb</option><option value="slub">ślub</option><option value="dziecko">narodziny dziecka</option></select></label>
        <label>Kogo dotyczy<select data-s="os"></select></label>
        <label data-o="opl">Utrzymujesz tę osobę lub stale się nią opiekujesz<select data-s="op"><option value="nie">nie</option><option value="tak">tak</option></select></label>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const s = (k: string) => el.querySelector<HTMLSelectElement>(`[data-s="${k}"]`)!;
      let bylo = '';
      const licz = () => {
        const zd = s('zd').value as 'slub' | 'dziecko' | 'pogrzeb';
        if (zd !== bylo) {
          s('os').innerHTML = OSOBY[zd].map(([v, n]) => `<option value="${v}">${n}</option>`).join('');
          bylo = zd;
        }
        const os = s('os').value as never;
        o('opl').style.display = zd === 'pogrzeb' && dniOkolicznosciowe(zd, os) === 0 ? '' : 'none';
        const d = dniOkolicznosciowe(zd, os, s('op').value === 'tak');
        o('werdykt').textContent = d === 2 ? '2 dni wolne, płatne 100%' : d === 1 ? '1 dzień wolny, płatny 100%' : 'Urlop okolicznościowy nie przysługuje';
        o('opis').textContent = d
          ? 'To dni robocze poza pulą urlopu wypoczynkowego. Dotyczy umowy o pracę, na każdą część etatu.'
          : 'Zostaje urlop na żądanie (4 dni w roku), zwykły urlop albo bezpłatny. Sprawdź też regulamin pracy, bo firma może dać więcej niż przepisy.';
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // Wypowiedzenie najmu mieszkania: ostatni dzień umowy (src/lib/wypowiedzenie-najmu.ts)
  'wypowiedzenie-umowy-najmu': async () => {
    const { koniecNajemca, koniecWlasciciel, TERMINY_WLASCICIELA } = await import('./wypowiedzenie-najmu');
    return (el) => {
      const dt = (s: string) => new Date(`${s}T00:00:00Z`).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
      const dzis = new Date().toLocaleDateString('sv-SE');
      el.innerHTML = `<h3>Kiedy skończy się umowa najmu?</h3>
        <label>Kto wypowiada<select data-s="kto"><option value="najemca">najemca</option><option value="wlasciciel">właściciel mieszkania</option></select></label>
        <label data-o="lum">Umowa<select data-s="um"><option value="nie">na czas nieokreślony</option><option value="tak">na czas określony, pozwala na wypowiedzenie</option><option value="brak">na czas określony, bez takiego zapisu</option></select></label>
        <label data-o="lmi">Okres wypowiedzenia w umowie<select data-s="mi"><option value="0">nie ma go w umowie</option><option value="1">1 miesiąc</option><option value="2">2 miesiące</option><option value="3">3 miesiące</option></select></label>
        <label data-o="lpo">Powód<select data-s="po"><option value="zaleglosc">3 miesiące zaległości</option><option value="niszczenie">niszczenie lub uciążliwość</option><option value="podnajem">podnajem bez zgody</option><option value="nie-mieszka">najemca nie mieszka ponad rok</option><option value="zamieszkam-zamienny">chcę tam zamieszkać, daję lokal zamienny</option><option value="zamieszkam">chcę tam zamieszkać, bez lokalu zamiennego</option><option value="inny">inny, np. sprzedaż mieszkania</option></select></label>
        <label>Dzień doręczenia pisma<input type="date" value="${dzis}" data-i="da"></label>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const s = (k: string) => el.querySelector<HTMLSelectElement>(`[data-s="${k}"]`)!.value;
      const i = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value;
      const licz = () => {
        const naj = s('kto') === 'najemca', um = s('um'), po = s('po'), da = i('da');
        o('lum').style.display = naj ? '' : 'none';
        o('lmi').style.display = naj && um !== 'brak' ? '' : 'none';
        o('lpo').style.display = naj ? 'none' : '';
        const pokaz = (a: string, b: string) => { o('werdykt').textContent = a; o('opis').textContent = b; };
        if (!/^20\d\d-\d\d-\d\d$/.test(da)) return pokaz('Podaj dzień doręczenia', 'Liczy się dzień, w którym pismo dotarło do drugiej strony.');
        if (naj && um === 'brak') return pokaz('Potrzebna zgoda właściciela', 'Bez zapisu w umowie wcześniej skończysz ją tylko za porozumieniem albo gdy mieszkanie ma poważne wady.');
        if (naj && um === 'tak' && s('mi') === '0') return pokaz('Sprawdź termin w umowie', 'Przy czasie określonym termin i powody wypowiedzenia powinna podawać umowa.');
        if (naj) return pokaz(`Ostatni dzień: ${dt(koniecNajemca(da, +s('mi') || undefined))}`, `Termin: ${s('mi') === '0' ? '3 miesiące z Kodeksu cywilnego' : 'z umowy'}, na koniec miesiąca. Czynsz płacisz do tego dnia.`);
        if (po === 'inny') return pokaz('Tak nie można', 'Tego powodu nie ma w ustawie o ochronie praw lokatorów. Zostaje porozumienie z najemcą albo koniec umowy terminowej.');
        const n = TERMINY_WLASCICIELA[po as keyof typeof TERMINY_WLASCICIELA];
        pokaz(`Ostatni dzień: ${dt(koniecWlasciciel(da, po as never))}`, `Termin: ${n === 1 ? 'miesiąc, na koniec miesiąca' : n === 36 ? '3 lata, na koniec miesiąca' : po === 'nie-mieszka' ? '6 miesięcy' : 'pół roku, na koniec miesiąca'}. ${po === 'zaleglosc' ? 'Najpierw pisemne uprzedzenie i dodatkowy miesiąc na zapłatę. ' : po === 'niszczenie' ? 'Najpierw pisemne upomnienie. ' : ''}Pismo musi podawać przyczynę.`);
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // Pożyczka prywatna: PCC, odsetki, podatek pożyczkodawcy (src/lib/pozyczka.ts)
  'umowa-pozyczki': async () => {
    const { obliczPozyczke, pozyczkaPcc3, odsetkiMaksymalne } = await import('./pozyczka');
    return (el) => {
      const f = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2, useGrouping: 'always' } as Intl.NumberFormatOptions) + ' zł';
      const data = new Date().toLocaleDateString('sv-SE');
      el.innerHTML = `<h3>Ile podatku i odsetek od pożyczki?</h3>
        <label>Kto Ci pożycza<select data-s="re"><option value="najblizsza">rodzice, dziadkowie, dzieci, rodzeństwo, małżonek</option><option value="grupaI">teściowie, zięć, synowa</option><option value="inni">ktoś inny</option></select></label>
        <label>Kwota pożyczki (zł)<input type="number" min="0" step="1000" value="50000" data-i="kw"></label>
        <label data-o="lwc">Wcześniejsze pożyczki od tej osoby z 5 lat (zł)<input type="number" min="0" step="1000" value="0" data-i="wc"></label>
        <label data-o="lzg">Przelew na konto i PCC-3 w 14 dni<select data-s="zg"><option value="tak">tak</option><option value="nie">nie</option></select></label>
        <label>Odsetki w skali roku (%)<input type="number" min="0" step="0.5" value="0" data-i="od"></label>
        <label>Na ile miesięcy<input type="number" min="1" max="360" step="1" value="24" data-i="mi"></label>
        <label>Zwrot<select data-s="sp"><option value="raty">w równych ratach</option><option value="raz">jednorazowo</option></select></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const s = (k: string) => el.querySelector<HTMLSelectElement>(`[data-s="${k}"]`)!.value;
      const v = (k: string) => Math.max(0, +el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value || 0);
      const licz = () => {
        const relacja = s('re') as 'najblizsza' | 'grupaI' | 'inni', kwota = v('kw'), wczesniej = relacja === 'inni' ? 0 : v('wc');
        const pcc3 = pozyczkaPcc3({ kwota, relacja, wczesniej, data });
        o('lwc').style.display = relacja === 'inni' ? 'none' : '';
        o('lzg').style.display = relacja === 'najblizsza' && pcc3 ? '' : 'none';
        const r = obliczPozyczke({ kwota, relacja, wczesniej, zgloszenie: s('zg') === 'tak', oprocentowanie: v('od'), miesiace: Math.min(360, v('mi') || 1), splata: s('sp') as 'raz' | 'raty', data });
        const w: [string, string][] = [['Zgłoszenie PCC-3', pcc3 ? 'tak, w 14 dni' : 'nie trzeba']];
        if (s('sp') === 'raty') w.push(['Miesięczna rata', f(r.rata)]);
        w.push(['Odsetki razem', f(r.odsetki)]);
        if (r.pit) w.push(['Podatek pożyczkodawcy od odsetek', f(r.pit)]);
        o('lista').innerHTML = w.map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join('');
        o('werdykt').textContent = r.pcc ? `Podatek od pożyczki: ${f(r.pcc)}` : 'Podatek od pożyczki: 0 zł';
        o('opis').textContent = (r.pcc ? 'Płaci go osoba, która dostaje pieniądze. ' : pcc3 ? 'Warunek: przelew i deklaracja w terminie. ' : 'Limit zwolnienia nie jest przekroczony. ')
          + (r.ograniczona ? `Odsetki obcięliśmy do dozwolonego maksimum: ${String(odsetkiMaksymalne(data)).replace('.', ',')}%.` : '');
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // L4 w ciąży: kwota, dzień przejęcia przez ZUS, limit 270 dni, przedłużenie umowy (src/lib/l4-ciaza.ts)
  'l4-w-ciazy': async () => {
    const { l4Ciaza } = await import('./l4-ciaza');
    const { dodajDni } = await import('./kalendarz');
    return (el) => {
      const f = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2, useGrouping: 'always' } as Intl.NumberFormatOptions) + ' zł';
      const dt = (s: string) => new Date(`${s}T00:00:00Z`).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
      const dzis = new Date().toLocaleDateString('sv-SE');
      el.innerHTML = `<h3>Ile dostaniesz na L4 w ciąży?</h3>
        <label>Średnia pensja brutto z 12 miesięcy (zł)<input type="number" min="0" step="100" value="7000" data-i="br"></label>
        <label>Pierwszy dzień zwolnienia<input type="date" value="${dzis}" data-i="st"></label>
        <label>Termin porodu<input type="date" value="${dodajDni(dzis, 190)}" data-i="te"></label>
        <label>Dni L4 wcześniej w tym roku<input type="number" min="0" max="365" step="1" value="0" data-i="wc"></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const i = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value;
      const licz = () => {
        const st = i('st'), te = i('te'), d = /^20\d\d-\d\d-\d\d$/;
        if (!d.test(st) || !d.test(te) || te <= st || dodajDni(te, -280) > st || !(+i('br') > 0)) {
          o('lista').innerHTML = '';
          o('werdykt').textContent = 'Sprawdź dane';
          o('opis').textContent = 'Zwolnienie musi zaczynać się w czasie ciąży, przed terminem porodu, a pensja musi być większa od zera.';
          return;
        }
        const r = l4Ciaza({ brutto: +i('br'), start: st, termin: te, wczesniej: Math.max(0, +i('wc') || 0) });
        const w: [string, string][] = [
          ['Za jeden dzień (100%)', f(r.dzien)],
          ['Początek zwolnienia', `${r.tydzien}. tydzień ciąży`],
          ['Płaci pracodawca', `${r.dniPracodawcy} dni`],
          ['Płaci ZUS', r.dniPracodawcy < r.doPorodu ? `od ${dt(r.odZus)}` : 'nie zdąży przed porodem'],
          ['Umowa terminowa trwa do porodu, gdy kończy się po', dt(r.koniec3mies)],
        ];
        o('lista').innerHTML = w.map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join('');
        o('werdykt').textContent = `${f(r.miesiac)} brutto za 30 dni`;
        o('opis').textContent = `Na rękę co najmniej ${f(Math.floor(r.netto))}, a z PIT-2 więcej. ` + (r.wystarczy ? `Do porodu zostało ${r.doPorodu} dni, więc limit 270 dni wystarczy.` : `Limit 270 dni minie ${dt(r.limit)}, przed terminem porodu.`);
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // Badania do pracy: termin okresowych, nowa praca, po chorobie (src/lib/badania-do-pracy.ts)
  'badania-lekarskie-do-pracy': async () => {
    const { nastepneBadanie, czyWstepne, czyKontrolne } = await import('./badania-do-pracy');
    return (el) => {
      const dt = (s: string) => new Date(`${s}T00:00:00Z`).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
      const dzis = new Date().toLocaleDateString('sv-SE');
      const tn = (k: string, e: string, t: string, n: string, g: string) => `<label data-g="${g}">${e}<select data-s="${k}"><option value="tak">${t}</option><option value="nie">${n}</option></select></label>`;
      el.innerHTML = `<h3>Kiedy musisz zrobić badania?</h3>
        <label>Co chcesz sprawdzić<select data-s="co"><option value="okresowe">termin następnych badań</option><option value="nowa">zmieniam pracę</option><option value="choroba">wracam po chorobie</option></select></label>
        <label data-g="okresowe">Rodzaj pracy<select data-s="st"><option value="komputer">przy komputerze</option><option value="fizyczna">ciężka fizyczna</option><option value="nocna">na zmiany lub w nocy</option><option value="wysokosc">na wysokości</option><option value="maszyny">wózki widłowe, maszyny</option><option value="kierowca">kierowanie pojazdami</option><option value="psychoruchowa">wymaga szybkiej reakcji</option><option value="glos">głosem, np. nauczanie</option></select></label>
        <label data-g="okresowe">Twój wiek<input type="number" min="16" max="80" step="1" value="35" data-i="wiek"></label>
        <label data-g="okresowe">Dzień ostatniego badania<input type="date" value="${dzis}" data-i="ost"></label>
        <label data-g="nowa">Dni od końca poprzedniej umowy<input type="number" min="0" step="1" value="10" data-i="prz"></label>
        ${tn('ten', 'Pracodawca', 'inny niż poprzednio', 'ten sam', 'nowa')}
        ${tn('war', 'Stanowisko i warunki', 'takie same', 'inne', 'nowa')}
        ${tn('orz', 'Ważne orzeczenie i skierowanie', 'mam', 'nie mam', 'nowa')}
        ${tn('nieb', 'Praca szczególnie niebezpieczna', 'tak', 'nie', 'nowa')}
        <label data-g="choroba">Ile dni trwała choroba<input type="number" min="0" step="1" value="31" data-i="chor"></label>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      el.querySelector<HTMLSelectElement>('[data-s="nieb"]')!.value = 'nie';
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const s = (k: string) => el.querySelector<HTMLSelectElement>(`[data-s="${k}"]`)!.value;
      const i = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value;
      const pokaz = (a: string, b: string) => { o('werdykt').textContent = a; o('opis').textContent = b; };
      const lat = (m: number) => (m === 12 ? 'rok' : m === 30 ? '2,5 roku' : `${m / 12} ${m === 60 ? 'lat' : 'lata'}`);
      const licz = () => {
        const co = s('co');
        el.querySelectorAll<HTMLElement>('[data-g]').forEach((x) => { x.style.display = x.dataset.g === co ? '' : 'none'; });
        if (co === 'choroba') return czyKontrolne(+i('chor')) ? pokaz('Badania są potrzebne', 'Choroba trwała ponad 30 dni. Poproś w kadrach o skierowanie na badania kontrolne.') : pokaz('Badania nie są potrzebne', 'Wymaga ich dopiero choroba dłuższa niż 30 dni.');
        if (co === 'nowa') {
          const sam = s('ten') === 'nie', b = czyWstepne({ tenSamPracodawca: sam, przerwaDni: Math.max(0, +i('prz') || 0), aktualneOrzeczenie: s('orz') === 'tak', teSameWarunki: s('war') === 'tak', niebezpieczna: s('nieb') === 'tak' });
          return b ? pokaz('Potrzebne nowe badania wstępne', 'Skierowanie wystawia i badania opłaca nowy pracodawca.') : pokaz('Nowe badania nie są potrzebne', sam ? 'Wracasz w ciągu 30 dni do tej samej pracy.' : 'Pokaż stare orzeczenie i skierowanie. Nowa firma musi potwierdzić, że warunki są takie same.');
        }
        if (!/^20\d\d-\d\d-\d\d$/.test(i('ost')) || !(+i('wiek') >= 16)) return pokaz('Uzupełnij wiek i datę', 'Datę ostatniego badania znajdziesz na orzeczeniu.');
        const r = nastepneBadanie(s('st') as never, +i('wiek'), i('ost'));
        pokaz(`Najpóźniej ${dt(r.najpozniej)}`, `${r.od === r.do ? `Odstęp z rozporządzenia: ${lat(r.do)}.` : `Odstęp z rozporządzenia: od ${r.od === 12 ? 'roku' : r.od === 30 ? '2,5 roku' : `${r.od / 12} lat`} do ${r.do / 12} lat, czyli najwcześniej ${dt(r.najwczesniej)}.`} Wiążąca jest data z Twojego orzeczenia.`);
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // EKUZ: ważność karty i termin złożenia wniosku (src/lib/ekuz.ts)
  'karta-ekuz': async () => {
    const { waznoscEkuz, zlozDo, dniNaWydanie } = await import('./ekuz');
    const { dodajDni } = await import('./kalendarz');
    return (el) => {
      const dt = (s: string) => new Date(`${s}T00:00:00Z`).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
      const dzis = new Date().toLocaleDateString('sv-SE');
      el.innerHTML = `<h3>Do kiedy będzie ważna Twoja karta?</h3>
        <label>Skąd masz ubezpieczenie<select data-s="gr"><option value="praca">umowa o pracę lub firma</option><option value="zlecenie">umowa zlecenia</option><option value="emeryt">emerytura (K 60+, M 65+)</option><option value="emeryt-wczesniej">wcześniejsza emerytura</option><option value="rencista">renta</option><option value="student">student, uczeń po 18. urodzinach</option><option value="dziecko">dziecko do 18 lat</option><option value="bezrobotny">urząd pracy</option><option value="ciaza">ciąża, bez ubezpieczenia</option><option value="inny">inne ubezpieczenie</option></select></label>
        <label data-o="lur">Data urodzenia dziecka<input type="date" value="2018-06-01" data-i="ur"></label>
        <label>Początek wyjazdu<input type="date" value="${dodajDni(dzis, 45)}" data-i="od"></label>
        <label>Koniec wyjazdu<input type="date" value="${dodajDni(dzis, 55)}" data-i="do"></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const s = (k: string) => el.querySelector<HTMLSelectElement>(`[data-s="${k}"]`)!.value;
      const i = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value;
      const pokaz = (a: string, b: string) => { o('werdykt').textContent = a; o('opis').textContent = b; };
      const licz = () => {
        const g = s('gr') as Parameters<typeof waznoscEkuz>[0], ok = (x: string) => /^20\d\d-\d\d-\d\d$/.test(x);
        o('lur').style.display = g === 'dziecko' ? '' : 'none';
        o('lista').innerHTML = '';
        if (!ok(i('od')) || !ok(i('do')) || i('do') < i('od') || (g === 'dziecko' && !ok(i('ur')))) return pokaz('Sprawdź daty', 'Koniec wyjazdu nie może być przed początkiem.');
        const zl = zlozDo(i('od')), start = zl < dzis ? dzis : zl, w = waznoscEkuz(g, dzis, i('ur'));
        if (w <= dzis) return pokaz('Wybierz inną grupę', 'Po 18. urodzinach karta zależy od własnego ubezpieczenia lub nauki.');
        const wiersze: [string, string][] = [['Karta z wniosku złożonego dziś, ważna mniej więcej do', dt(w)], ['Złóż wniosek najpóźniej', zl < dzis ? 'od razu' : dt(zl)], ['Czas wysyłki z NFZ', `${dniNaWydanie(start)} dni roboczych`]];
        o('lista').innerHTML = wiersze.map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join('');
        if (w < i('do')) return pokaz('Karta wygaśnie przed końcem wyjazdu', 'Złóż wniosek bliżej wyjazdu. Jeśli to nie pomoże, zapytaj w oddziale NFZ.');
        pokaz(zl < dzis ? 'Może nie dojść na czas' : 'Karta obejmie cały wyjazd', zl < dzis ? 'Zapytaj w oddziale NFZ o odbiór osobisty.' : 'Na pocztę doliczyliśmy tydzień. Datę ważności ustala NFZ.');
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // Separacja: wniosek czy pozew i koszt (src/lib/separacja.ts)
  separacja: async () => {
    const { separacja } = await import('./separacja');
    return (el) => {
      const tn = (k: string, e: string, tak: string, nie: string) => `<label data-g="${k}">${e}<select data-s="${k}"><option value="tak">${tak}</option><option value="nie">${nie}</option></select></label>`;
      el.innerHTML = `<h3>Jakie pismo złożyć i ile zapłacisz?</h3>
        ${tn('zg', 'Czy oboje chcecie separacji', 'tak', 'nie')}
        ${tn('dz', 'Wspólne dzieci poniżej 18 lat', 'mamy', 'nie mamy')}
        ${tn('wi', 'Czy sąd ma ustalić winę', 'tak', 'nie')}
        ${tn('ro', 'Rozwód w przyszłości', 'prawdopodobny', 'nie planujemy')}
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      ['dz', 'wi', 'ro'].forEach((k) => { el.querySelector<HTMLSelectElement>(`[data-s="${k}"]`)!.value = 'nie'; });
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const s = (k: string) => el.querySelector<HTMLSelectElement>(`[data-s="${k}"]`)!.value;
      const pokaz = (a: string, b: string) => { o('werdykt').textContent = a; o('opis').textContent = b; };
      const licz = () => {
        const r = separacja({ zgoda: s('zg') === 'tak', dzieci: s('dz') === 'tak', wina: s('wi') === 'tak', potemRozwod: s('ro') === 'tak' });
        el.querySelector<HTMLElement>('[data-g="wi"]')!.style.display = r.pismo === 'wniosek' ? 'none' : '';
        const w: [string, string][] = [['Opłata na start', `${r.oplata} zł`]];
        if (r.zwrot) w.push(['Zwrot po wyroku', `${r.zwrot} zł`]);
        if (r.rozwod) w.push(['Późniejszy pozew o rozwód', `${r.rozwod} zł`], ['Razem', `${r.razem} zł`]);
        o('lista').innerHTML = w.map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join('');
        pokaz(r.pismo === 'wniosek' ? 'Wspólny wniosek, 100 zł' : `Pozew jednej osoby, ${r.koszt} zł`, r.pismo === 'wniosek' ? 'Podpisujecie go oboje, a sąd nie ustala winy.' : r.zwrot ? 'Kwota po zwrocie połowy opłaty. Zwrot jest wtedy, gdy oboje nie chcecie ustalania winy.' : 'Przy sporze sąd nie oddaje połowy opłaty. Kosztami może obciążyć osobę winną.');
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // Opieka z art. 188: dni czy godziny (src/lib/opieka-188.ts)
  'opieka-nad-dzieckiem-2-dni': async () => {
    const { dniCzyGodziny } = await import('./opieka-188');
    return (el) => {
      el.innerHTML = `<h3>Dni czy godziny?</h3>
        <label>Etat<select data-s="et"><option value="1">pełny</option><option value="0.75">3/4</option><option value="0.5">1/2</option><option value="0.25">1/4</option></select></label>
        <label>Ile godzin masz w dniu pracy<input type="number" min="1" max="24" step="0.5" value="12" data-i="dn"></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const s = (k: string) => el.querySelector<HTMLSelectElement>(`[data-s="${k}"]`)!.value;
      const i = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value;
      const pokaz = (a: string, b: string) => { o('werdykt').textContent = a; o('opis').textContent = b; };
      const lista = (w: [string, string][]) => { o('lista').innerHTML = w.map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join(''); };
      const h = (n: number) => `${String(n).replace('.', ',')} godz.`;
      const licz = () => {
        const dn = +i('dn');
        if (!(dn > 0 && dn <= 24)) { lista([]); return pokaz('Wpisz długość dnia pracy', 'Od 1 do 24 godzin, zgodnie z grafikiem.'); }
        const r = dniCzyGodziny(+s('et'), dn);
        lista([['Wolne w dniach (2 dni)', h(r.zDni)], ['Wolne w godzinach', h(r.godziny)]]);
        const roz = h(Math.abs(r.zDni - r.godziny));
        if (r.lepiej === 'rowno') return pokaz('Wychodzi tyle samo', 'Godziny wybierz, jeśli wolisz krótkie wyjścia. Wybór obowiązuje do końca roku.');
        pokaz(r.lepiej === 'dni' ? 'Lepiej wybrać dni' : 'Lepiej wybrać godziny', `Zyskujesz ${roz} wolnego. Wybór obowiązuje do końca roku.`);
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // Zwrot kaucji: waloryzacja, termin i odsetki (src/lib/kaucja.ts)
  'kaucja-za-mieszkanie': async () => {
    const { zwrotKaucji } = await import('./kaucja');
    const { dodajDni } = await import('./kalendarz');
    const { zl } = await import('./format');
    return (el) => {
      const dt = (s: string) => new Date(`${s}T00:00:00Z`).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
      const dzis = new Date().toLocaleDateString('sv-SE');
      const kw = (k: string, e: string, w: number) => `<label>${e}<input type="number" min="0" step="50" value="${w}" data-i="${k}"></label>`;
      el.innerHTML = `<h3>Ile powinno wrócić na Twoje konto?</h3>
        ${kw('wp', 'Wpłacona kaucja (zł)', 5000)}
        ${kw('st', 'Czynsz przy podpisaniu umowy (zł)', 2500)}
        ${kw('no', 'Czynsz na koniec najmu (zł)', 2800)}
        ${kw('po', 'Uzasadnione potrącenia (zł)', 0)}
        <label>Dzień wyprowadzki<input type="date" value="${dodajDni(dzis, -60)}" data-i="wy"></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const i = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value;
      const pokaz = (a: string, b: string) => { o('werdykt').textContent = a; o('opis').textContent = b; };
      const lista = (w: [string, string][]) => { o('lista').innerHTML = w.map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join(''); };
      const licz = () => {
        const wp = +i('wp'), st = +i('st'), no = +i('no'), po = Math.max(0, +i('po') || 0), wy = i('wy');
        if (!(wp > 0) || !(st > 0) || !(no > 0) || !/^20\d\d-\d\d-\d\d$/.test(wy)) { lista([]); return pokaz('Uzupełnij kwoty i datę', 'Czynsz wpisz bez opłat za media.'); }
        const r = zwrotKaucji({ wplacona: wp, czynszPoczatek: st, czynszTeraz: no, potracenia: po, wyprowadzka: wy, dzien: dzis });
        const w: [string, string][] = [['Kaucja po zmianie czynszu', zl(r.pelna)]];
        if (po) w.push(['Potrącenia', `−${zl(po)}`]);
        w.push(['Termin zwrotu', dt(r.termin)]);
        if (r.odsetki) w.push(['Odsetki do dziś', zl(r.odsetki)]);
        lista(w);
        pokaz(r.doZwrotu ? `Do zwrotu ${zl(r.razem)}` : 'Nic nie wraca', !r.doZwrotu ? 'Potrącenia są równe kaucji albo wyższe. Poproś o rachunki.' : r.poTerminie ? 'Termin minął. Wyślij wezwanie do zwrotu kaucji.' : 'Właściciel ma jeszcze czas na przelew.');
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // Legitymacja emeryta: ulgi według wieku i emerytury (src/lib/legitymacja-emeryta.ts)
  'legitymacja-emeryta': async () => {
    const { ulgiEmeryta } = await import('./legitymacja-emeryta');
    const { zl } = await import('./format');
    return (el) => {
      el.innerHTML = `<h3>Które ulgi Cię obejmują?</h3>
        <label>Wiek<input type="number" min="18" max="110" step="1" value="67" data-i="wi"></label>
        <label>Emerytura brutto (zł miesięcznie)<input type="number" min="0" step="100" value="3500" data-i="em"></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const i = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value;
      const pokaz = (a: string, b: string) => { o('werdykt').textContent = a; o('opis').textContent = b; };
      const lista = (w: [string, string][]) => { o('lista').innerHTML = w.map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join(''); };
      const licz = () => {
        const wi = +i('wi'), em = +i('em');
        if (!(wi >= 18 && wi <= 110)) { lista([]); return pokaz('Wpisz wiek', 'Część ulg zależy od ukończonych lat.'); }
        const u = ulgiEmeryta(wi, em);
        lista([
          ['Pociąg, 2 przejazdy w roku', '37% taniej'], ['Bilet Seniora PKP Intercity', u.biletSeniora ? '30% taniej' : 'od 60 lat'],
          ['Paszport', u.paszport ? `${u.paszport} zł` : 'za darmo'], ['Leki z listy 65+', u.leki ? 'za darmo' : 'od 65 lat'],
          ['Abonament RTV', u.rtv === 'nie' ? 'trzeba płacić' : u.rtv === 'wniosek' ? 'zwolnienie na poczcie' : 'zwolnienie bez wniosku'],
        ]);
        pokaz(u.rtv === 'nie' ? 'Pociąg i paszport masz taniej' : `Na abonamencie oszczędzasz ${zl(u.rtvRocznie)} rocznie`, u.rtv === 'nie' ? `Z abonamentu zwalnia 75 lat albo 60 lat i emerytura do ${zl(u.progRtv)} brutto.` : u.rtv === 'wniosek' ? `Zgłoś się na pocztę z dowodem i decyzją z ZUS. Próg emerytury za 2026 r. to ${zl(u.progRtv)} brutto.` : 'Od 75. urodzin zwolnienie działa samo.');
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // Urlop szkoleniowy: od kiedy wolne i ile kosztów oddać (src/lib/urlop-szkoleniowy.ts)
  'urlop-szkoleniowy': async () => {
    const { DNI_SZKOLENIOWE, poczatekUrlopu, zwrotKosztow } = await import('./urlop-szkoleniowy');
    const { zl } = await import('./format');
    return (el) => {
      const dt = (s: string) => new Date(`${s}T00:00:00Z`).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
      const rok = new Date().getFullYear(), dom = new Date().toLocaleDateString('sv-SE') < `${rok}-06-30` ? `${rok}-06-30` : `${rok + 1}-06-30`;
      el.innerHTML = `<h3>Zaplanuj wolne na naukę</h3>
        <label>Co chcesz policzyć<select data-s="co"><option value="termin">od kiedy wziąć wolne</option><option value="zwrot">ile oddać po odejściu z pracy</option></select></label>
        <label data-g="termin">Do czego się przygotowujesz<select data-s="cel"><option value="studia">obrona na studiach</option><option value="matura">matura</option><option value="zawodowy">egzamin zawodowy</option><option value="eksternistyczny">egzamin eksternistyczny</option></select></label>
        <label data-g="termin">Dzień egzaminu<input type="date" value="${dom}" data-i="eg"></label>
        <label data-g="termin">Dni wykorzystane wcześniej<input type="number" min="0" max="21" step="1" value="0" data-i="juz"></label>
        <label data-g="zwrot">Ile zapłacił pracodawca (zł)<input type="number" min="0" step="100" value="9000" data-i="ko"></label>
        <label data-g="zwrot">Ile miesięcy po nauce masz przepracować<input type="number" min="0" max="36" step="1" value="24" data-i="mu"></label>
        <label data-g="zwrot">Ile miesięcy już minęło<input type="number" min="0" step="1" value="6" data-i="mp"></label>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const s = (k: string) => el.querySelector<HTMLSelectElement>(`[data-s="${k}"]`)!.value;
      const i = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value;
      const pokaz = (a: string, b: string) => { o('werdykt').textContent = a; o('opis').textContent = b; };
      const licz = () => {
        const co = s('co');
        el.querySelectorAll<HTMLElement>('[data-g]').forEach((x) => { x.style.display = x.dataset.g === co ? '' : 'none'; });
        if (co === 'zwrot') {
          const k = Math.max(0, +i('ko') || 0), w = zwrotKosztow(k, +i('mu') || 0, +i('mp') || 0);
          return w ? pokaz(`Do oddania ${zl(w)}`, `Z ${zl(k)} odpada część za przepracowane miesiące. Pensji za urlop szkoleniowy nie oddajesz.`) : pokaz('Nic nie oddajesz', 'Okres z umowy minął albo umowa do niczego Cię nie zobowiązuje.');
        }
        const pula = DNI_SZKOLENIOWE[s('cel') as keyof typeof DNI_SZKOLENIOWE], dni = pula - Math.max(0, Math.floor(+i('juz') || 0)), eg = i('eg');
        if (!/^20\d\d-\d\d-\d\d$/.test(eg)) return pokaz('Podaj dzień egzaminu', 'Policzymy, kiedy zacząć wolne.');
        if (dni <= 0) return pokaz('Pula jest wykorzystana', `Na ten cel przysługuje ${pula} dni.`);
        pokaz(`Zacznij ${dt(poczatekUrlopu(eg, dni))}`, `Wykorzystasz ${dni} dni, licząc z dniem egzaminu. Zakładamy pracę od poniedziałku do piątku. Możesz też podzielić wolne na części.`);
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // Zaliczka na pensję: ile teraz, ile w dniu wypłaty (src/lib/zaliczka-pensja.ts)
  'zaliczka-na-wynagrodzenie': async () => {
    const { podzialPensji, wypracowane } = await import('./zaliczka-pensja');
    const { zl } = await import('./format');
    return (el) => {
      const dzis = new Date().toLocaleDateString('sv-SE');
      el.innerHTML = `<h3>Ile dostaniesz teraz, a ile w dniu wypłaty?</h3>
        <label>Pensja brutto (zł)<input type="number" min="0" step="100" value="6000" data-i="pe"></label>
        <label>Zaliczka brutto (zł)<input type="number" min="0" step="100" value="2000" data-i="za"></label>
        <label>Dzień wypłaty zaliczki<input type="date" value="${dzis}" data-i="dz"></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const i = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value;
      const pokaz = (a: string, b: string) => { o('werdykt').textContent = a; o('opis').textContent = b; };
      const lista = (w: [string, string][]) => { o('lista').innerHTML = w.map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join(''); };
      const licz = () => {
        const pe = +i('pe'), za = +i('za'), dz = i('dz');
        if (!(pe > 0) || !(za > 0) || !/^20\d\d-\d\d-\d\d$/.test(dz)) { lista([]); return pokaz('Uzupełnij kwoty i datę', 'Wpisz kwoty brutto, przed podatkiem i składkami.'); }
        if (za > pe) { lista([]); return pokaz('Zaliczka jest wyższa niż pensja', 'Taka wypłata oznacza dług wobec firmy na kolejne miesiące.'); }
        const x = podzialPensji(Math.min(2027, Math.max(2026, +dz.slice(0, 4))), pe, za), w = wypracowane(pe, dz);
        lista([['Zaliczka na rękę', zl(x.naReke)], ['Reszta w dniu wypłaty', zl(x.reszta)], ['Razem na rękę', zl(x.razem)], ['Pensja za dni od początku miesiąca', `${zl(w)} brutto`]]);
        pokaz(za <= w ? 'Mieścisz się w tym, co już wypracowane' : 'Prosisz o więcej, niż już wypracowane', za <= w ? 'Przy odejściu z pracy zaliczka zwykle zmieści się w tym, co Ci się należy.' : `Różnica to ${zl(za - w)} brutto. Przy długiej nieobecności lub odejściu może powstać nadpłata.`);
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // Praca w niedzielę: termin dnia wolnego i dodatek (src/lib/praca-w-niedziele.ts)
  'praca-w-niedziele': async () => {
    const { zaNiedziele, czyNiedziela, czyHandlowa, terminWolnego } = await import('./praca-w-niedziele');
    const { zl } = await import('./format');
    return (el) => {
      const dt = (s: string) => new Date(`${s}T00:00:00Z`).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
      el.innerHTML = `<h3>Co należy Ci się za tę niedzielę?</h3>
        <label>Niedziela<input type="date" min="2026-01-01" max="2027-12-31" value="2027-01-31" data-i="ni"></label>
        <label>Pensja zasadnicza brutto (zł)<input type="number" min="0" step="100" value="6000" data-i="pe"></label>
        <label>Liczba godzin<input type="number" min="1" max="24" step="1" value="8" data-i="go"></label>
        <label>Dzień wolny w zamian<select data-s="wo"><option value="nie">nie dostanę</option><option value="tak">dostanę</option></select></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const s = (k: string) => el.querySelector<HTMLSelectElement>(`[data-s="${k}"]`)!.value;
      const i = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value;
      const pokaz = (a: string, b: string) => { o('werdykt').textContent = a; o('opis').textContent = b; };
      const lista = (w: [string, string][]) => { o('lista').innerHTML = w.map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join(''); };
      const licz = () => {
        const ni = i('ni'), pe = +i('pe'), go = +i('go');
        if (!/^202[67]-\d\d-\d\d$/.test(ni) || !czyNiedziela(ni)) { lista([]); return pokaz('To nie jest niedziela', 'Wybierz niedzielę z 2026 lub 2027 roku.'); }
        if (!(pe > 0) || !(go > 0 && go <= 24)) { lista([]); return pokaz('Uzupełnij pensję i godziny', 'Pensję wpisz bez premii.'); }
        const t = terminWolnego(ni), sklep: [string, string] = ['Sklepy w ten dzień', czyHandlowa(ni) ? 'otwarte' : 'zakaz handlu'];
        if (s('wo') === 'tak') { lista([['Najwcześniej', dt(t.od)], ['Najpóźniej', dt(t.do)], sklep]); return pokaz('Cały dzień wolny, pensja bez zmian', 'Jeśli ten termin jest niemożliwy, firma ma czas do końca okresu rozliczeniowego.'); }
        const x = zaNiedziele(pe, ni, go);
        lista([[`Zapłata za ${go} godz.`, zl(x.godziny)], ['Dodatek 100%', zl(x.dodatek)], ['Z drugim dodatkiem (sporny)', zl(x.dwa)], sklep]);
        pokaz(`Ekstra ${zl(x.jeden)} brutto`, `Stawka to ${zl(x.stawka)} za godzinę: pensja podzielona przez ${x.wymiar} godzin w tym miesiącu.`);
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // Kindergeld a 800 plus: kto płaci i ile (art. 68 rozporządzenia 883/2004 – src/lib/kindergeld.ts)
  'kindergeld-800': async () => {
    const { kindergeld800, KINDERGELD_PEWNY } = await import('./kindergeld');
    return (el) => {
      const zl = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2, useGrouping: 'always' } as Intl.NumberFormatOptions) + ' zł';
      const eur = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2, useGrouping: 'always' } as Intl.NumberFormatOptions) + ' €';
      el.innerHTML = `<h3>Kindergeld czy 800 plus – ile dostanie Twoja rodzina?</h3>
        <label>Sytuacja rodziny (dzieci mieszkają w Polsce)<select data-s="sy">
          <option value="de-praca-pl-dom">praca w DE, drugi rodzic nie pracuje</option>
          <option value="de-praca-pl-praca">jedno pracuje w DE, drugie w PL</option>
          <option value="samotny-de">samotny rodzic w PL, praca w DE</option>
          <option value="bez-pracy">nikt nie pracuje ani nie ma renty</option></select></label>
        <label>Rok<select data-s="rk"><option value="2026">2026 – 259 €</option><option value="2027">2027 – 267 € (projekt)</option></select></label>
        <label>Dzieci do 18 lat<input type="number" min="0" max="12" step="1" value="2" data-i="dm"></label>
        <label>Dzieci 18–24 lata w nauce<input type="number" min="0" max="12" step="1" value="0" data-i="ds"></label>
        <label>Inne polskie świadczenia na dziecko, np. zasiłek rodzinny (zł/mies.)<input type="number" min="0" step="10" value="0" data-i="in"></label>
        <label>Kurs euro (zł)<input type="number" min="1" step="0.01" value="4.45" data-i="ku"></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const v = (k: string) => Math.max(0, +el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value || 0);
      const s = (k: string) => el.querySelector<HTMLSelectElement>(`[data-s="${k}"]`)!.value;
      const licz = () => {
        const rok = +s('rk') as 2026 | 2027;
        const r = kindergeld800({ sytuacja: s('sy') as never, rok, dzieciMlodsze: v('dm'), dzieciStarsze: v('ds'), inneZl: v('in'), kurs: v('ku') || 4.45 });
        const w: [string, string][] = [
          ['Pierwszeństwo', r.pierwszenstwo === 'DE' ? 'Niemcy – pełne Kindergeld' : 'Polska – pełne 800 plus'],
          ['Z Niemiec miesięcznie', r.deEur ? `${eur(r.deEur)} (ok. ${zl(Math.round(r.deEur * (v('ku') || 4.45)))})` : '0 €'],
          ['Z Polski miesięcznie', zl(r.plZl)],
        ];
        if (v('dm')) w.push(['Na dziecko do 18 lat', `${eur(r.mlodsze.de)} + ${zl(r.mlodsze.pl)}`]);
        if (v('ds')) w.push(['Na dziecko 18–24 lata', `${eur(r.starsze.de)} + ${zl(r.starsze.pl)}`]);
        o('lista').innerHTML = w.map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join('');
        o('werdykt').textContent = `Razem ok. ${zl(Math.round(r.razemZl))} miesięcznie`;
        const uw: string[] = [];
        if (s('sy') === 'bez-pracy') uw.push('Gdy nikt nie pracuje, właściwa jest Polska (kraj zamieszkania dziecka), a Niemcy nie dopłacają różnicy.');
        else if (r.pierwszenstwo === 'DE') uw.push('Niemcy płacą pełne Kindergeld, a Polska tylko różnicę, jeśli polskie świadczenia są wyższe – przy 800 zł zwykle nie są.');
        else uw.push('Polska płaci pełne 800 plus, a Familienkasse dopłaca różnicę do Kindergeld.');
        if (v('ds') && s('sy') !== 'bez-pracy') uw.push('800 plus kończy się w miesiącu 18. urodzin, Kindergeld przy nauce trwa do 25 lat.');
        if (!KINDERGELD_PEWNY[rok]) uw.push('267 € to projekt rządu – do uchwalenia obowiązuje 259 €.');
        uw.push('Szacunek – kurs przy dopłacie ustala instytucja według kursu EBC.');
        o('opis').textContent = uw.join(' ');
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // Kindergeld: terminy wypłat 2027 wg końcówki numeru (Familienkasse)
  'kindergeld-terminy': async () => {
    const { terminy2027 } = await import('./kindergeld');
    return (el) => {
      el.innerHTML = `<h3>Kiedy wpłynie Kindergeld w 2027 roku?</h3>
        <label>Ostatnia cyfra numeru Kindergeld<select data-s="k">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((x) => `<option value="${x}">${x}</option>`).join('')}</select></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const d = terminy2027(+el.querySelector<HTMLSelectElement>('[data-s="k"]')!.value);
        o('lista').innerHTML = d.map((x) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${x.toLocaleDateString('pl-PL', { month: 'long' })}</span><b>${x.toLocaleDateString('pl-PL', { weekday: 'short', day: 'numeric', month: 'numeric' })}</b></div>`).join('');
        const dzis = new Date();
        const nast = d.find((x) => x >= new Date(dzis.getFullYear(), dzis.getMonth(), dzis.getDate()));
        o('werdykt').textContent = nast ? `Najbliższa wypłata: ${nast.toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' })}` : 'Terminy na 2028 r. Familienkasse poda pod koniec 2027 r.';
        o('opis').textContent = 'Daty przelewów Familienkasse. W weekendy i święta wpływ może się przesunąć – Familienkasse nie gwarantuje wypłaty w konkretnym dniu.';
      };
      el.addEventListener('change', licz);
      licz();
    };
  },
  // Zwrot podatku z Holandii za 2026 r. (src/lib/podatek-holandia.ts)
  'zwrot-holandia': async () => {
    const { zwrotHolandia } = await import('./podatek-holandia');
    return (el) => {
      const eur = (n: number) => n.toLocaleString('pl-PL', { maximumFractionDigits: 0, useGrouping: 'always' } as Intl.NumberFormatOptions) + ' €';
      el.innerHTML = `<h3>Zwrot czy dopłata w Holandii za 2026 rok?</h3>
        <label>Dochód w Holandii z jaaropgaaf – fiscaal loon (€)<input type="number" min="0" step="500" value="18000" data-i="y"></label>
        <label>Miesiące pracy w Holandii w 2026 r.<input type="number" min="1" max="12" step="1" value="6" data-i="m"></label>
        <label>Pobrany podatek – ingehouden loonheffing (€, 0 – oszacuj)<input type="number" min="0" step="50" value="0" data-i="p"></label>
        <label>Dochody spoza Holandii w 2026 r., np. w Polsce (€)<input type="number" min="0" step="500" value="0" data-i="pl"></label>
        <label class="przelacznik"><input type="checkbox" data-c="u" checked> Pracodawca stosował ulgę (loonheffingskorting)</label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const v = (k: string) => Math.max(0, +el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value || 0);
      const licz = () => {
        const r = zwrotHolandia({ dochod: v('y'), miesiace: Math.min(12, Math.max(1, v('m') || 12)), dochodPoza: v('pl'), pobrany: v('p'), zUlga: el.querySelector<HTMLInputElement>('[data-c="u"]')!.checked });
        const w: [string, string][] = [
          ['Podatek (8,10% w 1. progu)', eur(r.podatek)],
          ['Składki volksverzekeringen', eur(r.skladki)],
          ['Ulgi – część podatkowa', '−' + eur(r.ulgaPodatek)],
          ['Ulgi – część składkowa', '−' + eur(r.ulgaSkladki)],
          ['Należne za 2026 r.', eur(r.nalezny)],
          [r.pobranySzacowany ? 'Pobrane (szacunek)' : 'Pobrane przez pracodawcę', eur(r.pobrany)],
        ];
        o('lista').innerHTML = w.map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join('');
        o('werdykt').textContent = r.zwrot >= 1 ? `Zwrot ok. ${eur(r.zwrot)}` : r.zwrot <= -1 ? `Dopłata ok. ${eur(-r.zwrot)}` : 'Ani zwrotu, ani dopłaty';
        const uw: string[] = [];
        uw.push(r.kwalifikujacy
          ? `Co najmniej 90% dochodu z Holandii – przysługują pełne ulgi, ale potrzebna jest inkomensverklaring potwierdzona przez polski urząd skarbowy.`
          : `Z Holandii jest tylko ${Math.round(r.udzialNl * 100)}% dochodu – z części podatkowej ulg zostaje sama arbeidskorting.`);
if (r.zwrot <= -1) uw.push('Zeznanie trzeba złożyć nawet bez wezwania, gdy dopłata przekracza granicę urzędu (za 2025 r. 57 €).');
        if (r.akPrzejeta) uw.push('Przy tak krótkiej pracy wynik jest mniej pewny – sprawdź go w Mijn Belastingdienst.');
        uw.push('Szacunek bez wieku AOW, kosztów i ulg rodzinnych; wiążącą kwotę ustala Belastingdienst.');
        o('opis').textContent = uw.join(' ');
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // Zaświadczenie o dochodach z urzędu skarbowego: skąd, opłata, termin (src/lib/zaswiadczenie-dochody.ts)
  'zaswiadczenie-dochody': async () => {
    const { zaswiadczenie } = await import('./zaswiadczenie-dochody');
    return (el) => {
      const teraz = new Date();
      const dzis = `${teraz.getFullYear()}-${String(teraz.getMonth() + 1).padStart(2, '0')}-${String(teraz.getDate()).padStart(2, '0')}`;
      const lata = [1, 2, 3].map((n) => teraz.getFullYear() - n);
      const zl = (n: number) => (n ? `${n} zł` : '0 zł');
      const dm = (iso: string) => iso.split('-').reverse().map((x, i) => (i < 2 ? String(+x) : x)).map((x) => x.padStart(2, '0')).join('.');
      el.innerHTML = `<h3>Skąd wziąć zaświadczenie, ile kosztuje i kiedy będzie?</h3>
        <label>Do czego potrzebne<select data-s="cel">
          <option value="stypendium">stypendium socjalne lub szkolne</option><option value="swiadczenia">MOPS, zasiłki, dodatek mieszkaniowy</option>
          <option value="krus">KRUS</option><option value="alimenty">sprawa o alimenty</option><option value="bank">bank, kredyt</option>
          <option value="zagranica">urząd za granicą (np. Niemcy, Holandia)</option><option value="inny">inny cel</option></select></label>
        <label>Za jaki okres<select data-s="rok">${[teraz.getFullYear(), ...lata].map((r) => `<option value="${r}"${r === lata[0] ? ' selected' : ''}>cały ${r} rok</option>`).join('')}<option value="mies">ostatnie miesiące (np. 3)</option></select></label>
        <label data-p="pit">Zeznanie PIT za ten rok<select data-s="pit"><option value="tak">jest złożone</option><option value="nie">jeszcze niezłożone</option><option value="brak">nie było obowiązku (brak dochodu albo tylko zwolniony)</option></select></label>
        <label data-p="kto">Kto składa wniosek<select data-s="kto"><option value="sam">ja</option><option value="rodzina">małżonek, rodzic, dziecko, rodzeństwo – z pełnomocnictwem</option><option value="obcy">inna osoba – z pełnomocnictwem</option></select></label>
        <label data-p="data">Dzień złożenia wniosku<input type="date" value="${dzis}" data-i="data"></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const s = (k: string) => el.querySelector<HTMLSelectElement>(`[data-s="${k}"]`)!.value;
      const pokaz = (w: [string, string][]) => { o('lista').innerHTML = w.map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join(''); };
      const licz = () => {
        const mies = s('rok') === 'mies';
        el.querySelectorAll<HTMLElement>('[data-p]').forEach((p) => { p.style.display = mies ? 'none' : ''; });
        if (mies) {
          pokaz([['Etat lub zlecenie', 'pracodawca, zleceniodawca'], ['Emerytura lub renta', 'ZUS albo KRUS'], ['Własna firma', 'księga lub ewidencja przychodów']]);
          o('werdykt').textContent = 'To nie jest dokument z urzędu skarbowego';
          o('opis').textContent = 'Urząd skarbowy potwierdza dane z zeznań rocznych. Dochód z ostatnich miesięcy zaświadcza ten, kto go wypłaca.';
          return;
        }
        const data = el.querySelector<HTMLInputElement>('[data-i="data"]')!.value || dzis;
        const cel = s('cel') as Parameters<typeof zaswiadczenie>[0]['cel'];
        const pit = s('pit');
        const r = zaswiadczenie({ cel, rok: +s('rok'), kto: s('kto') as 'sam' | 'rodzina' | 'obcy', data });
        const wniosek = pit === 'brak' ? 'pismo ogólne w e-Urzędzie' : cel === 'zagranica' ? 'formularz zagranicznego urzędu' : 'dochód i składki (ZAS-DFU)';
        const w: [string, string][] = [['O co wnioskować', wniosek], ['Opłata za zaświadczenie', zl(r.oplata)]];
        if (s('kto') !== 'sam') w.push(['Opłata za pełnomocnictwo', zl(r.oplataPelnomocnictwa)]);
        if (pit !== 'nie') w.push([r.zaWczesnie ? 'Wniosek najwcześniej' : 'Wniosek złożony', dm(r.zlozenie)], ['Urząd odpowie najpóźniej', dm(r.termin)]);
        pokaz(w);
        const uw: string[] = [];
        if (pit === 'nie') {
          o('werdykt').textContent = 'Najpierw złóż PIT';
          uw.push(`Urząd potwierdza dochód ze złożonego zeznania. Zeznanie za ${s('rok')} r. składa się od ${dm(r.odKiedy)}.`);
        } else if (r.zaWczesnie) {
          o('werdykt').textContent = `Za wcześnie – wniosek od ${dm(r.odKiedy)}`;
          uw.push('Wcześniej urząd nie ma danych z zeznania za ten rok. Sprawdź, czy instytucji nie wystarczy poprzedni rok.');
        } else o('werdykt').textContent = r.razem ? `${zl(r.razem)}, najpóźniej ${dm(r.termin)}` : `Bez opłaty, najpóźniej ${dm(r.termin)}`;
        if (r.zwolnione) uw.push('Wpisz cel we wniosku – od niego zależy zwolnienie z opłaty.');
        if (cel === 'stypendium' && pit !== 'brak') uw.push('Zapytaj uczelnię, czy przyjmie ZAS-DFU: nie ma na nim przychodów zwolnionych z podatku.');
        if (cel === 'zagranica') uw.push('Formularz w obcym języku wymaga tłumaczenia przysięgłego.');
        if (cel === 'krus') uw.push('Zamiast zaświadczenia KRUS przyjmuje też oświadczenie.');
        o('opis').textContent = uw.join(' ');
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // Emerytura z Niemiec: kwota, wiek, składka zdrowotna i podatek (src/lib/emerytura-niemcy.ts)
  'emerytura-niemcy': async () => {
    const { emeryturaNiemcy, wiekTekst } = await import('./emerytura-niemcy');
    return (el) => {
      const f = (n: number, d: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: 0, maximumFractionDigits: d, useGrouping: 'always' } as Intl.NumberFormatOptions);
      const eur = (n: number) => f(n, 0) + ' €';
      el.innerHTML = `<h3>Ile emerytury z Niemiec dostaniesz?</h3>
        <label>Rok urodzenia<input type="number" min="1945" max="2005" step="1" value="1961" data-i="rok"></label>
        <label>Lata pracy w Niemczech ze składkami<input type="number" min="0" max="50" step="0.5" value="10" data-i="de"></label>
        <label>Lata ubezpieczenia w Polsce i innych krajach UE<input type="number" min="0" max="50" step="1" value="25" data-i="pl"></label>
        <label>Średnia pensja w Niemczech, w dzisiejszych realiach (€ brutto miesięcznie)<input type="number" min="0" step="100" value="3000" data-i="b"></label>
        <label>Emerytura lub renta z ZUS albo KRUS brutto (zł miesięcznie, 0 – brak)<input type="number" min="0" step="100" value="3000" data-i="zus"></label>
        <label>Kurs euro (zł)<input type="number" min="3" max="7" step="0.01" value="4.43" data-i="k"></label>
        <label class="przelacznik"><input type="checkbox" data-c="w"> Chcę przejść w wieku 63 lat</label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const v = (k: string) => Math.max(0, +el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value || 0);
      const licz = () => {
        const od63 = el.querySelector<HTMLInputElement>('[data-c="w"]')!.checked;
        const kurs = v('k') || 4.43;
        const r = emeryturaNiemcy({ rokUrodzenia: v('rok') || 1961, lataNiemcy: v('de'), lataPolska: v('pl'), brutto: v('b'), od63, polskaZl: v('zus'), kurs });
        if (r.status !== 'ok') {
          o('lista').innerHTML = '';
          o('werdykt').textContent = r.status === 'ponizej-roku' ? 'Niemcy nie wypłacą osobnej emerytury' : 'Za krótki staż – potrzeba 5 lat łącznie';
          o('opis').textContent = r.status === 'ponizej-roku'
            ? 'Przy mniej niż roku składek niemiecki okres może uwzględnić ZUS. Podaj go we wniosku na formularzu E 207.'
            : 'Liczą się razem lata z Niemiec, Polski i innych krajów UE. Bez 5 lat można po osiągnięciu wieku emerytalnego wystąpić o zwrot składek.';
          return;
        }
        const w: [string, string][] = [
          ['Od jakiego wieku', wiekTekst(r.wiek)],
          ['Zebrane punkty', f(r.punkty, 2)],
          ['Emerytura brutto', `${eur(r.brutto)} (${f(r.brutto * kurs, 0)} zł)`],
          ['Składka zdrowotna w Polsce (9%)', r.zdrowotna ? '−' + eur(r.zdrowotna) : '0 €'],
          ['Podatek w Niemczech bez wniosku', `${eur(r.podatekOgraniczony)} rocznie`],
          ['Podatek z pełną kwotą wolną', r.podatekNaWniosek === null ? 'nie przysługuje' : `${eur(r.podatekNaWniosek)} rocznie`],
        ];
        o('lista').innerHTML = w.map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join('');
        o('werdykt').textContent = `Na rękę ok. ${eur(r.naReke)}, czyli ${f(r.naReke * kurs, 0)} zł miesięcznie`;
        const uw: string[] = [];
        if (od63) uw.push(r.mozna63 ? `Wcześniejsze przejście obniża emeryturę na stałe o ${f(r.potracenie * 100, 1)}%.` : 'Przejście w wieku 63 lat wymaga 35 lat stażu łącznie, więc liczymy pełny wiek.');
        if (r.podatekNaWniosek === null) uw.push('Dochody spoza Niemiec przekraczają 9261 € rocznie. Blisko granicy i tak warto złożyć wniosek, bo urząd liczy je według niemieckich zasad.');
        else if (r.podatekNaWniosek < r.podatekOgraniczony) uw.push(`Wniosek o pełną kwotę wolną daje ${eur(r.podatekOgraniczony - r.podatekNaWniosek)} rocznie.`);
        if (!v('zus')) uw.push('Bez polskiej emerytury bank nie pobiera polskiej składki, ale mogą być potrącane niemieckie składki zdrowotne.');
        uw.push('Szacunek na wartościach z 2027 r. Wiążącą kwotę podaje Deutsche Rentenversicherung.');
        o('opis').textContent = uw.join(' ');
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // Konto OKI: porównanie ze zwykłym kontem i podatkiem Belki (Dz.U. 2026 poz. 1098 – src/lib/oki.ts)
  'konto-oki': async () => {
    const { porownajOki, podstawaOki } = await import('./oki');
    return (el) => {
      const z = (n: number) => Math.round(n).toLocaleString('pl-PL', { useGrouping: 'always' } as Intl.NumberFormatOptions) + ' zł';
      el.innerHTML = `<h3>OKI czy zwykłe konto?</h3>
        <label>Lokaty, konto oszczędnościowe, obligacje oszczędnościowe (zł)<input type="number" min="0" step="1000" value="25000" data-i="o"></label>
        <label>Polskie akcje, obligacje z giełdy, fundusze z 70% polskich aktywów (zł)<input type="number" min="0" step="1000" value="50000" data-i="p"></label>
        <label>Globalne ETF-y, zagraniczne akcje, waluty (zł)<input type="number" min="0" step="1000" value="25000" data-i="z"></label>
        <label>Oprocentowanie oszczędności (% rocznie)<input type="number" min="0" max="20" step="0.1" value="4" data-i="so"></label>
        <label>Zakładany zysk z inwestycji (% rocznie, może być ujemny)<input type="number" min="-50" max="30" step="0.5" value="7" data-i="si"></label>
        <label>Na ile lat <output data-o="lt"></output><input type="range" min="1" max="30" step="1" value="10" data-i="l"></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const v = (k: string) => +el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value || 0;
      const licz = () => {
        const kw = { oszczednosci: Math.max(0, v('o')), polskie: Math.max(0, v('p')), zagraniczne: Math.max(0, v('z')) };
        const lata = Math.max(1, v('l')), si = Math.max(-90, v('si')), so = Math.max(0, v('so'));
        const r = porownajOki({ ...kw, stopaO: so, stopaP: si, stopaZ: si, lata, stopaNbp: 3.75 });
        o('lt').textContent = `${lata} ${lata === 1 ? 'rok' : [2, 3, 4].includes(lata % 10) && ![12, 13, 14].includes(lata % 100) ? 'lata' : 'lat'}`;
        const roz = (g: { oki: number; zwykle: number }) => {
          const d = Math.round(g.oki - g.zwykle);
          return d === 0 ? 'bez różnicy' : d > 0 ? `OKI +${z(d)}` : `zwykłe +${z(-d)}`;
        };
        const w: [string, string][] = [];
        if (kw.oszczednosci) w.push(['Oszczędności – co daje więcej', roz(r.oszczednosci)]);
        if (kw.polskie) w.push(['Polskie inwestycje – co daje więcej', roz(r.polskie)]);
        if (kw.zagraniczne) w.push(['Globalne inwestycje – co daje więcej', roz(r.zagraniczne)]);
        w.push(['Podatek OKI za pierwszy rok', z(r.podatekRok1)], ['Podatek OKI przez cały okres', z(r.podatekOki)], ['Podatek Belki przez cały okres', z(r.podatekBelki)]);
        o('lista').innerHTML = w.map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join('');
        const d = Math.round(r.okiRazem - r.zwykleRazem);
        const suma = kw.oszczednosci + kw.polskie + kw.zagraniczne;
        o('werdykt').textContent = !suma ? 'Wpisz kwotę' : d === 0 ? 'Wychodzi tak samo' : d > 0 ? `Na OKI zostanie o ${z(d)} więcej` : `Na zwykłym koncie zostanie o ${z(-d)} więcej`;
        const uw: string[] = [];
        const b = podstawaOki(kw);
        if (b.oszczednosci > 0 && so < 4.47) uw.push('Oszczędności ponad 25 000 zł przy oprocentowaniu poniżej ok. 4,47% lepiej w 2027 r. zostawić na zwykłej lokacie.');
        if (kw.zagraniczne && r.zagraniczne.oki < r.zagraniczne.zwykle) uw.push('Globalne inwestycje przy tych założeniach lepiej trzymać poza OKI, a najlepiej na IKE.');
        else if (kw.zagraniczne) uw.push('Globalne inwestycje płacą na OKI podatek od pierwszej złotówki. Na IKE nie ma go wcale.');
        if (si < 0 && r.podatekOki > 0) uw.push('Podatek od wartości konta płaci się mimo straty.');
        uw.push('Szacunek: jedna wpłata na początku 2027 r., stawka 0,85%, a od 2028 r. 0,71% (stopa NBP 3,75%), bez prowizji i waloryzacji limitów. Belka od inwestycji raz, przy sprzedaży na końcu.');
        o('opis').textContent = uw.join(' ');
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // Terminy wypłat z ZUS: najbliższy przelew, wszystkie daty roku i plik .ics (src/lib/wyplaty.ts)
  'terminy-wyplat': async () => {
    const [{ SWIADCZENIA, ROK_WYPLAT, najblizsza, rokWyplat }, { ics }] = await Promise.all([import('./wyplaty'), import('./terminy-ics')]);
    type R = keyof typeof SWIADCZENIA;
    return (el) => {
      const start = (el.dataset.rodzaj as R) in SWIADCZENIA ? (el.dataset.rodzaj as R) : 'emerytura';
      const t0 = new Date(), dzis = `${t0.getFullYear()}-${String(t0.getMonth() + 1).padStart(2, '0')}-${String(t0.getDate()).padStart(2, '0')}`;
      const data = (iso: string, o: Intl.DateTimeFormatOptions = {}) => new Date(iso + 'T12:00:00Z').toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', timeZone: 'UTC', ...o });
      el.innerHTML = `<h3>${el.dataset.naglowek ?? 'Kiedy dostaniesz najbliższy przelew?'}</h3>
        <label>Świadczenie<select data-i="s">${(Object.keys(SWIADCZENIA) as R[]).map((k) => `<option value="${k}"${k === start ? ' selected' : ''}>${SWIADCZENIA[k].nazwa}</option>`).join('')}</select></label>
        <label data-o="ld">Twój stały dzień wypłaty<select data-i="d"></select></label>
        <div class="wz-wynik" aria-live="polite"><b data-o="werdykt"></b><small data-o="opis"></small></div>
        <details class="wz-daty"><summary>Wszystkie przelewy w ${ROK_WYPLAT} r.</summary><ol data-o="lista"></ol></details>
        <p class="ter-akcje"><button class="przycisk glowny" type="button" data-o="ics">Dodaj daty do kalendarza</button></p>`;
      const i = (k: string) => el.querySelector<HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const dniWyboru = () => {
        const dni = SWIADCZENIA[i('s').value as R].dni;
        i('d').innerHTML = dni.map((d) => `<option value="${d}">${d ? `${d}. dzień miesiąca` : 'ostatni dzień roboczy'}</option>`).join('');
        o('ld').hidden = dni.length < 2;
      };
      const licz = () => {
        const d = +i('d').value, w = najblizsza(d, dzis), ile = Math.round((Date.parse(w.przelew) - Date.parse(dzis)) / 864e5);
        o('werdykt').textContent = `${data(w.przelew, { weekday: 'long' })} – ${ile === 0 ? 'dziś' : ile === 1 ? 'jutro' : `za ${ile} dni`}`;
        o('opis').textContent = w.wczesniej ? `Wcześniej niż zwykle: ${data(w.termin)} to ${w.powod}. ZUS wypłaca wtedy pieniądze w ostatni dzień roboczy przed terminem.` : 'Najpóźniej w tym dniu pieniądze powinny być na koncie. Bank może je zaksięgować dzień wcześniej.';
        o('lista').innerHTML = rokWyplat(d).map((x) => `<li${x.przelew < dzis ? ' class="minal"' : ''}><b>${data(x.przelew, x.przelew.startsWith(String(ROK_WYPLAT)) ? {} : { year: 'numeric' })}</b> <span>${data(x.przelew, { weekday: 'long', day: undefined, month: undefined })}${x.wczesniej ? ` – wcześniej, ${data(x.termin)} to ${x.powod}` : ''}</span></li>`).join('');
      };
      i('s').addEventListener('change', () => { dniWyboru(); licz(); });
      i('d').addEventListener('change', licz);
      o('ics').addEventListener('click', () => {
        const s = i('s').value as R, d = +i('d').value, n = SWIADCZENIA[s].krotko;
        const lista = rokWyplat(d).filter((x) => x.przelew >= dzis).map((x) => ({ id: `wyplata-${s}-${d}-${x.termin}`, data: x.przelew, tytul: `${n} – przelew z ZUS`, opis: x.wczesniej ? `Wcześniej, bo ${data(x.termin)} to ${x.powod}.` : 'Stały termin wypłaty.', href: '/terminarz/wyplaty-swiadczen/' }));
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([ics(`${n} – terminy wypłat`, lista)], { type: 'text/calendar' }));
        a.download = 'terminy-wyplat-zus.ics';
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      });
      dniWyboru();
      licz();
    };
  },
  // Upadłość konsumencka: szacunek planu spłaty (art. 63, 342a, 491^9, 491^15, 491^16 Prawa upadłościowego – src/lib/upadlosc.ts)
  'upadlosc': async () => {
    const { planSplaty, SYNDYK_MIN } = await import('./upadlosc');
    return (el) => {
      const zc = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2, useGrouping: 'always' } as Intl.NumberFormatOptions) + ' zł';
      el.innerHTML = `<h3>Jak mógłby wyglądać Twój plan spłaty?</h3>
        <label>Dochód netto miesięcznie (pensja, emerytura, zlecenia)<input type="number" min="0" step="100" value="5200" data-i="doch"></label>
        <label>Osoby na utrzymaniu (bez Ciebie)<input type="number" min="0" max="10" step="1" value="1" data-i="os"></label>
        <label>Rozsądne koszty życia miesięcznie (czynsz, jedzenie, leki)<input type="number" min="0" step="100" value="3800" data-i="ko"></label>
        <label>Wszystkie długi razem<input type="number" min="0" step="1000" value="150000" data-i="dl"></label>
        <label>Majątek do sprzedaży bez mieszkania (auto, oszczędności)<input type="number" min="0" step="1000" value="0" data-i="mj"></label>
        <label>Wartość mieszkania lub domu, w którym mieszkasz (0 – brak)<input type="number" min="0" step="10000" value="0" data-i="mi"></label>
        <label data-p="cz">Czynsz najmu podobnego mieszkania w okolicy<input type="number" min="0" step="100" value="2200" data-i="cz"></label>
        <label class="przelacznik"><input type="checkbox" data-c="um"> Długi zaciągnięte celowo lub z rażącego niedbalstwa</label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const v = (k: string) => Math.max(0, +el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value || 0);
      const licz = () => {
        el.querySelector<HTMLElement>('[data-p="cz"]')!.style.display = v('mi') > 0 ? '' : 'none';
        const w = planSplaty({ dochod: v('doch'), osoby: v('os'), koszty: v('ko'), dlugi: v('dl'), majatek: v('mj'), mieszkanie: v('mi'), czynsz: v('cz'), umyslnie: el.querySelector<HTMLInputElement>('[data-c="um"]')!.checked });
        const wiersze: [string, string][] = [
          ['Zostaje na życie miesięcznie', zc(w.zostaje)],
          ['Minimum chronione ustawą (art. 63)', zc(w.chroniony)],
        ];
        if (w.dlaUpadlegoZMieszkania[1] > 0) wiersze.push(['Z ceny mieszkania na wynajem (12–24 mies.)', `${zc(w.dlaUpadlegoZMieszkania[0])} – ${zc(w.dlaUpadlegoZMieszkania[1])}`]);
        if (w.wariant === 'plan') {
          wiersze.push(['Rata planu (szacunek)', zc(w.rata)], ['Długość planu', `${w.miesiace} mies.`], ['Koszty postępowania (min.)', zc(SYNDYK_MIN)], ['Wierzyciele dostają', `${zc(w.splacone)} (${w.procent.toLocaleString('pl-PL')}%)`]);
        }
        wiersze.push(['Umorzone po zakończeniu', zc(w.umorzone)]);
        o('lista').innerHTML = wiersze.map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join('');
        o('werdykt').textContent = w.wariant === 'plan' ? `Plan na ${w.miesiace} mies., umorzone ok. ${zc(w.umorzone)}` : 'Prawdopodobnie umorzenie bez planu spłaty';
        o('opis').textContent = `${w.opis} To szacunek – ratę i długość planu ustala sąd.`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // Bon senioralny (ustawa z 11.06.2026, rozporządzenie Dz.U. 2026 poz. 1277): warunki, dochód z emerytury
  // (z 13. emeryturą w średniej), godziny i wartość pomocy (src/lib/bon-senioralny.ts)
  'bon-senioralny': async () => {
    const { bonSenioralny, progEmerytury, TRZYNASTKA } = await import('./bon-senioralny');
    return (el) => {
      const zc = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2, useGrouping: 'always' } as Intl.NumberFormatOptions) + ' zł';
      el.innerHTML = `<h3>Czy dostaniesz bon senioralny i ile godzin pomocy?</h3>
        <label>Wiek seniora<input type="number" min="50" max="110" step="1" value="78" data-i="wiek"></label>
        <label>Emerytura lub renta brutto miesięcznie<input type="number" min="0" step="50" value="${el.dataset.emerytura ?? 3000}" data-i="em"></label>
        <label>Inne dochody na rękę miesięcznie (praca, najem)<input type="number" min="0" step="50" value="0" data-i="inne"></label>
        <label>W 3 miesiącach przed wnioskiem była 13. emerytura<select data-s="tr"><option value="nie">nie</option><option value="tak">tak (kwiecień – wniosek w maju–lipcu)</option></select></label>
        <label>Senior nie radzi sobie samodzielnie z ubieraniem, posiłkami, higieną lub poruszaniem się<select data-s="pot"><option value="tak">tak</option><option value="nie">nie</option></select></label>
        <label>Jest ktoś z rodziny, kto może regularnie pomagać<select data-s="op"><option value="nie">nie</option><option value="tak">tak</option></select></label>
        <label>Senior korzysta z<select data-s="wyk">
          <option value="brak">żadnej z poniższych form</option><option value="wspierajace">świadczenia wspierającego</option>
          <option value="pielegnacyjne">świadczenia pielęgnacyjnego / zasiłku dla opiekuna (ustalonego na seniora)</option>
          <option value="dps">DPS, ZOL lub innej opieki całodobowej</option><option value="uslugi-program">usług opiekuńczych lub asystencji z programu rządowego</option>
          <option value="opieka-dzienna">domu dziennego pobytu</option>
        </select></label>
        <label>Stawka za godzinę ustalona przez wojewodę (maks. 48 zł)<input type="number" min="20" max="48" step="1" value="48" data-i="st"></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const v = (k: string) => Math.max(0, +el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value || 0);
      const s = (k: string) => el.querySelector<HTMLSelectElement>(`[data-s="${k}"]`)!.value;
      const licz = () => {
        const tr = s('tr') === 'tak' ? TRZYNASTKA : 0;
        const w = bonSenioralny({ wiek: v('wiek'), emerytura: v('em'), inne: v('inne'), dodatkowa: tr, potrzeby: s('pot') === 'tak', opiekun: s('op') === 'tak', wykluczenie: s('wyk') as never, stawka: v('st') || 48 });
        const wiersze: [string, string][] = w.warunki.map((x) => [x.nazwa, x.ok ? '✓' : '✗']);
        wiersze.push(['Średni dochód z 3 miesięcy', zc(w.dochod)]);
        wiersze.push([w.zapas >= 0 ? 'Zapas do kryterium' : 'Przekroczenie kryterium', zc(Math.abs(w.zapas))]);
        if (w.spelnia) {
          wiersze.push(['Maksymalnie godzin pomocy miesięcznie', `${w.maksGodzin} h (ok. ${Math.round(w.maksGodzin / 4.33)} h tygodniowo)`]);
          wiersze.push(['Wartość pomocy miesięcznie', zc(w.wartosc)]);
        }
        o('lista').innerHTML = wiersze.map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join('');
        if (w.spelnia) {
          o('werdykt').textContent = `Bon do ${zc(w.wartosc)} miesięcznie (${w.maksGodzin} h pomocy)`;
          o('opis').textContent = 'To górna granica – liczbę godzin gmina ustala według potrzeb. Senior nic nie płaci. Sprawdź w OPS, czy Twoja gmina realizuje program.';
        } else {
          o('werdykt').textContent = 'Warunki nie są spełnione';
          const dochodNie = !w.warunki[4].ok;
          o('opis').textContent = dochodNie
            ? `Przy samej emeryturze limit to ok. ${zc(Math.floor(progEmerytury(0, w.kryterium)))} brutto${tr ? `, a z 13. emeryturą w średniej – ok. ${zc(Math.floor(progEmerytury(tr, w.kryterium)))}. Złóż wniosek w miesiącu, gdy 3 poprzednie miesiące nie obejmują 13. emerytury.` : '.'}`
            : 'Sprawdź pozycje oznaczone ✗ – wszystkie warunki muszą być spełnione jednocześnie.';
        }
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // Dożywocie czy darowizna ze służebnością: koszty notarialne, sądowe, PCC/podatek od darowizny
  // Karta Dużej Rodziny: kto w rodzinie ją dostanie i ile można zaoszczędzić w rok
  'karta-duzej-rodziny': async () => {
    const { ktoDostanie, oszczednosci } = await import('./karta-duzej-rodziny');
    return (el) => {
      const pole = (n: string, k: string, val: number, max: number, step = 1) => `<label>${n}<input type="number" min="0" max="${max}" step="${step}" value="${val}" data-i="${k}"></label>`;
      el.innerHTML = `<h3>Kto dostanie kartę i ile zaoszczędzicie?</h3>
        ${pole('Dzieci do 18 lat', 'm', 2, 15)}
        ${pole('Dzieci 18–24 lata w szkole lub na studiach oraz dorosłe z orzeczeniem (stopień umiarkowany lub znaczny)', 'u', 1, 15)}
        ${pole('Pozostałe dorosłe dzieci', 'd', 0, 15)}
        ${pole('Bilety kolejowe rodziców w roku, cena bez zniżek (zł)', 'k', 1000, 100000, 100)}
        ${pole('Paliwo na miesiąc (litry)', 'p', 120, 5000, 10)}
        ${pole('Zakupy na miesiąc w sklepie z rabatem 5% (zł)', 'z', 600, 20000, 50)}
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const v = (k: string) => Math.max(0, +el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value || 0);
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const r = ktoDostanie({ do18: Math.floor(v('m')), uczaceLubOrzeczenie: Math.floor(v('u')), pozostale: Math.floor(v('d')) }), s = oszczednosci(v('k'), v('p'), v('z'));
        const w: [string, string][] = [['Karta dla rodziców', r.rodzice ? 'tak, na stałe' : 'nie'], ['Karta dla dzieci', r.dzieci ? `tak, liczba kart: ${r.dzieci}` : 'nie']];
        if (r.rodzice) w.push(['Pociągi', `${zl(Math.round(s.kolej))} rocznie`], ['Paliwo', `${zl(Math.round(s.paliwo))} rocznie`], ['Zakupy', `${zl(Math.round(s.sklep))} rocznie`]);
        o('lista').innerHTML = w.map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join('');
        o('werdykt').textContent = r.rodzice ? `Oszczędność: ok. ${zl(Math.round(s.razem))} rocznie` : 'Karta nie przysługuje: potrzebne jest łącznie troje dzieci';
        o('opis').textContent = !r.rodzice ? 'Liczą się także dzieci małżonka oraz dzieci w pieczy zastępczej.'
          : `${r.dzieci ? '' : 'Dzieci nie dostaną karty, bo warunki spełnia mniej niż troje z nich. Karta przysługuje wam, rodzicom. '}Liczymy 37% na bilety, 8 gr na litrze i 5% w sklepie. Warunek: sąd nie pozbawił rodzica władzy rodzicielskiej.`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // emerytura rolnicza z KRUS: kwota z lat składek, dodatek w ZUS poniżej 25 lat i projekt z druku 3497
  'emerytura-krus': async () => {
    const { obliczKrus, projekt3497, zwiekszenieZus } = await import('./emerytura-krus');
    const { nettoEmerytury, MINIMALNA } = await import('./emerytura');
    return (el) => {
      const zc = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' } as Intl.NumberFormatOptions) + ' zł';
      const lat = (n: number) => { const c = Math.floor(n); return `${n.toLocaleString('pl-PL')} ${n % 1 ? 'roku' : c === 1 ? 'rok' : c % 10 >= 2 && c % 10 <= 4 && (c % 100 < 12 || c % 100 > 14) ? 'lata' : 'lat'}`; };
      el.innerHTML = `<h3>Ile dostaniesz z KRUS?</h3>
        <label>Lata z opłaconymi składkami rolniczymi<input type="number" min="0" max="55" step="1" value="25" data-i="s"></label>
        <label>Praca w gospodarstwie przed 1983 r. bez składek (lata)<input type="number" min="0" max="20" step="1" value="0" data-i="b"></label>
        <label>Emerytura z ZUS brutto (0, jeśli jej nie masz)<input type="number" min="0" step="100" value="0" data-i="z"></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const v = (k: string, m: number) => Math.min(m, Math.max(0, +el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value || 0));
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const s = v('s', 55), b = v('b', 20), z = v('z', 1e6), r = obliczKrus(s, b, z), w: [string, string][] = [];
        w.push(['Staż do emerytury z KRUS', `${lat(r.staz)} z 25`]);
        if (r.prawo) w.push(['Emerytura z KRUS brutto', zc(r.krus)]); else w.push(['Dodatek w ZUS za lata w KRUS', zc(zwiekszenieZus(s))]);
        if (z) w.push(['Emerytura z ZUS brutto', zc(z)], ['Razem brutto', zc(r.razem)]);
        const p = r.prawo ? 0 : projekt3497(s);
        if (p) w.push(['Emerytura z KRUS według projektu', zc(p)]);
        o('lista').innerHTML = w.map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join('');
        if (r.prawo) {
          o('werdykt').textContent = z ? `Dwie emerytury: razem ${zc(r.razem)} brutto` : `${zc(r.krus)} brutto, ok. ${zl(Math.round(nettoEmerytury(r.krus)))} na rękę`;
          o('opis').textContent = `${r.podwyzszona ? 'KRUS podnosi kwotę do najniższej emerytury. ' : ''}${r.rokDluzej ? `Kolejny rok składek podniesie emeryturę o ${zc(r.rokDluzej)} miesięcznie.` : 'Kolejny rok składek nie podniesie tej kwoty.'} Warunek: 60 lat (kobieta) lub 65 lat (mężczyzna) i rocznik 1949 lub młodszy.`;
        } else {
          o('werdykt').textContent = `Do emerytury z KRUS brakuje: ${lat(r.brakuje)}`;
          o('opis').textContent = `${z && r.razem < MINIMALNA ? `Przy stażu 20 lat (kobieta) lub 25 lat (mężczyzna) ZUS podniesie sumę do ${zc(MINIMALNA)}. ` : ''}Zanim złożysz wniosek w ZUS, sprawdź, czy da się uzupełnić brakujące lata. Przyznana emerytura z ZUS kończy ubezpieczenie emerytalne w KRUS.${p ? ' Projekt to druk sejmowy nr 3497, jeszcze nieuchwalony.' : ''}`;
        }
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // świadectwo pracy – terminy wydania i sprostowania oraz górna granica odszkodowania (art. 97 i 99 KP)
  'swiadectwo-pracy': async () => {
    const { odszkodowanie, terminSprostowania, terminWysylki } = await import('./swiadectwo-pracy');
    return (el) => {
      el.innerHTML = `<h3>Do kiedy świadectwo, sprostowanie i ile odszkodowania?</h3>
        <label>Ostatni dzień umowy<input type="date" value="2026-12-31" data-i="k"></label>
        <label>Dzień otrzymania świadectwa<input type="date" value="2027-01-04" data-i="o"></label>
        <label>Pensja brutto<input type="number" min="0" step="100" value="7000" data-i="p"></label>
        <label>Tygodnie bez pracy przez brak lub błąd świadectwa<input type="number" min="0" max="52" step="1" value="0" data-i="t"></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const d = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
      const ok = (s: string) => /^20\d\d-\d\d-\d\d$/.test(s);
      const licz = () => {
        const k = i('k'), od = i('o');
        if (!ok(k)) { o('lista').innerHTML = ''; o('werdykt').textContent = 'Podaj ostatni dzień umowy'; o('opis').textContent = ''; return; }
        const wys = terminWysylki(k), zle = ok(od) && od < k;
        const w: [string, string][] = [['Pracodawca wydaje świadectwo', d(k)], ['Wysyłka, gdy wręczyć się nie da', `do ${d(wys)}`]];
        if (ok(od) && !zle) w.push(['Wniosek o sprostowanie', `do ${d(terminSprostowania(od))}`]);
        o('lista').innerHTML = w.map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join('');
        const t = Math.max(0, +i('t') || 0), r = odszkodowanie(+i('p') || 0, t, +k.slice(0, 4));
        o('werdykt').textContent = zle ? 'Sprawdź daty: świadectwo jest wcześniejsze niż koniec umowy' : t ? `Odszkodowanie: do ${zl(r.kwota)} brutto` : ok(od) ? `Na wniosek o sprostowanie masz czas do ${d(terminSprostowania(od))}` : 'Świadectwa nadal nie ma? Wyślij wezwanie';
        o('opis').textContent = t ? `Liczymy ${r.uznane} tyg. po ${r.zaDzien.toLocaleString('pl-PL', { minimumFractionDigits: 2 })} zł za dzień roboczy, przy stałej pensji na pełny etat.${t > 6 ? ' Limit to 6 tygodni.' : ''} Musisz wykazać, że brak pracy wynikał ze świadectwa.` : 'Koniec terminu w sobotę, niedzielę lub święto przesuwa się na najbliższy dzień roboczy.';
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // ulga mieszkaniowa: co się liczy, ile brakuje do zera, termin i odsetki po terminie
  'ulga-wydatki': async () => {
    const { obliczUlge, odsetkiPoTerminie } = await import('./ulga-mieszkaniowa');
    return (el) => {
      // lata, dla których termin 3 lat jeszcze trwa
      const lata = [2023, 2024, 2025, 2026, 2027].filter((r) => r + 3 >= new Date().getFullYear());
      const pole = (n: string, k: string, v: number) => `<label>${n}<input type="number" min="0" step="1000" value="${v}" data-i="${k}"></label>`;
      el.innerHTML = `<h3>Ile jeszcze wydać, żeby nie płacić podatku?</h3>
        <label>Rok sprzedaży<select data-s="rok">${lata.map((r) => `<option value="${r}"${r === 2026 ? ' selected' : ''}>${r}</option>`).join('')}</select></label>
        ${pole('Cena sprzedaży po kosztach pośrednika', 'c', 500000)}
        ${pole('Cena zakupu z kosztami i remontami', 'k', 380000)}
        ${pole('Nowe mieszkanie, dom lub działka budowlana', 'z', 200000)}
        ${pole('Spłata kredytu zaciągniętego przed sprzedażą', 'kr', 0)}
        ${pole('Budowa, remont, zabudowa kuchenna i duże AGD', 'r', 50000)}
        ${pole('Meble wolnostojące, telewizor, małe AGD', 'n', 0)}
        <div class="wz-slupki" data-o="w"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const v = (k: string) => Math.max(0, +el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value || 0);
      const licz = () => {
        const rok = +el.querySelector<HTMLSelectElement>('[data-s="rok"]')!.value;
        const r = obliczUlge({ przychod: v('c'), koszty: v('k'), zakup: v('z'), kredyt: v('kr'), remont: v('r'), nieuznane: v('n') });
        const max = Math.max(r.podatekBezUlgi, 1);
        o('w').innerHTML = ([['bez ulgi', r.podatekBezUlgi, 1], ['po Twoich wydatkach', r.podatek, 0]] as [string, number, number][]).map(([t, x, q]) => `<div class="ws-wiersz"><span class="ws-et">${t}</span><span class="ws-pasek"><i style="--w:${((x / max) * 100).toFixed(1)}%;--k:var(--w${q})"></i></span><b>${zl(x)}</b></div>`).join('');
        const nie = r.nieuznane ? ` Kwota ${zl(r.nieuznane)} na wyposażenie wolnostojące się nie liczy.` : '';
        if (!r.dochod) { o('werdykt').textContent = 'Brak zysku - podatek 0 zł'; o('opis').textContent = 'Ulga nie jest potrzebna, ale PIT-39 trzeba złożyć.'; return; }
        if (!r.brak) { o('werdykt').textContent = 'Podatek: 0 zł'; o('opis').textContent = `Cała cena sprzedaży poszła na cele mieszkaniowe.${nie}`; return; }
        const po = odsetkiPoTerminie(r.podatek, rok, `${rok + 4}-01-31`);
        o('werdykt').textContent = `Do zera brakuje ${zl(r.brak)}`;
        o('opis').textContent = `Tyle wydaj na cele mieszkaniowe do 31 grudnia ${rok + 3} r. Bez tego podatek wyniesie ${zl(r.podatek)}.${nie} Jeśli wpiszesz pełne zwolnienie i nie zdążysz, przy zapłacie 31 stycznia ${rok + 4} r. dojdzie około ${zl(po)} odsetek (przy obecnej stawce).`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // darowizna mieszkania – pełny koszt zależnie od obdarowanego i PIT przy sprzedaży
  'darowizna-mieszkania': async () => {
    const { kosztDarowizny, pitPrzySprzedazy } = await import('./darowizna-mieszkania');
    return (el) => {
      const zc = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2, useGrouping: 'always' } as Intl.NumberFormatOptions) + ' zł';
      const rok = Math.max(2027, new Date().getFullYear());
      el.innerHTML = `<h3>Ile będzie kosztować darowizna mieszkania?</h3>
        <label>Wartość rynkowa mieszkania<input type="number" min="0" step="10000" value="500000" data-i="w"></label>
        <label>Kto dostaje mieszkanie<select data-s="kto">
          <option value="najblizsi">dziecko, wnuk, rodzic, rodzeństwo, małżonek</option><option value="para">dziecko z małżonkiem po połowie</option>
          <option value="ziec">zięć, synowa, teściowie</option><option value="dalsza">siostrzeniec, bratanek, ciotka (II grupa)</option><option value="obcy">partner bez ślubu, osoba obca</option>
        </select></label>
        <label>Kto daruje<select data-s="n"><option value="1">jedna osoba</option><option value="2">dwoje współwłaścicieli, np. oboje rodzice</option></select></label>
        <label data-p="ulga">Obdarowani spełniają warunki ulgi do 110 m²<select data-s="ulga"><option value="nie">nie lub nie wiem</option><option value="tak">tak</option></select></label>
        <label data-p="m2">Powierzchnia użytkowa (m²)<input type="number" min="1" max="1000" step="1" value="60" data-i="m2"></label>
        <label>Kredyt przejmowany przez obdarowanego<input type="number" min="0" step="10000" value="0" data-i="d"></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const p = (k: string) => el.querySelector<HTMLElement>(`[data-p="${k}"]`)!;
      const v = (k: string) => Math.max(0, +el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value || 0);
      const s = (k: string) => el.querySelector<HTMLSelectElement>(`[data-s="${k}"]`)!.value;
      const licz = () => {
        const kto = s('kto') as 'najblizsi' | 'para' | 'ziec' | 'dalsza' | 'obcy';
        const grupaI = kto !== 'dalsza' && kto !== 'obcy', ulga = grupaI && s('ulga') === 'tak';
        p('ulga').style.display = grupaI ? '' : 'none';
        p('m2').style.display = ulga && kto !== 'najblizsi' ? '' : 'none';
        const w = v('w'), r = kosztDarowizny({ wartosc: w, kto, darczyncy: +s('n'), ulga, powierzchnia: v('m2'), dlug: v('d') });
        const wiersze: [string, string][] = [[`Notariusz z VAT${r.polowaTaksy ? ' (połowa taksy)' : ''}`, zc(r.notariusz)], ['Wpis do księgi wieczystej', zc(r.sad)], ['Podatek od darowizny', kto === 'najblizsi' ? '0 zł – zwolnienie' : zc(r.podatek)]];
        if (r.pcc) wiersze.push(['PCC 2% od przejętego kredytu', zc(r.pcc)]);
        o('lista').innerHTML = wiersze.map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join('');
        o('werdykt').textContent = `Razem najwyżej ${zc(r.razem)}`;
        const pit = pitPrzySprzedazy(w, rok, rok + 2, r.podatek);
        o('opis').textContent = `Maksymalna taksa, 3 wypisy i wniosek do księgi wieczystej. Sprzedaż za tę samą kwotę przed 1 stycznia ${pit.rokBezPodatku} r. (darowizna w ${rok} r.) to do ${zc(pit.podatek)} PIT, jeśli nie skorzystasz z ulgi mieszkaniowej.${ulga ? ' Ulga do 110 m² wymaga mieszkania w lokalu z meldunkiem i niesprzedawania go przez 5 lat.' : ''}`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // i zachowek dla pozostałych dzieci (src/lib/dozywocie.ts)
  'dozywocie': async () => {
    const { porownaj } = await import('./dozywocie');
    return (el) => {
      const zc = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2, useGrouping: 'always' } as Intl.NumberFormatOptions) + ' zł';
      el.innerHTML = `<h3>Dożywocie czy darowizna – ile zapłacisz i jaki zachowek?</h3>
        <label>Wartość rynkowa nieruchomości<input type="number" min="0" step="10000" value="${el.dataset.wartosc ?? 500000}" data-i="w"></label>
        <label>Kto przejmuje nieruchomość<select data-s="kto">
          <option value="dziecko">dziecko</option><option value="wnuk">wnuk lub inna osoba z najbliższej rodziny</option>
          <option value="ziec">zięć, synowa (I grupa)</option><option value="dalsza">siostrzeniec, bratanek (II grupa)</option><option value="obcy">osoba obca (III grupa)</option>
        </select></label>
        <label>Darowizna ze służebnością mieszkania dla rodzica<select data-s="sl"><option value="tak">tak</option><option value="nie">nie – sama darowizna</option></select></label>
        <label>Liczba dzieci rodzica (łącznie z obdarowanym, jeśli to dziecko)<input type="number" min="0" max="15" step="1" value="2" data-i="dz"></label>
        <label>Małżonek rodzica żyje<select data-s="m"><option value="nie">nie</option><option value="tak">tak</option></select></label>
        <label data-p="lata">Ile lat rodzic może korzystać ze służebności (szacunek)<input type="number" min="0" max="40" step="1" value="10" data-i="lata"></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const v = (k: string) => Math.max(0, +el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value || 0);
      const s = (k: string) => el.querySelector<HTMLSelectElement>(`[data-s="${k}"]`)!.value;
      const licz = () => {
        const sl = s('sl') === 'tak';
        el.querySelector<HTMLElement>('[data-p="lata"]')!.style.display = sl ? '' : 'none';
        const kto = s('kto') as 'dziecko' | 'wnuk' | 'ziec' | 'dalsza' | 'obcy';
        const w = porownaj({ wartosc: v('w'), kto, sluzebnosc: sl, dzieci: v('dz'), malzonek: s('m') === 'tak', lataSluzebnosci: v('lata') });
        const d = w.darowizna, z = w.dozywocie;
        const wiersze: [string, string][] = [
          ['Darowizna: notariusz z VAT + sąd', zc(d.notariusz + d.sad)],
          ['Darowizna: podatek od darowizny', d.podatek ? zc(d.podatek) : '0 zł – zwolnienie'],
        ];
        if (d.podatekDarczyncy) wiersze.push(['Darowizna: podatek rodzica od służebności', zc(d.podatekDarczyncy)]);
        wiersze.push(['Darowizna razem', zc(d.razem)]);
        wiersze.push(['Dożywocie: notariusz z VAT + sąd', zc(z.notariusz + z.sad)]);
        wiersze.push(['Dożywocie: PCC 2%', zc(z.podatek)]);
        wiersze.push(['Dożywocie razem', zc(z.razem)]);
        if (w.uprawnieniDzieci) wiersze.push([w.uprawnieniDzieci === 1 ? 'Zachowek z darowizny dla pozostałego dziecka' : `Zachowek z darowizny dla każdego z ${w.uprawnieniDzieci} pozostałych dzieci`, zc(w.zachowekDziecka)]);
        if (w.zachowekMalzonka) wiersze.push(['Zachowek z darowizny dla małżonka', zc(w.zachowekMalzonka)]);
        o('lista').innerHTML = wiersze.map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join('');
        const roznica = Math.abs(z.razem - d.razem);
        o('werdykt').textContent = d.razem <= z.razem ? `Darowizna taniej o ${zc(roznica)}` : `Dożywocie taniej o ${zc(roznica)}`;
        const zach = w.uprawnieniDzieci || w.zachowekMalzonka
          ? ` Przy darowiźnie rodzina może jednak żądać zachowku (liczymy, gdy rodzic nie zostawi innego majątku)${w.limit10lat ? ' – tylko jeśli umrze w ciągu 10 lat od darowizny' : ''}. Dożywocia nie dolicza się do spadku.`
          : '';
        o('opis').textContent = `Maksymalna taksa, 3 wypisy, wniosek i wpisy w księdze wieczystej.${sl ? ` Służebność wyceniona na ${zc(w.wartoscSluzebnosci)} (4% × 10 lat).` : ''}${zach}`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // Kosiniakowe (świadczenie rodzicielskie, art. 17c ustawy o świadczeniach rodzinnych): okres, kwoty miesięczne,
  // termin 3 miesięcy na wniosek i kwota tracona przy spóźnieniu (src/lib/swiadczenie-rodzicielskie.ts)
  'kosiniakowe': async () => {
    const { swiadczenieRodzicielskie } = await import('./swiadczenie-rodzicielskie');
    return (el) => {
      const zc = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2, useGrouping: 'always' } as Intl.NumberFormatOptions) + ' zł';
      const data = (s: string) => s.split('-').reverse().join('.');
      const dzis = new Date().toISOString().slice(0, 10);
      el.innerHTML = `<h3>Ile dostaniesz kosiniakowego?</h3>
        <label>Data porodu (planowana albo faktyczna)<input type="date" value="${el.dataset.porod ?? dzis}" data-i="porod"></label>
        <label>Liczba dzieci z jednego porodu<select data-s="dzieci">
          <option value="1">jedno</option><option value="2">bliźnięta</option><option value="3">trojaczki</option><option value="4">czworaczki</option><option value="5">pięcioro i więcej</option>
        </select></label>
        <label>Twoja sytuacja przy porodzie<select data-s="syt">
          <option value="brak">bez chorobowego (studia, dzieło, brak pracy)</option>
          <option value="bezrobotna">z zasiłkiem dla bezrobotnych</option>
          <option value="chorobowe">etat lub firma z chorobowym</option>
        </select></label>
        <label data-p="zas">Zasiłek dla bezrobotnych na rękę (miesięcznie)<input type="number" min="0" step="10" value="0" data-i="zas"></label>
        <label>Tygodnie wcześniaka w szpitalu (wydłużają okres)<input type="number" min="0" max="15" step="1" value="0" data-i="wyd"></label>
        <label>Kiedy złożysz wniosek (puste = w terminie)<input type="date" value="" data-i="wniosek"></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const i = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!;
      const s = (k: string) => el.querySelector<HTMLSelectElement>(`[data-s="${k}"]`)!.value;
      const licz = () => {
        const syt = s('syt');
        el.querySelector<HTMLElement>('[data-p="zas"]')!.style.display = syt === 'bezrobotna' ? '' : 'none';
        const porod = i('porod').value || dzis;
        if (syt === 'chorobowe') {
          o('lista').innerHTML = '';
          o('werdykt').textContent = 'Kosiniakowe Ci nie przysługuje';
          o('opis').textContent = 'Świadczenie rodzicielskie nie przysługuje, gdy któreś z rodziców pobiera zasiłek macierzyński (art. 17c ust. 9 pkt 1). Zasiłek macierzyński jest zwykle wyższy – minimum to 1000 zł, tyle samo co kosiniakowe. Policz go w kalkulatorze urlopu macierzyńskiego.';
          return;
        }
        const w = swiadczenieRodzicielskie({
          porod, dzieci: +s('dzieci'), wydluzenie: Math.min(15, Math.max(0, +i('wyd').value || 0)),
          wniosek: i('wniosek').value || undefined, zasilekBezrobotny: syt === 'bezrobotna' ? Math.max(0, +i('zas').value || 0) : 0,
        });
        const wiersze: [string, string][] = [
          ['Okres wypłaty', `${data(w.od)} – ${data(w.do)} (${w.tygodnie} tyg.)`],
          ['Wniosek złóż do', data(w.termin)],
          ['Kwota za pełny miesiąc', zc(w.kwotaMiesieczna)],
          [`Pierwszy miesiąc (${w.miesiace[0].dni} dni)`, zc(w.miesiace[0].kwota)],
          ['Razem do wypłaty', zc(w.suma)],
        ];
        if (w.utracone > 0) wiersze.push(['Przepada przez spóźniony wniosek', zc(w.utracone)]);
        o('lista').innerHTML = wiersze.map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join('');
        o('werdykt').textContent = w.kwotaMiesieczna > 0 ? `Dostaniesz łącznie ${zc(w.suma)}` : 'Zasiłek dla bezrobotnych jest wyższy niż 1000 zł – dopłaty nie będzie';
        o('opis').textContent = [
          w.wTerminie ? `Złóż wniosek w gminie albo przez internet (emp@tia, ePUAP) do ${data(w.termin)} – wtedy świadczenie przysługuje od dnia porodu.` : `Wniosek po ${data(w.termin)} daje świadczenie dopiero od miesiąca złożenia – tracisz ${zc(w.utracone)}.`,
          syt === 'bezrobotna' ? 'Przy zasiłku dla bezrobotnych dostajesz różnicę do 1000 zł (art. 17c ust. 6).' : '',
          'Świadczenie jest zwolnione z PIT i nie podlega egzekucji komorniczej.',
        ].filter(Boolean).join(' ');
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // Intercyza: co dostaje każde z małżonków przy wspólności, rozdzielności i rozdzielności z wyrównaniem dorobków
  // (art. 31, 43, 51, 51³–51⁴ KRO), koszt u notariusza (§ 8 pkt 2 taksy – 400 zł + wypisy § 12 + VAT)
  // i utracona korzyść ze wspólnego PIT (art. 6 ust. 2 PIT – wymaga wspólności przez cały rok).
  'intercyza': async () => {
    const [{ kosztWypisu, VAT }, { obliczWspolne }] = await Promise.all([import('./koszty-mieszkania'), import('./wspolne-rozliczenie')]);
    return (el) => {
      const zc = (n: number) => Math.round(n).toLocaleString('pl-PL', { useGrouping: 'always' } as Intl.NumberFormatOptions) + ' zł';
      el.innerHTML = `<h3>Wspólność czy rozdzielność – co się zmieni?</h3>
        <label>Ile Ty odłożysz w trakcie małżeństwa (mieszkanie, oszczędności, firma)<input type="number" min="0" step="10000" value="${el.dataset.ty ?? 400000}" data-i="a"></label>
        <label>Ile odłoży małżonek<input type="number" min="0" step="10000" value="${el.dataset.malzonek ?? 100000}" data-i="b"></label>
        <label>Twój roczny dochód do opodatkowania<input type="number" min="0" step="1000" value="${el.dataset.dochod ?? 150000}" data-i="da"></label>
        <label>Roczny dochód małżonka<input type="number" min="0" step="1000" value="${el.dataset.dochodm ?? 40000}" data-i="db"></label>
        <label>Kiedy podpisujecie<select data-s="kiedy">
          <option value="przed">przed ślubem</option>
          <option value="po">po ślubie – bez podziału majątku</option>
          <option value="podzial">po ślubie – razem z podziałem majątku</option>
        </select></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const v = (k: string) => Math.max(0, +el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value || 0);
      const licz = () => {
        const A = v('a'), B = v('b'), da = v('da'), db = v('db');
        const kiedy = el.querySelector<HTMLSelectElement>('[data-s="kiedy"]')!.value;
        const wspolnosc = (A + B) / 2;
        const notariusz = (400 + 2 * kosztWypisu(4)) * (1 + VAT);
        const pit = obliczWspolne({ rok: 2026, tryb: 'malzonkowie', a: { przychod: da }, b: { przychod: db } }).oszczednosc;
        const wiersze: [string, string][] = [
          ['Wspólność: przy rozwodzie każde dostaje połowę', zc(wspolnosc)],
          ['Rozdzielność: zostaje przy Tobie to, co odłożysz', zc(A)],
          [A >= B ? 'Z wyrównaniem dorobków: oddajesz małżonkowi' : 'Z wyrównaniem dorobków: dostajesz od małżonka', zc(Math.abs(A - B) / 2)],
          ['Notariusz: maks. taksa 400 zł + 2 wypisy + VAT', zc(notariusz)],
          ['Wspólny PIT, który tracicie co roku', pit > 0 ? zc(pit) : '0 zł'],
        ];
        o('lista').innerHTML = wiersze.map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join('');
        const roznica = A - wspolnosc;
        o('werdykt').textContent = roznica > 0
          ? `Rozdzielność zostawia przy Tobie ${zc(roznica)} więcej`
          : roznica < 0 ? `Przy rozdzielności tracisz ${zc(-roznica)} względem wspólności` : 'Przy równych dorobkach ustrój nie zmienia podziału';
        const opis = [
          pit > 0 ? `Koszt rozdzielności to nie tylko ${zc(notariusz)} u notariusza – co roku tracicie też ${zc(pit)} korzyści ze wspólnego rozliczenia PIT.` : 'Przy takich dochodach wspólne rozliczenie PIT nic wam nie daje, więc rozdzielność nie kosztuje podatkowo.',
          kiedy === 'podzial' ? 'Jeśli przy okazji dzielicie majątek wspólny, notariusz doliczy taksę od wartości dzielonego majątku – policzysz ją w kalkulatorze taksy notarialnej.' : '',
          kiedy !== 'przed' ? 'Umowa działa od dnia podpisania: nie chroni przed długami (w tym podatkami i składkami ZUS) zaciągniętymi wcześniej.' : '',
        ];
        o('opis').textContent = opis.filter(Boolean).join(' ');
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // Podział majątku po rozwodzie: spłata (bez odliczania kredytu – SN III CZP 21/18 – i przy umownym odliczeniu), koszt sąd vs notariusz
  'podzial-majatku': async () => {
    const { taksaPelna, VAT, WNIOSEK_KW } = await import('./koszty-mieszkania');
    return (el) => {
      const zc = (n: number) => Math.round(n).toLocaleString('pl-PL', { useGrouping: 'always' } as Intl.NumberFormatOptions) + ' zł';
      el.innerHTML = `<h3>Ile wyniesie spłata przy podziale majątku?</h3>
        <label>Wartość rynkowa mieszkania<input type="number" min="0" step="1000" value="${el.dataset.mieszkanie ?? 600000}" data-i="m"></label>
        <label>Kredyt do spłaty<input type="number" min="0" step="1000" value="${el.dataset.kredyt ?? 250000}" data-i="k"></label>
        <label>Inne składniki, które zostają u Ciebie (auto, konto)<input type="number" min="0" step="1000" value="40000" data-i="a"></label>
        <label>Inne składniki, które zostają u byłego małżonka<input type="number" min="0" step="1000" value="20000" data-i="b"></label>
        <label>Twój nakład z majątku osobistego (np. darowizna od rodziców na wkład własny)<input type="number" min="0" step="1000" value="0" data-i="n"></label>
        <label>Kto bierze mieszkanie<select data-s="kto">
          <option value="ja">ja</option>
          <option value="on">były małżonek</option>
          <option value="sprzedaz">sprzedajemy</option>
        </select></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const v = (k: string) => Math.max(0, +el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value || 0);
      const licz = () => {
        const M = v('m'), K = Math.min(v('k'), M), a = v('a'), b = v('b'), N = v('n');
        const kto = el.querySelector<HTMLSelectElement>('[data-s="kto"]')!.value;
        const W = M + a + b;
        const twoje = (w: number) => Math.max(0, w - N) / 2 + Math.min(N, w); // udział po zwrocie nakładu (art. 45 KRO)
        const U = twoje(W), Unetto = twoje(W - K);
        const masz = kto === 'ja' ? M + a : a;
        const splata = U - masz, splataNetto = Unetto - (kto === 'ja' ? M - K + a : a);
        const z = (x: number) => (x >= 0 ? `dostajesz ${zc(x)}` : `płacisz ${zc(-x)}`);
        const notariusz = (taksaPelna(W, true) + WNIOSEK_KW) * (1 + VAT) + 200;
        const wiersze: [string, string][] = [
          ['Majątek do podziału (bez odliczania kredytu)', zc(W)],
          ['Twój udział z rozliczeniem nakładu', zc(U)],
        ];
        if (kto === 'sprzedaz') {
          wiersze.push(['Z ceny mieszkania po spłacie kredytu', zc(U - a - K / 2)]);
        } else {
          wiersze.push(['Spłata wg sądu – kredyt nie obniża wartości', z(splata)]);
          wiersze.push(['Spłata, gdy umownie odliczacie kredyt', z(splataNetto)]);
        }
        wiersze.push(['Sąd – opłata (zgodny / sporny wniosek)', '300 / 1000 zł']);
        wiersze.push(['Notariusz – maks. taksa + KW + VAT + wpis', zc(notariusz)]);
        o('lista').innerHTML = wiersze.map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join('');
        if (kto === 'sprzedaz') {
          o('werdykt').textContent = `Do Ciebie trafi ok. ${zc(Math.max(0, U - a - K / 2))}`;
          o('opis').textContent = 'Kredyt spłaca się z ceny sprzedaży, resztę dzielicie według udziałów, z uwzględnieniem tego, co już każde ma i zwrotu nakładów. Bez wydatków na sprzedaż i ewentualnego PIT.';
        } else {
          o('werdykt').textContent = splata >= 0 ? `Dostajesz ${zc(splata)} spłaty` : `Płacisz ${zc(-splata)} spłaty`;
          o('opis').textContent = `Sąd liczy wartość mieszkania bez odejmowania kredytu (uchwała 7 sędziów SN, III CZP 21/18) – ale oboje nadal odpowiadacie wobec banku, dopóki ten nie zwolni jednego z was. Jeśli osoba z mieszkaniem przejmuje kredyt, a bank zwalnia drugą, w umowie zwykle odlicza się dług – wtedy spłata wynosi ${zc(Math.abs(splataNetto))}.`;
        }
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // Alimenty na pełnoletnie dziecko: obowiązek, PIT, fundusz, ulga na dzieci, koszt pozwu o uchylenie
  'alimenty-pelnoletnie': async () => {
    const { oplataSadowa } = await import('./oplata-sadowa');
    return (el) => {
      const zc = (n: number) => Math.round(n).toLocaleString('pl-PL', { useGrouping: 'always' } as Intl.NumberFormatOptions) + ' zł';
      el.innerHTML = `<h3>Co z alimentami na dorosłe dziecko?</h3>
        <label>Wiek dziecka <output data-o="w"></output><input type="range" min="18" max="35" step="1" value="${el.dataset.wiek ?? 20}" data-i="w"></label>
        <label>Alimenty miesięcznie <output data-o="k"></output><input type="range" min="200" max="4000" step="50" value="${el.dataset.kwota ?? 1000}" data-i="k"></label>
        <label>Co robi dziecko<select data-s="s">
          <option value="nauka">uczy się (szkoła, studia) i zalicza</option>
          <option value="praca">pracuje i zarabia</option>
          <option value="nic">nie uczy się i nie pracuje</option>
          <option value="niepelnosprawne">niepełnosprawne, nie może pracować</option>
        </select></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const v = (k: string) => +el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value;
      const licz = () => {
        const w = v('w'), k = v('k');
        const s = el.querySelector<HTMLSelectElement>('[data-s="s"]')!.value;
        o('w').textContent = `${w} lat`; o('k').textContent = zc(k);
        const np = s === 'niepelnosprawne', nauka = s === 'nauka';
        const pit = w < 25 || np ? 'zwolnione w całości' : k > 700 ? `zwolnione 700 zł, ${zc(k - 700)} do PIT-36` : 'zwolnione (z wyroku lub ugody)';
        const fundusz = np ? 'tak, bez limitu wieku (znaczny stopień)' : nauka && w < 25 ? 'tak, do 25 lat w czasie nauki' : 'nie';
        const ulga = np ? 'tak, przy zasiłku pielęgnacyjnym lub rencie socjalnej' : nauka && w < 25 ? 'tak, jeśli dochód dziecka ≤ 23 741,88 zł' : 'nie';
        const wps = k * 12;
        o('lista').innerHTML = ([
          ['Podatek od alimentów (u dziecka)', pit],
          ['Fundusz alimentacyjny przy bezskutecznej egzekucji', fundusz],
          ['Ulga na dzieci w PIT rodzica', ulga],
          ['Pozew o alimenty – opłata dla dziecka', '0 zł'],
          ['Pozew rodzica o uchylenie – WPS (kwota × 12)', zc(wps)],
          ['Opłata od pozwu o uchylenie', zc(oplataSadowa(wps).oplata)],
        ] as [string, string][]).map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join('');
        const werdykt: Record<string, [string, string]> = {
          nauka: ['Obowiązek zwykle trwa', 'Dopóki dziecko uczy się z postępami i realnie zmierza do samodzielności. Powtarzanie lat, częste zmiany kierunku czy „wieczne studia” osłabiają jego pozycję.'],
          praca: ['Obowiązek może wygasnąć lub zmaleć', 'Liczy się, czy zarobki pozwalają na samodzielne utrzymanie. Praca dorywcza przy studiach zwykle nie kończy alimentów, stały etat – często tak.'],
          nic: ['Rodzic może żądać uchylenia', 'Gdy dorosłe dziecko nie stara się usamodzielnić, rodzic może uchylić się od alimentów (art. 133 § 3 KRO) – ale tylko przez sąd, nie przestając płacić na własną rękę.'],
          niepelnosprawne: ['Obowiązek może trwać bez końca', 'Rodzice płacą, dopóki dziecko nie jest w stanie utrzymać się samodzielnie – przy trwałej niezdolności do pracy nawet przez całe życie, w granicach swoich możliwości.'],
        };
        o('werdykt').textContent = werdykt[s][0];
        o('opis').textContent = werdykt[s][1] + ' Wynik to orientacja, nie ocena konkretnej sprawy.';
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // PIT-36L pole po polu: KPiR → pozycje 28–146 zeznania na podatku liniowym
  'pit-36l-pola': async () => {
    const { pit36l } = await import('./pit36l');
    return (el) => {
      const zg = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' } as Intl.NumberFormatOptions) + ' zł';
      const zc = (n: number) => n.toLocaleString('pl-PL', { useGrouping: 'always' } as Intl.NumberFormatOptions) + ' zł';
      el.innerHTML = `<h3>Co wpisać w PIT-36L za 2026 rok?</h3>
        <label>Przychód z KPiR za 2026 r.<input type="number" min="0" step="0.01" value="240000" data-i="p"></label>
        <label>Koszty z KPiR<input type="number" min="0" step="0.01" value="40000" data-i="k"></label>
        <label>Składki społeczne zapłacone w 2026 r.<input type="number" min="0" step="0.01" value="20000" data-i="sp"></label>
        <label>Składka zdrowotna zapłacona w 2026 r. (poza kosztami)<input type="number" min="0" step="0.01" value="8820" data-i="zd"></label>
        <label>Zdrowotna wpisana w koszty w ciągu roku<input type="number" min="0" step="0.01" value="0" data-i="zk"></label>
        <label>Strata z lat ubiegłych do odliczenia<input type="number" min="0" step="0.01" value="0" data-i="st"></label>
        <label>Odliczenia z PIT/O (IKZE, termomodernizacja)<input type="number" min="0" step="0.01" value="0" data-i="o"></label>
        <label>Zaliczki należne za 2026 r. (suma)<input type="number" min="0" step="1" value="32300" data-i="z"></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => Math.max(0, +el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value || 0);
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const w = pit36l({ przychod: i('p'), koszty: i('k'), spoleczne: i('sp'), zdrowotna: i('zd'), zdrowotnaWKosztach: i('zk'), strata: i('st'), pitO: i('o'), zaliczkiNalezne: i('z') });
        const wiersze: [string, string][] = [
          ['28 – przychód', zg(w.p28)], ['29 – koszty', zg(w.p29)],
          [w.p31 ? '31 – strata' : '30 – dochód', zg(w.p31 || w.p30)], ['32 – należne zaliczki', zc(w.p32)],
          ...(w.p39 ? [['39 – strata z lat ubiegłych', zg(w.p39)] as [string, string]] : []),
          ['40 – składki społeczne', zg(w.p40)], ['41 – składka zdrowotna', zg(w.p41)],
          ...(w.p42 ? [['42 – odliczenia z PIT/O', zg(w.p42)] as [string, string]] : []),
          ['50 – dochód po odliczeniach', zg(w.p50)], ['73 – podstawa', zc(w.p73)], ['74 – podatek 19%', zg(w.p74)],
          ['81 – podatek należny', zc(w.p81)],
          [w.p145 ? '145 – podatek do zapłaty' : '146 – nadpłata', zc(w.p145 || w.p146)],
        ];
        o('lista').innerHTML = wiersze.map(([n, v]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">poz. ${n}</span><b>${v}</b></div>`).join('');
        o('werdykt').textContent = w.wynik > 0 ? `Zwrot: ${zc(w.wynik)}` : w.wynik < 0 ? `Dopłata do 30 kwietnia 2027 r.: ${zc(-w.wynik)}` : 'Rozliczenie na zero';
        o('opis').textContent = `Wzór PIT-36L (21), stawka 19%, limit odliczenia zdrowotnej za 2026 r. ${zc(w.limit)} (razem z częścią wpisaną w koszty).${w.zdrowotnaPrzepada ? ` Nadwyżka ${zg(w.zdrowotnaPrzepada)} składki przepada.` : ''} Przyjęto, że wpłacone zaliczki równają się należnym. Organizacji pożytku publicznego możesz przekazać do ${zg(w.opp)} (poz. 173).`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // ulga na start: harmonogram ulga → preferencyjny ZUS → Mały ZUS Plus i oszczędność składek społecznych
  'ulga-na-start': async () => {
    const { oszczednoscUlgi } = await import('./ulga-na-start');
    return (el) => {
      const MIES = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
      const data = (d: string) => { const [r, m, dz] = d.split('-').map(Number); return `${dz} ${MIES[m - 1]} ${r} r.`; };
      const zg = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' } as Intl.NumberFormatOptions) + ' zł';
      el.innerHTML = `<h3>Do kiedy potrwa Twoja ulga na start?</h3>
        <label>Data rozpoczęcia działalności (z CEIDG)<input type="date" min="2026-01-01" max="2028-12-31" value="${el.dataset.start ?? '2027-01-15'}" data-i="d"></label>
        <label class="przelacznik"><input type="checkbox" data-i="c" checked> Porównaj z preferencyjnym ZUS z dobrowolną chorobową</label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><small>W pełnych miesiącach ulgi nie zapłacisz składek społecznych</small><b data-o="w"></b><small data-o="opis"></small></div>`;
      const inp = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const d = inp('d').value;
        if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return;
        const w = oszczednoscUlgi(d, inp('c').checked);
        const wiersze: [string, string][] = [
          ['Zgłoszenie ZUS ZZA (kod 05 40) do', data(w.zgloszenieDo)],
          ['Ulga na start do', data(w.ulgaDo)],
          ['Preferencyjny ZUS (ZUS ZUA, kod 05 70)', `${data(w.prefOd)} – ${data(w.prefDo)}`],
          ['Mały ZUS Plus lub pełny ZUS od', data(w.mzpOd)],
        ];
        o('lista').innerHTML = wiersze.map(([n, v]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${v}</b></div>`).join('');
        o('w').textContent = zg(w.razem);
        const [r1, m1] = w.miesiaceUlgi[0], [r6, m6] = w.miesiaceUlgi[5];
        o('opis').textContent = `${w.pierwszyWliczony ? 'Start 1. dnia – miesiąc rozpoczęcia wlicza się do ulgi.' : 'Start w trakcie miesiąca – ten miesiąc nie wlicza się do 6 miesięcy, a za jego dni też nie płacisz społecznych.'} Pełne miesiące ulgi: od ${MIES[m1 - 1]} ${r1} r. do ${MIES[m6 - 1]} ${r6} r. Przez cały czas płacisz składkę zdrowotną – w 2027 r. co najmniej 445,50 zł miesięcznie (od lutego). Kwoty preferencyjnego ZUS na 2028 r. przyjęte jak na 2027 r.`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // zasiłek chorobowy po ustaniu zatrudnienia: art. 7, 8 ust. 2, 13, 46 ustawy zasiłkowej
  'zasilek-po-ustaniu': async () => {
    const { zasilekPoUstaniu } = await import('./zasilek-po-ustaniu');
    return (el) => {
      const MIES = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
      const data = (d: string) => { const [r, m, dz] = d.split('-').map(Number); return `${dz} ${MIES[m - 1]} ${r} r.`; };
      const zg = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' } as Intl.NumberFormatOptions) + ' zł';
      el.innerHTML = `<h3>Czy dostaniesz zasiłek po końcu umowy?</h3>
        <label>Ostatni dzień umowy<input type="date" value="2026-12-31" data-i="u"></label>
        <label>Początek zwolnienia lekarskiego<input type="date" value="2026-12-15" data-i="p"></label>
        <label>Koniec zwolnienia (łącznie z kolejnymi, bez przerwy)<input type="date" value="2027-03-31" data-i="k"></label>
        <label>Pensja brutto (średnia z 12 miesięcy)<input type="number" min="0" step="1" value="6000" data-i="b"></label>
        <label>Przyczyna<select data-i="c"><option value="choroba">choroba</option><option value="ciaza">ciąża</option><option value="gruzlica">gruźlica</option><option value="wypadek">wypadek w drodze do pracy lub z pracy</option></select></label>
        <label>Dni L4 w tym okresie zasiłkowym przed tym zwolnieniem<input type="number" min="0" max="270" step="1" value="0" data-i="w"></label>
        <label class="przelacznik"><input type="checkbox" data-i="z"> Choroba zakaźna lub objawy ujawniające się po ponad 14 dniach</label>
        <label class="przelacznik"><input type="checkbox" data-i="x"> Mam emeryturę lub rentę, nową pracę albo firmę, albo zasiłek dla bezrobotnych</label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const inp = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const ok = (d: string) => /^\d{4}-\d{2}-\d{2}$/.test(d);
      const licz = () => {
        const u = inp('u').value, p = inp('p').value, k = inp('k').value;
        if (!ok(u) || !ok(p) || !ok(k) || k < p) { o('werdykt').textContent = 'Sprawdź daty'; o('opis').textContent = ''; o('lista').innerHTML = ''; return; }
        const w = zasilekPoUstaniu({ koniecUmowy: u, poczatekL4: p, koniecL4: k, brutto: Math.max(0, +inp('b').value || 0), przyczyna: inp('c').value as 'choroba', wczesniej: Math.max(0, +inp('w').value || 0), zakazna: inp('z').checked, wykluczenie: inp('x').checked, placaMinimalna: u >= '2027-01-01' ? 4950 : 4806 });
        if (!w.przysluguje) { o('lista').innerHTML = ''; o('werdykt').textContent = 'Zasiłek po ustaniu umowy nie przysługuje'; o('opis').textContent = w.powod ?? ''; return; }
        const wiersze: [string, string][] = [
          ['Dni zwolnienia po końcu umowy', `${w.dniPo}`],
          ['Dni, za które zapłaci ZUS', `${w.dniPlatne}${w.dniBez ? ` (bez zasiłku: ${w.dniBez})` : ''}`],
          ['Zasiłek do', data(w.koniecWyplaty!)],
          [`Podstawa${w.podstawa < w.podstawaPrzedLimitem ? ' (limit)' : ''}`, zg(w.podstawa)],
          [`Za dzień (${w.procent}%)`, zg(w.stawkaDzienna)],
          ['Razem brutto', zg(w.brutto)],
          ['Zaliczka na PIT (12%)', zg(w.zaliczka)],
        ];
        o('lista').innerHTML = wiersze.map(([n, v]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${v}</b></div>`).join('');
        o('werdykt').textContent = `Na konto: ok. ${zg(w.netto)}`;
        o('opis').textContent = `${w.dniBez ? `Po ustaniu umowy zasiłek przysługuje najwyżej przez ${w.limit} dni – za pozostałe dni zwolnienia ZUS nie zapłaci. ` : ''}Zasiłek wypłaca ZUS po złożeniu Z-10 – w ciągu 30 dni od wyjaśnienia ostatniej okoliczności. Szacunek: podstawa = pensja − 13,71%, bez premii i zmian pensji; dni zwolnienia opłacone przez pracodawcę przed końcem umowy liczą się do okresu zasiłkowego.`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  'wczasy-pod-grusza': async () => {
    const { podatekZfss } = await import('./wczasy-pod-grusza');
    return (el) => {
      const zg = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' } as Intl.NumberFormatOptions) + ' zł';
      el.innerHTML = `<h3>Ile zostanie z dopłaty z funduszu socjalnego?</h3>
        <label>Kwota dopłaty (zł)<input type="number" min="0" step="1" value="1500" data-i="k"></label>
        <label>Kto dostaje<select data-i="o"><option value="pracownik">pracownik</option><option value="emeryt">emeryt lub rencista – były pracownik</option></select></label>
        <label>Forma<select data-i="f"><option value="pieniadze">pieniądze lub rzecz</option><option value="bon">bon lub karta</option><option value="kolonia">kolonia lub obóz dziecka (do 18 lat)</option></select></label>
        <label data-p="w">Świadczenia z funduszu wcześniej w tym roku, bez bonów (zł)<input type="number" min="0" step="1" value="0" data-i="w"></label>
        <label class="przelacznik" data-p="s"><input type="checkbox" data-i="s"> Zarobki powyżej 120 000 zł w roku (zaliczka 32%)</label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const inp = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const osoba = inp('o').value as 'pracownik' | 'emeryt';
        const forma = inp('f').value as 'pieniadze' | 'bon' | 'kolonia';
        const em = osoba === 'emeryt';
        el.querySelector<HTMLElement>('[data-p="s"]')!.hidden = em || forma === 'kolonia';
        el.querySelector<HTMLElement>('[data-p="w"]')!.firstChild!.textContent = em ? 'Świadczenia od byłego pracodawcy wcześniej w tym roku (zł)' : 'Świadczenia z funduszu wcześniej w tym roku, bez bonów (zł)';
        const w = podatekZfss({ kwota: Math.max(0, +inp('k').value || 0), wczesniej: Math.max(0, +inp('w').value || 0), osoba, forma, stawka: inp('s').checked ? 0.32 : 0.12 });
        const wiersze: [string, string][] = [
          ['Bez podatku', zg(w.zwolnione)],
          ['Opodatkowane', zg(w.opodatkowane)],
          [em ? 'Podatek (10%)' : `Zaliczka na PIT (${inp('s').checked ? 32 : 12}%)`, zg(w.podatek)],
          ['Składki ZUS', zg(0)],
        ];
        if (forma !== 'kolonia') wiersze.push(['Limit zwolnienia na resztę roku', zg(w.zostaje)]);
        o('lista').innerHTML = wiersze.map(([n, v]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${v}</b></div>`).join('');
        o('werdykt').textContent = `Na rękę: ${zg(w.naReke)}`;
        o('opis').textContent = forma === 'kolonia'
          ? 'Dopłata z funduszu do wypoczynku zorganizowanego dziecka do 18 lat (kolonia, obóz, zimowisko) jest zwolniona z PIT bez limitu i nie zużywa limitu 1000 zł.'
          : em ? `Emeryt i rencista ma od byłego pracodawcy ${zg(w.limit)} zwolnienia rocznie – łącznie ze wszystkich świadczeń. Od nadwyżki płatnik pobiera 10% ryczałtu.`
          : forma === 'bon' ? 'Bony i karty z funduszu nie korzystają ze zwolnienia – podatek od całej kwoty. Limit 1000 zł zostaje na inne świadczenia.'
          : 'Limit 1000 zł jest wspólny dla wszystkich świadczeń z funduszu w roku (paczki, zapomogi, wczasy). Nadwyżka doliczana jest do pensji – przyjęliśmy, że kwotę zmniejszającą podatek wykorzystuje pensja.';
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  'wczesniejsza-emerytura': async () => {
    const { wczesniejszaEmerytura, najwczesniej } = await import('./wczesniejsza-emerytura');
    return (el) => {
      const MIES = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
      const data = (d: string) => { const [r, m, dz] = d.split('-').map(Number); return `${dz} ${MIES[m - 1]} ${r} r.`; };
      el.innerHTML = `<h3>Czy możesz przejść na emeryturę wcześniej?</h3>
        <label>Płeć<select data-i="p"><option value="k">kobieta</option><option value="m">mężczyzna</option></select></label>
        <label>Data urodzenia<input type="date" value="1970-05-15" data-i="u"></label>
        <label>Staż w chwili przejścia – okresy składkowe i nieskładkowe (lata)<input type="number" min="0" max="60" step="1" value="32" data-i="s"></label>
        <label>Rodzaj pracy<select data-i="z"><option value="inny">inna praca</option><option value="szczegolne">praca w szczególnych warunkach lub o szczególnym charakterze</option><option value="nauczyciel">nauczyciel</option><option value="gornik">górnik</option></select></label>
        <div data-p="szczegolne"><label>Lata pracy w szczególnych warunkach<input type="number" min="0" max="50" step="1" value="15" data-i="sz"></label>
        <label class="przelacznik"><input type="checkbox" data-i="po" checked> Praca w szczególnych warunkach także po 2008 r.</label></div>
        <div data-p="nauczyciel"><label>Lata pracy nauczyciela (co najmniej pół etatu)<input type="number" min="0" max="50" step="1" value="25" data-i="n"></label>
        <label>W tym stażu okresy nieskładkowe – studia, L4, wychowawczy (lata)<input type="number" min="0" max="20" step="1" value="0" data-i="ns"></label>
        <label class="przelacznik"><input type="checkbox" data-i="n99" checked> Praca nauczyciela rozpoczęta przed 1999 r.</label></div>
        <div data-p="gornik"><label>Praca górnicza i równorzędna (lata)<input type="number" min="0" max="50" step="1" value="25" data-i="g"></label>
        <label>W tym pod ziemią (lata)<input type="number" min="0" max="50" step="1" value="15" data-i="gz"></label></div>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const inp = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const num = (k: string) => Math.max(0, +inp(k).value || 0);
      const licz = () => {
        const z = inp('z').value;
        for (const p of ['szczegolne', 'nauczyciel', 'gornik']) el.querySelector<HTMLElement>(`[data-p="${p}"]`)!.hidden = z !== p;
        const u = inp('u').value;
        if (!/^\d{4}-\d{2}-\d{2}$/.test(u)) { o('werdykt').textContent = 'Podaj datę urodzenia'; o('opis').textContent = ''; o('lista').innerHTML = ''; return; }
        const drogi = wczesniejszaEmerytura({
          plec: inp('p').value as 'k' | 'm', urodzenie: u, staz: num('s'),
          szczegolne: z === 'szczegolne' ? num('sz') : 0, szczegolnePo2008: inp('po').checked,
          nauczyciel: z === 'nauczyciel' ? num('n') : 0, nieskladkowe: z === 'nauczyciel' ? num('ns') : 0, nauczycielPrzed1999: inp('n99').checked,
          gornicza: z === 'gornik' ? num('g') : 0, podZiemia: z === 'gornik' ? num('gz') : 0,
        });
        o('lista').innerHTML = drogi.map((d) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${d.nazwa}</span><b>${d.przysluguje ? (d.juz ? 'już teraz' : `od ${data(d.od!)}`) : 'nie'}</b></div>`).join('');
        const best = najwczesniej(drogi);
        o('werdykt').textContent = best.kod === 'powszechna'
          ? (best.juz ? 'Masz już wiek emerytalny' : `Emerytura najwcześniej ${data(best.od!)}`)
          : `Najwcześniej: ${best.juz ? 'już teraz' : data(best.od!)}`;
        const uwagi = drogi.filter((d) => d.kod !== 'powszechna').map((d) => (d.przysluguje ? `${d.nazwa}: ${d.uwaga ?? ''}` : `${d.nazwa}: ${d.powod}`));
        o('opis').textContent = (uwagi.length ? uwagi.join(' ') + ' ' : 'Przy innej pracy wcześniejszej emerytury z ZUS nie ma – zostaje świadczenie przedemerytalne po utracie pracy. ') + 'Sprawdzenie orientacyjne – prawo ustala ZUS na podstawie dokumentów.';
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  'aktywny-rodzic': async () => {
    const { aktywnyRodzic, najlepsze, warunekPracy } = await import('./aktywny-rodzic');
    return (el) => {
      const zg = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: 0, maximumFractionDigits: 2, useGrouping: 'always' } as Intl.NumberFormatOptions) + ' zł';
      const typy = `<option value="skladki">etat, zlecenie, firma – pełny ZUS</option><option value="preferencyjne">firma – preferencyjny ZUS lub Mały ZUS Plus</option><option value="ulga-na-start">firma – ulga na start</option><option value="krus">rolnik w KRUS</option><option value="brak">nie pracuje, urlop wychowawczy</option>`;
      el.innerHTML = `<h3>Które świadczenie „Aktywny rodzic” dostaniesz?</h3>
        <label>Wiek dziecka (ukończone miesiące)<input type="number" min="0" max="48" step="1" value="13" data-i="w"></label>
        <label>Rok<select data-i="r"><option value="2026">2026</option><option value="2027">2027</option></select></label>
        <label class="przelacznik"><input type="checkbox" data-i="z"> Dziecko chodzi do żłobka lub klubu dziecięcego</label>
        <label data-p="z">Opłata za żłobek bez wyżywienia (zł/mies.)<input type="number" min="0" step="10" value="1300" data-i="o"></label>
        <label class="przelacznik"><input type="checkbox" data-i="s"> Samodzielnie wychowuję dziecko</label>
        <label>Pierwszy rodzic<select data-i="ta">${typy}</select></label>
        <label data-p="pa">Podstawa składek emerytalnych – zwykle pensja brutto (zł)<input type="number" min="0" step="100" value="6000" data-i="pa"></label>
        <div data-p="b"><label>Drugi rodzic<select data-i="tb">${typy}</select></label>
        <label data-p="pb">Podstawa składek drugiego rodzica (zł)<input type="number" min="0" step="100" value="4000" data-i="pb"></label></div>
        <label class="przelacznik"><input type="checkbox" data-i="n"> Orzeczenie o niepełnosprawności ze wskazaniami</label>
        <label class="przelacznik"><input type="checkbox" data-i="np"> Opieka naprzemienna z wyroku sądu</label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const inp = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      if (new Date().getFullYear() >= 2027) inp('r').value = '2027';
      const pok = (k: string, v: boolean) => { el.querySelector<HTMLElement>(`[data-p="${k}"]`)!.style.display = v ? '' : 'none'; };
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const zlobek = inp('z').checked, sam = inp('s').checked;
        const ta = inp('ta').value as 'skladki', tb = inp('tb').value as 'skladki';
        pok('z', zlobek); pok('b', !sam);
        pok('pa', ta === 'skladki' || ta === 'preferencyjne'); pok('pb', tb === 'skladki' || tb === 'preferencyjne');
        const dane = {
          wiekMies: Math.max(0, Math.floor(+inp('w').value || 0)), zlobek, oplata: +inp('o').value || 0,
          samodzielnie: sam, niepelnosprawne: inp('n').checked, naprzemienna: inp('np').checked, rok: +inp('r').value,
          a: { tytul: ta, podstawa: +inp('pa').value || 0 }, b: sam ? undefined : { tytul: tb, podstawa: +inp('pb').value || 0 },
        };
        const w = aktywnyRodzic(dane);
        o('lista').innerHTML = w.map((x) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${x.nazwa}</span><b>${x.przysluguje ? zg(x.kwota) : 'nie'}</b></div>`).join('');
        const best = najlepsze(w);
        o('werdykt').textContent = best ? `${best.nazwa}: ${zg(best.kwota)} miesięcznie` : 'Na razie żadne świadczenie nie przysługuje';
        const praca = w.find((x) => x.kod === 'praca'), zl = w.find((x) => x.kod === 'zlobek');
        const wp = warunekPracy(dane);
        const uwagi: string[] = [];
        if (zl && !zl.przysluguje && zl.powod) uwagi.push(zl.powod);
        if (praca && !praca.przysluguje && praca.powod) uwagi.push(praca.powod);
        if (praca?.przysluguje) uwagi.push(`Łączna liczona podstawa ${zg(Math.round(wp.razem))} przy minimalnej ${zg(wp.minimalna)}.`);
        if (best?.kod === 'zlobek') uwagi.push('Pieniądze trafiają prosto do żłobka, który zmniejsza Twoją opłatę.');
        if (!best && dane.wiekMies < 12) uwagi.push('Wniosek o 1500 zł lub 500 zł złóż w miesiącu, w którym dziecko kończy 12 miesięcy – ZUS nie wypłaca za miesiące przed wnioskiem.');
        uwagi.push('Można pobierać tylko jedno z trzech świadczeń na dziecko w danym miesiącu. Nie ma kryterium dochodowego, świadczenie jest wolne od PIT.');
        o('opis').textContent = uwagi.join(' ');
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  'praca-zdalna': async () => {
    const { ryczalt } = await import('./praca-zdalna');
    return (el) => {
      const zg = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' } as Intl.NumberFormatOptions) + ' zł';
      el.innerHTML = `<h3>Ile powinien wynosić ryczałt za pracę zdalną?</h3>
        <label>Dni pracy zdalnej w miesiącu<input type="number" min="0" max="23" step="1" value="20" data-i="d"></label>
        <label>Godziny pracy dziennie<input type="number" min="1" max="12" step="1" value="8" data-i="g"></label>
        <label>Sprzęt<select data-i="m"><option value="60">laptop (ok. 60 W)</option><option value="90" selected>laptop i monitor (ok. 90 W)</option><option value="150">komputer stacjonarny i monitor (ok. 150 W)</option><option value="230">komputer i 2 monitory (ok. 230 W)</option></select></label>
        <label>Cena prądu z rachunku (zł/kWh, z dystrybucją)<input type="number" min="0" step="0.01" value="1.10" data-i="c"></label>
        <label>Abonament za internet (zł/mies.)<input type="number" min="0" step="1" value="60" data-i="i"></label>
        <label>Część internetu na pracę (%)<input type="number" min="0" max="100" step="5" value="50" data-i="u"></label>
        <label>Inne uzgodnione koszty, np. ogrzewanie (zł/mies.)<input type="number" min="0" step="5" value="0" data-i="o"></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const inp = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const w = ryczalt({ dni: +inp('d').value || 0, godziny: +inp('g').value || 0, mocW: +inp('m').value, cenaKwh: +inp('c').value || 0, internet: +inp('i').value || 0, udzialInternetu: (+inp('u').value || 0) / 100, inne: +inp('o').value || 0 });
        const wiersze: [string, string][] = [
          [`Prąd (${w.kwh.toLocaleString('pl-PL')} kWh)`, zg(w.prad)],
          ['Internet', zg(w.internet)],
          ['Inne koszty', zg(w.inne)],
          ['Za jeden dzień', zg(w.dzienny)],
        ];
        o('lista').innerHTML = wiersze.map(([n, v]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${v}</b></div>`).join('');
        o('werdykt').textContent = `Ryczałt: ok. ${zg(w.razem)} miesięcznie`;
        o('opis').textContent = `Ryczałt nie jest przychodem – bez PIT i składek ZUS, cały trafia na konto. Żeby tyle samo dostać na rękę z podwyżki, pensja musiałaby wzrosnąć o ok. ${zg(w.bruttoRownowazne)} brutto (koszt pracodawcy ${zg(w.kosztPodwyzki)}). To szacunek kosztów – kwotę ustala regulamin lub porozumienie w firmie.`;
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  'ulga-internetowa': async () => {
    const { ulgaInternetowa } = await import('./ulga-internetowa');
    return (el) => {
      const zg = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' } as Intl.NumberFormatOptions) + ' zł';
      el.innerHTML = `<h3>Ile odliczysz za internet za 2026 rok?</h3>
        <label>Pierwsze odliczenie ulgi<select data-i="p"><option value="nigdy">nigdy – za 2026 r. pierwszy raz</option><option value="2025">w zeznaniu za 2025 r.</option><option value="wczesniej">za 2024 r. lub wcześniej</option></select></label>
        <label>Abonament za internet (zł/mies.)<input type="number" min="0" step="1" value="70" data-i="a"></label>
        <label>Miesiące zapłacone w 2026 r.<input type="number" min="0" max="13" step="1" value="12" data-i="m"></label>
        <label>Forma opodatkowania<select data-i="f"><option value="skala">skala – 12%</option><option value="skala32">skala – drugi próg 32%</option><option value="ryczalt">ryczałt</option><option value="liniowy">podatek liniowy 19%</option></select></label>
        <label data-p="r">Stawka ryczałtu (%)<input type="number" min="2" max="17" step="0.5" value="8.5" data-i="r"></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const inp = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const forma = inp('f').value as 'skala';
        el.querySelector<HTMLElement>('[data-p="r"]')!.style.display = forma === 'ryczalt' ? '' : 'none';
        const pv = inp('p').value;
        const wydatki = Math.max(0, +inp('a').value || 0) * Math.max(0, +inp('m').value || 0);
        const w = ulgaInternetowa({ pierwszy: pv === 'nigdy' ? null : pv === '2025' ? 2025 : 'wczesniej', wydatki, forma, stawkaRyczaltu: (+inp('r').value || 0) / 100 });
        const wiersze: [string, string][] = [
          ['Wydatki w 2026 r.', zg(wydatki)],
          ['Do odliczenia (limit 760 zł)', w.za2026 ? zg(w.kwota) : '0,00 zł'],
          ['Ulga za 2027 r.', w.za2027 ? 'tak, ostatni raz' : 'nie'],
        ];
        o('lista').innerHTML = wiersze.map(([n, v]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${v}</b></div>`).join('');
        o('werdykt').textContent = w.za2026 ? `Mniej podatku o ${zg(w.oszczednosc)}` : 'Ulga za 2026 r. nie przysługuje';
        o('opis').textContent = (w.powod ?? '') + (w.za2026 ? ' Liczą się faktury zapłacone do 31 grudnia 2026 r. Jeśli Twój podatek i tak wynosi 0 (np. ulga dla młodych, dochód w kwocie wolnej), ulga nic nie zmieni.' : '');
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  'darowizny': async () => {
    const { darowizny } = await import('./darowizny');
    return (el) => {
      const zg = (n: number) => n.toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' } as Intl.NumberFormatOptions) + ' zł';
      el.innerHTML = `<h3>Ile odliczysz za darowizny w PIT?</h3>
        <label>Rok darowizn<select data-i="rok"><option value="2026">2026 (PIT składany w 2027 r.)</option><option value="2027">2027 (krew liczona podwójnie)</option></select></label>
        <label>Forma opodatkowania<select data-i="f"><option value="skala">skala podatkowa (PIT-37, PIT-36)</option><option value="ryczalt">ryczałt (PIT-28)</option><option value="liniowy">podatek liniowy (PIT-36L)</option></select></label>
        <label><span data-o="etd">Dochód po odjęciu składek ZUS (zł)</span><input type="number" min="0" step="1000" value="70000" data-i="d"></label>
        <label data-p="r">Stawka ryczałtu (%)<input type="number" min="2" max="17" step="0.5" value="8.5" data-i="r"></label>
        <label data-p="n">Organizacje pożytku publicznego (zł)<input type="number" min="0" step="10" value="600" data-i="opp"></label>
        <label data-p="n">Cele kultu religijnego (zł)<input type="number" min="0" step="10" value="0" data-i="kult"></label>
        <label data-p="n">Oddana krew lub osocze (litry)<input type="number" min="0" step="0.05" value="1.8" data-i="krew"></label>
        <label data-p="n">Kościelna działalność charytatywna (zł)<input type="number" min="0" step="10" value="0" data-i="kosc"></label>
        <label data-p="s">Publiczne szkoły zawodowe (zł)<input type="number" min="0" step="100" value="0" data-i="szk"></label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const inp = (k: string) => el.querySelector<HTMLInputElement & HTMLSelectElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const pokaz = (p: string, v: boolean) => el.querySelectorAll<HTMLElement>(`[data-p="${p}"]`).forEach((e) => (e.style.display = v ? '' : 'none'));
      const licz = () => {
        const forma = inp('f').value as 'skala' | 'ryczalt' | 'liniowy';
        pokaz('r', forma === 'ryczalt');
        pokaz('n', forma !== 'liniowy');
        pokaz('s', forma === 'liniowy');
        o('etd').textContent = forma === 'ryczalt' ? 'Przychód w roku (zł)' : 'Dochód po odjęciu składek ZUS (zł)';
        const v = (k: string) => Math.max(0, +inp(k).value || 0);
        const lin = forma === 'liniowy';
        const w = darowizny({
          rok: inp('rok').value === '2027' ? 2027 : 2026, forma, dochod: v('d'), stawkaRyczaltu: v('r') / 100,
          opp: lin ? 0 : v('opp'), kult: lin ? 0 : v('kult'), krewLitry: lin ? 0 : v('krew'), koscielne: lin ? 0 : v('kosc'), szkoly: lin ? v('szk') : 0,
        });
        const wiersze: [string, string][] = [
          ['Limit 6%', zg(w.limit)],
          ...(w.krew ? [['Krew – wartość darowizny', zg(w.krew)] as [string, string]] : []),
          ['Odliczysz w limicie', zg(w.odliczoneLimitowane)],
          ...(w.koscielne ? [['Kościelne bez limitu', zg(w.koscielne)] as [string, string]] : []),
          ...(w.przepada ? [['Przepada ponad limit', zg(w.przepada)] as [string, string]] : []),
        ];
        o('lista').innerHTML = wiersze.map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join('');
        o('werdykt').textContent = w.odliczenie > 0 ? `Odliczenie ${zg(w.odliczenie)} – mniej podatku o ${zg(w.oszczednosc)}` : 'Nie ma czego odliczyć';
        o('opis').textContent = [...w.uwagi, 'Potrzebny dowód przelewu na konto obdarowanego (przy krwi – zaświadczenie z centrum krwiodawstwa). Darowizny wpisujesz w załączniku PIT/O.'].join(' ');
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  'najem-krotkoterminowy': async () => {
    const { najemKrotkoterminowy } = await import('./najem-krotkoterminowy');
    return (el) => {
      const zg = (n: number) => Math.round(n).toLocaleString('pl-PL', { useGrouping: 'always' } as Intl.NumberFormatOptions) + ' zł';
      el.innerHTML = `<h3>Najem na doby czy na miesiące – co da więcej?</h3>
        <label>Cena za noc (zł)<input type="number" min="0" step="10" value="250" data-i="c"></label>
        <label>Obłożenie w roku (%)<input type="number" min="0" max="100" step="5" value="60" data-i="o"></label>
        <label>Średni pobyt (noce)<input type="number" min="1" step="0.5" value="3" data-i="p"></label>
        <label>Prowizja platformy (%)<input type="number" min="0" max="40" step="1" value="15" data-i="k"></label>
        <label>Sprzątanie i pranie za pobyt (zł)<input type="number" min="0" step="10" value="120" data-i="s"></label>
        <label>Media i internet przy najmie na doby (zł/mies.)<input type="number" min="0" step="50" value="400" data-i="m"></label>
        <label>Czynsz do wspólnoty (zł/mies.)<input type="number" min="0" step="50" value="700" data-i="a"></label>
        <label>Czynsz przy najmie długim (zł/mies.)<input type="number" min="0" step="100" value="3000" data-i="d"></label>
        <label class="przelacznik"><input type="checkbox" data-i="mz"> Mieszkanie małżonków (próg 100 000 zł u każdego)</label>
        <div class="wz-slupki" data-o="lista"></div>
        <div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const inp = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!;
      const v = (k: string) => Math.max(0, +inp(k).value || 0);
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const w = najemKrotkoterminowy({ cenaNoc: v('c'), oblozenie: Math.min(100, v('o')) / 100, pobyt: Math.max(1, v('p')), prowizja: v('k') / 100, sprzatanie: v('s'), media: v('m'), czynszAdm: v('a'), czynszDlugi: v('d'), malzonkowie: inp('mz').checked });
        const wiersze: [string, string][] = [
          [`Na doby – przychód (${w.noce} nocy)`, zg(w.krotki.przychod)],
          ['Prowizja, sprzątanie, media, czynsz', '−' + zg(w.krotki.koszty)],
          ['Ryczałt od najmu', '−' + zg(w.krotki.podatek)],
          ['Na doby – na czysto rocznie', zg(w.krotki.naCzysto)],
          ['Na miesiące – na czysto rocznie', zg(w.dlugi.naCzysto)],
        ];
        o('lista').innerHTML = wiersze.map(([n, x]) => `<div class="ws-wiersz wz-tekst"><span class="ws-et">${n}</span><b>${x}</b></div>`).join('');
        o('werdykt').textContent = w.roznica >= 0 ? `Najem na doby daje więcej o ${zg(w.roznica)} rocznie` : `Najem długoterminowy daje więcej o ${zg(-w.roznica)} rocznie`;
        const prog = Number.isNaN(w.progOplacalnosci) ? '' : ` Przy tym obłożeniu najem na doby wychodzi na plus od ok. ${zg(w.progOplacalnosci)} za noc.`;
        o('opis').textContent = [...w.uwagi, prog.trim(), 'Bez amortyzacji wyposażenia, przestojów, opłaty miejscowej (pobierana od gości) i własnego czasu na obsługę. Ryczałt liczony od całej ceny płaconej przez gości – prowizji nie odliczysz.'].filter(Boolean).join(' ');
      };
      el.addEventListener('input', licz);
      el.addEventListener('change', licz);
      licz();
    };
  },
  // rozliczenie roczne PIT za 2026 r. – korekta, raty, zagranica, firma, ryczałt
  'odsetki-korekta': async () => {
    const { kosztOpoznienia } = await import('./pit-roczny');
    return (el) => {
      el.innerHTML = `<h3>Ile odsetek od dopłaty po terminie?</h3><label>Kwota dopłaty (zł)<input type="number" min="0" step="1" value="3000" data-i="k"></label><label>Dni po 30 kwietnia<input type="number" min="0" step="1" value="100" data-i="d"></label><div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => Math.max(0, +el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value || 0);
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const w = kosztOpoznienia(i('k'), i('d'));
        o('werdykt').textContent = w.podstawowe ? `Odsetki: ${zl(w.podstawowe)}` : 'Odsetek nie ma – kwota do 8,70 zł';
        o('opis').textContent = w.podstawowe ? `Przy korekcie na warunkach stawki obniżonej: ${zl(w.polowa)}. Stawki 10,5% i 5,25% – według stanu na grudzień 2026 r.` : 'Odsetek do 8,70 zł nie nalicza się.';
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  'raty-podatku': async () => {
    const { ratyPodatku } = await import('./pit-roczny');
    return (el) => {
      el.innerHTML = `<h3>Ile kosztuje rozłożenie podatku na raty?</h3><label>Dopłata podatku (zł)<input type="number" min="0" step="1" value="6000" data-i="k"></label><label>Liczba rat<input type="number" min="0" step="1" value="6" data-i="n"></label><div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => Math.max(0, +el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value || 0);
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const w = ratyPodatku(i('k'), Math.min(60, i('n')));
        o('werdykt').textContent = `Opłata prolongacyjna: ${zl(w.oplata)}`;
        o('opis').textContent = `Rata ok. ${zl(w.rata)}, razem ${zl(w.razem)}. Raty co 30 dni od terminu płatności, stawka 5,25% – o wysokości i liczbie rat decyduje urząd.`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  'dochody-zagraniczne': async () => {
    const { dochodyZagraniczne } = await import('./pit-roczny');
    return (el) => {
      el.innerHTML = `<h3>Ile podatku w Polsce od dochodu z zagranicy?</h3><label>Dochód z Polski (zł)<input type="number" min="0" step="100" value="40000" data-i="p"></label><label>Dochód z zagranicy (zł)<input type="number" min="0" step="100" value="60000" data-i="z"></label><label>Podatek zapłacony za granicą (zł)<input type="number" min="0" step="100" value="2000" data-i="t"></label><div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => Math.max(0, +el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value || 0);
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const w = dochodyZagraniczne({ polska: i('p'), zagranica: i('z'), podatekZagraniczny: i('t') });
        o('werdykt').textContent = `Odliczenie: ${zl(w.poUldze)} · progresja: ${zl(w.progresja)}`;
        o('opis').textContent = `Podatek przy odliczeniu proporcjonalnym ${zl(w.proporcjonalne)} minus ulga abolicyjna ${zl(w.ulga)}. Podatek łączny za 2026 r., przed odjęciem zaliczek, bez innych ulg.`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  'firma-rocznie': async () => {
    const { firmaRocznie } = await import('./pit-roczny');
    return (el) => {
      el.innerHTML = `<h3>Podatek firmy za 2026 rok – skala czy liniowy?</h3><label>Dochód (przychód minus koszty, zł)<input type="number" min="0" step="1000" value="180000" data-i="d"></label><label>Składki społeczne poza kosztami (zł)<input type="number" min="0" step="100" value="21318" data-i="s"></label><label>Zapłacona składka zdrowotna (zł)<input type="number" min="0" step="100" value="8000" data-i="h"></label><label>Zaliczki za 2026 r. (zł)<input type="number" min="0" step="100" value="28000" data-i="z"></label><div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => Math.max(0, +el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value || 0);
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const w = firmaRocznie({ dochod: i('d'), spoleczne: i('s'), zdrowotna: i('h') }), z = Math.round(i('z'));
        const r = (p: number) => (z >= p ? `zwrot ${zl(z - p)}` : `dopłata ${zl(p - z)}`);
        o('werdykt').textContent = `Skala ${zl(w.skala)} · liniowy ${zl(w.liniowy)}`;
        o('opis').textContent = `PIT-36: ${r(w.skala)}. PIT-36L: ${r(w.liniowy)}, po odliczeniu ${zl(w.odliczona)} składki zdrowotnej. Bez ulg i wspólnego rozliczenia.`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  'pit-28': async () => {
    const { pit28 } = await import('./pit-roczny');
    return (el) => {
      el.innerHTML = `<h3>PIT-28 – zwrot czy dopłata?</h3><label>Przychód za 2026 r. (zł)<input type="number" min="0" step="1000" value="200000" data-i="p"></label><label>Stawka ryczałtu (%)<input type="number" min="0" step="0.5" value="12" data-i="r"></label><label>Zapłacone składki społeczne (zł)<input type="number" min="0" step="1" value="21318" data-i="s"></label><label>Zapłacona składka zdrowotna (zł)<input type="number" min="0" step="1" value="9844" data-i="h"></label><label>Wpłacony ryczałt (zł)<input type="number" min="0" step="1" value="21500" data-i="w"></label><div class="wz-wynik"><b data-o="werdykt"></b><small data-o="opis"></small></div>`;
      const i = (k: string) => Math.max(0, +el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value || 0);
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const w = pit28({ przychod: i('p'), stawka: i('r'), spoleczne: i('s'), zdrowotna: i('h'), wplacone: i('w') });
        o('werdykt').textContent = w.wynik > 0 ? `Zwrot: ${zl(w.wynik)}` : w.wynik < 0 ? `Dopłata: ${zl(-w.wynik)}` : 'Rozliczenie na zero';
        o('opis').textContent = `Podstawa ${zl(w.podstawa)} (odliczona połowa zdrowotnej: ${zl(w.polowa)}), ryczałt za rok ${zl(w.podatek)}. Jedna stawka, bez ulg.`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // /wskazniki/ – pensja na tle mediany, średniej i decyli GUS
  'pensja-na-tle': async () => {
    const { percentyl, DECYLE, MIESIAC_DECYLI, kwota } = await import('./wskazniki-klient');
    return (el) => {
      el.innerHTML = `<h3>Gdzie jest twoja pensja?</h3><label>Pensja brutto (zł)<input type="number" min="0" step="100" value="${el.dataset.kwota ?? 8000}" data-i="b"></label><label>Porównaj z<select data-i="p"><option value="0">wszystkimi zatrudnionymi</option><option value="1">mężczyznami</option><option value="2">kobietami</option></select></label><div class="wz-wynik"><b data-o="w"></b><small data-o="o"></small></div><div class="wsk-skala" aria-hidden="true"><i></i></div>`;
      const licz = () => {
        const b = Math.max(0, +el.querySelector<HTMLInputElement>('[data-i="b"]')!.value || 0), k = +el.querySelector<HTMLSelectElement>('[data-i="p"]')!.value;
        const p = percentyl(b, k), m = DECYLE[4][k], r = (b / m - 1) * 100;
        el.querySelector('[data-o="w"]')!.textContent = p.od === 0 ? 'W dolnych 10% zarobków' : p.od === 90 ? 'W górnych 10% zarobków' : `Więcej niż ok. ${Math.round(p.od)}% osób`;
        el.querySelector('[data-o="o"]')!.textContent = `Mediana tej grupy to ${kwota(m)} – twoja pensja jest o ${Math.abs(r).toLocaleString('pl-PL', { maximumFractionDigits: 1 })}% ${r >= 0 ? 'wyższa' : 'niższa'}. Dane GUS za ${MIESIAC_DECYLI.split('-').reverse().join('.')}, między progami decyli szacunek.`;
        el.querySelector<HTMLElement>('.wsk-skala i')!.style.left = `${p.od === 0 ? 5 : p.od === 90 ? 95 : p.od}%`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // /wskazniki/ – rata kredytu po zmianie stóp
  'stopy-rata': async () => {
    const { rataPrzy, kwota } = await import('./wskazniki-klient');
    return (el) => {
      el.innerHTML = `<h3>Jak zmieni się twoja rata?</h3><label>Pozostały kredyt (zł)<input type="number" min="0" step="10000" value="500000" data-i="k"></label><label>Pozostały okres (lata)<input type="number" min="1" max="40" step="1" value="25" data-i="l"></label><label>Oprocentowanie teraz (%)<input type="number" min="0" max="25" step="0.05" value="6" data-i="o"></label><label>Zmiana oprocentowania <output data-o="z"></output><input type="range" min="-3" max="3" step="0.25" value="-0.25" data-i="z"></label><div class="wz-wynik"><b data-o="w"></b><small data-o="o"></small></div>`;
      const i = (k: string) => +el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value || 0;
      const o = (k: string) => el.querySelector<HTMLElement>(`div [data-o="${k}"], output[data-o="${k}"]`)!;
      const licz = () => {
        const k = Math.max(0, i('k')), l = Math.max(1, i('l')), z = i('z'), a = rataPrzy(k, l, i('o')), b = rataPrzy(k, l, i('o'), z);
        o('z').textContent = `${z > 0 ? '+' : z < 0 ? '−' : ''}${Math.abs(z).toLocaleString('pl-PL')} pp`;
        o('w').textContent = `${kwota(a)} → ${kwota(b)}`;
        o('o').textContent = z === 0 ? 'Rata bez zmian.' : `Rata równa ${b > a ? 'wyższa' : 'niższa'} o ${kwota(Math.abs(b - a))} miesięcznie, czyli o ${kwota(Math.abs(b - a) * 12)} rocznie.`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // /wskazniki/ – podwyżka a inflacja
  'podwyzka-realna': async () => {
    const { realnie, INFLACJA_RR, kwota } = await import('./wskazniki-klient');
    return (el) => {
      el.innerHTML = `<h3>Czy podwyżka pokryła inflację?</h3><label>Pensja rok temu (zł)<input type="number" min="1" step="100" value="6000" data-i="a"></label><label>Pensja teraz (zł)<input type="number" min="0" step="100" value="6300" data-i="b"></label><label>Inflacja rok do roku (%)<input type="number" step="0.1" value="${INFLACJA_RR}" data-i="i"></label><div class="wz-wynik"><b data-o="w"></b><small data-o="o"></small></div>`;
      const i = (k: string) => +el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!.value || 0;
      const licz = () => {
        const a = Math.max(1, i('a')), b = i('b'), r = realnie((b / a - 1) * 100, i('i')), pot = a * (1 + i('i') / 100);
        el.querySelector('[data-o="w"]')!.textContent = `Realnie ${r > 0 ? '+' : r < 0 ? '−' : ''}${Math.abs(r).toLocaleString('pl-PL', { maximumFractionDigits: 1 })}%`;
        el.querySelector('[data-o="o"]')!.textContent = `Żeby kupić tyle samo co rok temu, trzeba zarabiać ${kwota(Math.round(pot))} – ${b >= pot ? `masz o ${kwota(Math.round(b - pot))} więcej` : `brakuje ${kwota(Math.round(pot - b))}`}.`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // /wskazniki/ – kiedy pensja przekroczy limit 30-krotności
  'limit-30': async () => {
    const { przekroczenie30, kwota, limitRoku } = await import('./wskazniki-klient');
    const M = ['styczniu', 'lutym', 'marcu', 'kwietniu', 'maju', 'czerwcu', 'lipcu', 'sierpniu', 'wrześniu', 'październiku', 'listopadzie', 'grudniu'];
    return (el) => {
      el.innerHTML = `<h3>Kiedy przekroczysz limit 30-krotności?</h3><label>Pensja brutto miesięcznie (zł)<input type="number" min="0" step="500" value="30000" data-i="b"></label><label>Rok<select data-i="r"><option>2027</option><option>2026</option></select></label><div class="wz-wynik"><b data-o="w"></b><small data-o="o"></small></div>`;
      const licz = () => {
        const b = Math.max(0, +el.querySelector<HTMLInputElement>('[data-i="b"]')!.value || 0), r = +el.querySelector<HTMLSelectElement>('[data-i="r"]')!.value, w = przekroczenie30(b, r);
        el.querySelector('[data-o="w"]')!.textContent = w ? `Limit przekroczysz w ${M[w.miesiac - 1]} ${r}` : 'Limit nie zostanie przekroczony';
        el.querySelector('[data-o="o"]')!.textContent = w ? `Od ${kwota(w.nadwyzka)} nadwyżki nie zapłacisz składek emerytalnej i rentowej: ${kwota(w.skladki)} po twojej stronie i ${kwota(w.firma)} po stronie pracodawcy. Od tej kwoty nadal płaci się chorobową, zdrowotną i podatek.` : `Limit to ${kwota(limitRoku(r))}, czyli ${kwota(limitRoku(r) / 12)} brutto miesięcznie przy równej pensji.`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
  // zwrot podatku z IKZE: dochód + wpłata (suwak) + forma opodatkowania
  'ikze-zwrot': async () => {
    const { zwrotPodatku } = await import('./ikze');
    const { limit } = await import('./ike');
    return (el) => {
      const rok = +(el.dataset.rok ?? new Date().getFullYear());
      el.innerHTML = `<h3>Ile odzyskasz z IKZE?</h3>
        <label>Dochód roczny <output data-o="d"></output><input type="range" min="20000" max="300000" step="5000" value="${el.dataset.dochod ?? 90000}" data-i="d"></label>
        <label>Wpłata na IKZE <output data-o="w"></output><input type="range" min="0" max="${limit(rok, 'ikze')}" step="1" value="${el.dataset.wplata ?? limit(rok, 'ikze')}" data-i="w"></label>
        <div class="wz-wynik"><small>Zwrot podatku przy skali 12/32%</small><b data-o="z"></b><small data-o="l"></small></div>`;
      const i = (k: string) => el.querySelector<HTMLInputElement>(`[data-i="${k}"]`)!;
      const o = (k: string) => el.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
      const licz = () => {
        const d = +i('d').value, w = +i('w').value;
        o('d').textContent = zl(d); o('w').textContent = zl(w);
        const s = zwrotPodatku({ rok, forma: 'skala', podstawa: d, wplata: w });
        const l = zwrotPodatku({ rok, forma: 'liniowy', podstawa: d, wplata: w });
        o('z').textContent = zl(s.zwrot);
        o('l').textContent = `Na podatku liniowym: ${zl(l.zwrot)} · pełne wyliczenie w kalkulatorze IKZE`;
      };
      el.addEventListener('input', licz);
      licz();
    };
  },
};
