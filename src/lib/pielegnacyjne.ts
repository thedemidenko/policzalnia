// Świadczenie pielęgnacyjne – ustawa o świadczeniach rodzinnych (Dz.U. 2026 poz. 1240) art. 17: dla rodzica lub opiekuna
// dziecka do 18 lat z orzeczeniem o znacznym stopniu niepełnosprawności albo o niepełnosprawności ze wskazaniami (pkt 7 i 8);
// ust. 3a–3c – waloryzacja od 1 stycznia o wzrost płacy minimalnej, w górę do pełnych złotych; ust. 3e – +100% na drugie
// i kolejne dziecko; bez kryterium dochodowego i bez zakazu pracy (od 2024 r.). 2026: 3386 zł (M.P. 2025 poz. 1127),
// 2027: 3488 zł (M.P. 2026 poz. 1042). Składki emerytalne i rentowe od kwoty świadczenia finansuje gmina (art. 16 i 18
// ustawy o sus). Zwolnione z PIT (art. 21 ust. 1 pkt 8 ustawy o PIT).
export const SWIADCZENIE_PIELEGNACYJNE: Record<number, number> = { 2026: 3386, 2027: 3488 };

export function pielegnacyjne(rok: number, dzieci: number) {
  const kwota = SWIADCZENIE_PIELEGNACYJNE[rok] ?? SWIADCZENIE_PIELEGNACYJNE[2027];
  const n = Math.max(1, Math.floor(dzieci));
  const miesiecznie = kwota * n;
  return { kwota, miesiecznie, rocznie: miesiecznie * 12, skladkaEmerytalna: Math.round(miesiecznie * 0.1952 * 100) / 100 };
}

/** Waloryzacja: kwota × płaca minimalna (rok) / płaca minimalna (rok − 1), w górę do pełnych złotych. */
export const waloryzuj = (kwota: number, minNowa: number, minStara: number) => Math.ceil((kwota * minNowa) / minStara);
