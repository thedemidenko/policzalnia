// Renta socjalna – ustawa o rencie socjalnej (tekst jednolity Dz.U. 2026 poz. 377): art. 4 – osoba pełnoletnia całkowicie
// niezdolna do pracy z powodu naruszenia sprawności organizmu przed 18. rokiem życia, w trakcie nauki do 25 lat albo
// w szkole doktorskiej; art. 6 – 100% najniższej renty z tytułu całkowitej niezdolności (od 1.03.2026: 1978,49 zł,
// M.P. 2026 poz. 220); art. 6a – dodatek dopełniający dla niezdolnych do samodzielnej egzystencji (od 1.03.2026: 2704,71 zł,
// M.P. 2026 poz. 153); art. 10 – zmniejszenie lub zawieszenie przy przychodzie jak w art. 104 ustawy FUS: ponad 70%
// przeciętnego wynagrodzenia zmniejszenie (najwyżej 989,41 zł), ponad 130% zawieszenie. Od 1.12.2026 progi liczone od
// 9317,01 zł, zaokrąglone w górę do 10 gr (art. 104 ust. 10 FUS, M.P. 2026 poz. 1157): 6522,00 zł i 12 112,20 zł.
import { nettoEmerytury } from './emerytura';

export const RENTA_2026 = 1978.49;
export const DODATEK_DOPELNIAJACY_2026 = 2704.71;
export const PROG_70 = 6522;
export const PROG_130 = 12112.2;
export const MAKS_ZMNIEJSZENIE = 989.41;

export const rentaSocjalna2027 = (wskaznik: number) => Math.round(RENTA_2026 * wskaznik) / 100;

export function dorabianie(przychod: number, renta = RENTA_2026) {
  if (przychod > PROG_130) return { status: 'zawieszona' as const, renta: 0, netto: 0 };
  const zmn = przychod > PROG_70 ? Math.min(przychod - PROG_70, MAKS_ZMNIEJSZENIE) : 0;
  const r = Math.round((renta - zmn) * 100) / 100;
  return { status: zmn > 0 ? ('zmniejszona' as const) : ('pelna' as const), renta: r, netto: nettoEmerytury(r) };
}
