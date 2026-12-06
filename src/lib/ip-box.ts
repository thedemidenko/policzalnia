// IP Box – ustawa o PIT (tekst jednolity Dz.U. 2026 poz. 592) art. 30ca: 5% od kwalifikowanego dochodu z kwalifikowanego
// prawa własności intelektualnej (m.in. autorskie prawo do programu komputerowego wytworzonego w ramach działalności B+R);
// kwalifikowany dochód = dochód z IP × nexus, nexus = (a + b) × 1,3 / (a + b + c + d), najwyżej 1 (ust. 4–6).
// Pozostały dochód – według wybranej formy (liniowy 19% albo skala). Podatek w pełnych złotych (art. 63 Ordynacji).
const zl0 = (n: number) => Math.floor(Math.max(0, n) + 0.5);

export interface KosztyNexus { a: number; b?: number; c?: number; d?: number }

export function nexus(k: KosztyNexus): number {
  const a = Math.max(0, k.a), b = Math.max(0, k.b ?? 0), c = Math.max(0, k.c ?? 0), d = Math.max(0, k.d ?? 0);
  const mian = a + b + c + d;
  if (!mian) return 1;
  return Math.min(1, ((a + b) * 1.3) / mian);
}

export function ipBox(x: { dochodIp: number; koszty: KosztyNexus; stawkaZwykla?: number }) {
  const n = nexus(x.koszty);
  const kwalifikowany = zl0(Math.max(0, x.dochodIp) * n);
  const reszta = Math.max(0, x.dochodIp) - kwalifikowany;
  const stawka = x.stawkaZwykla ?? 0.19;
  const podatekIp = zl0(kwalifikowany * 0.05);
  const podatekReszta = zl0(reszta * stawka);
  const bezIpBox = zl0(Math.max(0, x.dochodIp) * stawka);
  return { nexus: Math.round(n * 10000) / 10000, kwalifikowany, reszta: Math.round(reszta * 100) / 100, podatekIp, podatekReszta, razem: podatekIp + podatekReszta, bezIpBox, oszczednosc: bezIpBox - podatekIp - podatekReszta };
}

// Korekta za lata wstecz: zeznanie można skorygować (art. 81 Ordynacji), dopóki zobowiązanie się nie przedawniło – 5 lat
// od końca roku, w którym upłynął termin płatności (art. 70 § 1), czyli PIT za rok R do 31 grudnia roku R + 6;
// w tym samym terminie wygasa prawo do stwierdzenia nadpłaty (art. 79 § 2).
export const ostatniDzienKorekty = (rok: number) => `${rok + 6}-12-31`;

export function korektaWstecz(x: { lata: { rok: number; dochodIp: number }[]; stawkaZwykla: number; nexus?: number; dzis: string }) {
  const n = Math.min(1, Math.max(0, x.nexus ?? 1));
  const wiersze = x.lata.filter((l) => l.rok >= 2019).map((l) => {
    const do_ = ostatniDzienKorekty(l.rok);
    const mozliwa = x.dzis <= do_;
    const d = Math.max(0, l.dochodIp), kwal = zl0(d * n);
    const oszczednosc = zl0(d * x.stawkaZwykla) - zl0(kwal * 0.05) - zl0((d - kwal) * x.stawkaZwykla);
    return { rok: l.rok, korektaDo: do_, mozliwa, zwrot: mozliwa ? oszczednosc : 0, przepadlo: mozliwa ? 0 : oszczednosc };
  });
  return { wiersze, razem: wiersze.reduce((s, w) => s + w.zwrot, 0), przepadlo: wiersze.reduce((s, w) => s + w.przepadlo, 0) };
}
