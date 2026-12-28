// Działy wzorów pism pod /wzory/<dział>/. Adres pisma się nie zmienia, dział jest tylko w okruszkach i linkach.
export interface HubWzorow { url: string; nazwa: string; tytul: string; opis: string; sekcja: 'praca' | 'firma' | 'kredyty' | 'oszczedzanie'; pisma: string[] }
export const HUBY: Record<string, HubWzorow> = {
  praca: {
    url: '/wzory/praca/', nazwa: 'Praca', tytul: 'Pisma do pracodawcy', opis: 'Wypowiedzenie, urlopy, zaliczka i świadectwo pracy: wzory, terminy i doręczenie.', sekcja: 'praca',
    pisma: ['wypowiedzenie-umowy-o-prace', 'wypowiedzenie-umowy-zlecenia', 'wniosek-o-urlop', 'wniosek-o-urlop-macierzynski', 'wniosek-o-urlop-rodzicielski', 'wniosek-o-opieke-nad-dzieckiem', 'wniosek-o-urlop-szkoleniowy', 'wniosek-o-zaliczke-na-wynagrodzenie', 'wniosek-o-sprostowanie-swiadectwa-pracy', 'zawiadomienie-o-wypadku-w-drodze-do-pracy', 'rezygnacja-z-ppk'],
  },
};
export const hubWzoru = (slug: string): HubWzorow | undefined => Object.values(HUBY).find((h) => h.pisma.includes(slug));
