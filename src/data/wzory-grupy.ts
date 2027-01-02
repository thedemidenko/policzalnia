// Podział wzorów na /wzory/ i w menu. Każde pismo jest w dokładnie jednej grupie (tests/menu.test.ts).
export interface GrupaWzorow { id: string; nazwa: string; url?: string; pisma: string[] }
export const GRUPY_WZOROW: GrupaWzorow[] = [
  { id: 'praca', nazwa: 'Praca', url: '/wzory/praca/', pisma: ['wypowiedzenie-umowy-o-prace', 'wypowiedzenie-umowy-zlecenia', 'wniosek-o-urlop', 'wniosek-o-zaliczke-na-wynagrodzenie', 'wniosek-o-sprostowanie-swiadectwa-pracy', 'wniosek-o-urlop-szkoleniowy', 'zawiadomienie-o-wypadku-w-drodze-do-pracy', 'rezygnacja-z-ppk'] },
  { id: 'rodzina', nazwa: 'Dziecko i rodzina', pisma: ['wniosek-o-urlop-macierzynski', 'wniosek-o-urlop-rodzicielski', 'wniosek-o-opieke-nad-dzieckiem', 'wniosek-o-zasilek-celowy', 'wniosek-o-separacje'] },
  { id: 'pieniadze', nazwa: 'Pieniądze i długi', pisma: ['wezwanie-do-zaplaty', 'umowa-pozyczki', 'wniosek-o-zwrot-prowizji', 'wniosek-o-restrukturyzacje-kredytu'] },
  { id: 'mieszkanie', nazwa: 'Mieszkanie', pisma: ['wypowiedzenie-umowy-najmu', 'wezwanie-do-zwrotu-kaucji'] },
  { id: 'podatki', nazwa: 'Podatki', pisma: ['czynny-zal', 'wniosek-o-raty-podatku'] },
];
/** Pisma w menu: po dwa najczęstsze z grupy. */
export const WZORY_MENU = GRUPY_WZOROW.map((g) => ({ ...g, pisma: g.pisma.slice(0, g.id === 'praca' ? 4 : 3) }));
