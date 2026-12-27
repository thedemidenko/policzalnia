/** Data przesunięta o n miesięcy; gdy dnia nie ma w miesiącu, bierze ostatni dzień miesiąca. */
export function dodajMiesiace(data: string, n: number): string {
  const [r, m, d] = data.split('-').map(Number);
  const i = r * 12 + m - 1 + n, rok = Math.floor(i / 12), mies = i % 12;
  const ost = new Date(Date.UTC(rok, mies + 1, 0)).getUTCDate();
  return new Date(Date.UTC(rok, mies, Math.min(d, ost))).toISOString().slice(0, 10);
}
