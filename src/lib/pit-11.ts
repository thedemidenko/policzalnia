// PIT-11 → zeznanie za 2026 r. (skala, jedno źródło, bez ulg): dochód = przychód − koszty − składki społeczne (art. 26 PIT),
// podstawa i podatek zaokrąglone do pełnych złotych (art. 63 Ordynacji).
import { pit, podatekSkala } from './ikze';

export function rozliczPit11(x: { przychod: number; koszty: number; skladki: number; zaliczka: number }, rok = 2026) {
  const dochod = Math.max(0, x.przychod - x.koszty);
  const podstawa = Math.round(Math.max(0, dochod - x.skladki));
  const podatek = Math.round(podatekSkala(podstawa, pit(rok)));
  return { dochod, podstawa, podatek, wynik: Math.round(x.zaliczka) - podatek };
}
