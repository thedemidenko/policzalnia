// Zwolnienie na dziecko do 14 lat: art. 188 KP (Dz.U. 2026 poz. 1245) – 2 dni albo 16 godzin w roku.
// Na część etatu proporcjonalnie maleje tylko pula godzinowa, z zaokrągleniem w górę do pełnej godziny (§ 3).
export const DNI_188 = 2;
export const GODZINY_188 = 16;

export const pulaGodzin = (etat: number) => Math.ceil(Math.round(GODZINY_188 * Math.min(1, Math.max(0, etat)) * 100) / 100);

/** Porównanie dni i godzin przy danej dniówce z grafiku. */
export function dniCzyGodziny(etat: number, dniowka: number) {
  const godziny = pulaGodzin(etat), zDni = DNI_188 * dniowka;
  return { godziny, zDni, lepiej: zDni > godziny ? ('dni' as const) : zDni < godziny ? ('godziny' as const) : ('rowno' as const) };
}
