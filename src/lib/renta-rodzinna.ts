// Renta rodzinna – ustawa o emeryturach i rentach z FUS (Dz.U. 2026 poz. 1533): art. 73 ust. 1 – 85% / 90% / 95% świadczenia
// zmarłego dla 1 / 2 / 3+ osób; art. 74 – jedna łączna renta dzielona po równo; art. 85 ust. 2 – nie mniej niż najniższa
// (od 1.03.2026: 1978,49 zł); art. 76 – dodatek dla sierot zupełnych (od 1.03.2026: 689,17 zł, M.P. 2026 poz. 220).
import { NAJNIZSZA } from './renta-wdowia';
import { nettoEmerytury } from './emerytura';

export const DODATEK_SIEROTY = 689.17;
const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export const procentRenty = (osoby: number) => (osoby <= 1 ? 0.85 : osoby === 2 ? 0.9 : 0.95);

export function obliczRenteRodzinna(swiadczenieZmarlego: number, osoby: number, sieroty = 0) {
  const n = Math.max(1, Math.round(osoby));
  const laczna = r2(Math.max(swiadczenieZmarlego * procentRenty(n), NAJNIZSZA));
  const naOsobe = r2(laczna / n);
  const dodatki = r2(Math.min(sieroty, n) * DODATEK_SIEROTY);
  return { laczna, naOsobe, procent: procentRenty(n) * 100, dodatki, najnizsza: laczna === NAJNIZSZA, nettoJednej: n === 1 ? nettoEmerytury(laczna) : null };
}
