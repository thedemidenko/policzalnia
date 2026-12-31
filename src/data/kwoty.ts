// „Ile wynosi w 2027?” – gotowe kwoty na stronie głównej i w działach. Kwoty biorą się z tych samych danych co kalkulatory,
// więc po zmianie stawki zmieniają się tu same. Test tests/kwoty.test.ts sprawdza linki, długości i zgodność z danymi.
import { ROK } from '../lib/terminy';
import { MINIMALNA } from '../lib/emerytura';
import { WARIANTY } from '../lib/waloryzacja';
import { placaMinimalna, obliczRok } from '../lib/wynagrodzenie';
import { stawkaGodzinowaMin } from '../lib/zlecenie';
import { KWOTA_800 } from '../lib/800-plus';
import { KWOTA as BABCIOWE, KWOTA_DOM } from '../lib/aktywny-rodzic';
import { PROG_BECIKOWE } from '../lib/becikowe';
import { KINDERGELD, KINDERGELD_PEWNY } from '../lib/kindergeld';
import { DODATEK_2026 } from '../lib/pielegnacyjny';
import { SWIADCZENIE_PIELEGNACYJNE } from '../lib/pielegnacyjne';
import { KWOTA_ZASILKU } from '../lib/zasilek-pogrzebowy';
import { kwotaKrus } from '../lib/emerytura-krus';
import { odpisPodstawowy } from '../lib/swiadczenie-urlopowe';
import { kwotyNa } from '../lib/zasilek-bezrobotny';
import { parametry, skladki } from '../lib/maly-zus';
import { LIMIT_VAT } from '../lib/zwolnienie-vat';
import { KWOTA_WOLNA, PROG } from '../lib/kwota-wolna';
import { LIMITY as LIMITY_AUTA } from '../lib/leasing';
import { LIMITY as LIMITY_IKE } from '../lib/ike';
import { TOKENY } from '../lib/wskazniki';

const NB = '\u00a0';
/** 4950 zł, 32,30 zł, 300 990 zł – grosze tylko wtedy, gdy są */
export const zl = (n: number) => `${n.toLocaleString('pl-PL', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2, useGrouping: Math.abs(n) >= 10000 }).replace(/\s/g, NB)}${NB}zł`;
const DZIS = new Date().toISOString().slice(0, 10);
const min = placaMinimalna(ROK);
const zus = parametry(ROK)!;
const duzy = skladki(zus.max, {}, zus.placa);
const ike = LIMITY_IKE[String(ROK)];
const urlopowe = odpisPodstawowy(ROK);
/** Kwoty waloryzowane 1 marca: dopóki nie ma komunikatu ZUS, podajemy widełki. */
const poMarcu = (k: number) => { const w = WARIANTY.map((v) => Math.round((k * v.wskaznik) / 100)); return `od marca ok. ${Math.min(...w)}–${Math.max(...w)}${NB}zł`; };

export interface Kwota { id: string; sekcja: 'praca' | 'firma' | 'kredyty' | 'oszczedzanie'; nazwa: string; kwota: string; opis: string; href: string }

export const KWOTY: Kwota[] = [
  { id: 'placa', sekcja: 'praca', nazwa: 'Płaca minimalna', kwota: zl(min), opis: `brutto, na rękę ${zl(obliczRok({ rok: ROK, brutto: min, pit2: 300 }).miesiace[0].netto)}`, href: '/poradniki/placa-minimalna/' },
  { id: 'godzina', sekcja: 'praca', nazwa: 'Stawka godzinowa', kwota: zl(stawkaGodzinowaMin(ROK)), opis: 'najniższa na zleceniu, brutto', href: '/praca/umowa-zlecenie/' },
  { id: '800', sekcja: 'praca', nazwa: '800 plus', kwota: zl(KWOTA_800), opis: 'co miesiąc, bez progu dochodu', href: '/poradniki/800-plus/' },
  { id: 'becikowe', sekcja: 'praca', nazwa: 'Becikowe', kwota: zl(1000), opis: `przy dochodzie do ${zl(PROG_BECIKOWE)} na osobę`, href: '/poradniki/becikowe/' },
  { id: 'babciowe', sekcja: 'praca', nazwa: 'Babciowe', kwota: zl(BABCIOWE), opis: `gdy rodzice pracują, w domu ${zl(KWOTA_DOM)}`, href: '/poradniki/aktywny-rodzic/' },
  { id: 'kindergeld', sekcja: 'praca', nazwa: 'Kindergeld', kwota: `${KINDERGELD[KINDERGELD_PEWNY[2027] ? 2027 : 2026]}${NB}€`, opis: KINDERGELD_PEWNY[2027] ? 'na dziecko co miesiąc' : `rząd Niemiec planuje ${KINDERGELD[2027]}${NB}€`, href: '/poradniki/kindergeld/' },
  { id: 'urlopowe', sekcja: 'praca', nazwa: 'Świadczenie urlopowe', kwota: `do ${zl(urlopowe ?? odpisPodstawowy(ROK - 1)!)}`, opis: urlopowe ? 'limit przy pełnym etacie' : `limit z ${ROK - 1} r., nowy poda GUS w lutym`, href: '/poradniki/swiadczenie-urlopowe/' },
  { id: 'bezrobotny', sekcja: 'praca', nazwa: 'Zasiłek dla bezrobotnych', kwota: zl(kwotyNa(DZIS).pierwsze), opis: `brutto przez 90 dni, potem ${zl(kwotyNa(DZIS).kolejne)}`, href: '/praca/zasilek-dla-bezrobotnych/' },
  { id: 'najnizsza', sekcja: 'praca', nazwa: 'Najniższa emerytura', kwota: zl(MINIMALNA), opis: poMarcu(MINIMALNA), href: '/praca/waloryzacja-emerytur/' },
  { id: 'socjalna', sekcja: 'praca', nazwa: 'Renta socjalna', kwota: zl(MINIMALNA), opis: poMarcu(MINIMALNA), href: '/poradniki/renta-socjalna/' },
  { id: 'krus', sekcja: 'praca', nazwa: 'Emerytura z KRUS', kwota: zl(kwotaKrus(25)), opis: 'brutto po 25 latach składek', href: '/poradniki/emerytura-krus/' },
  { id: 'pielegnacyjny', sekcja: 'praca', nazwa: 'Dodatek pielęgnacyjny', kwota: zl(DODATEK_2026), opis: poMarcu(DODATEK_2026), href: '/poradniki/dodatek-pielegnacyjny/' },
  { id: 'pielegnacyjne', sekcja: 'praca', nazwa: 'Świadczenie pielęgnacyjne', kwota: zl(SWIADCZENIE_PIELEGNACYJNE[ROK]), opis: 'co miesiąc na dziecko z orzeczeniem', href: '/poradniki/swiadczenie-pielegnacyjne/' },
  { id: 'pogrzebowy', sekcja: 'praca', nazwa: 'Zasiłek pogrzebowy', kwota: zl(KWOTA_ZASILKU), opis: 'cała kwota dla rodziny', href: '/poradniki/zasilek-pogrzebowy/' },

  { id: 'zus', sekcja: 'firma', nazwa: 'Duży ZUS', kwota: zl(duzy.razem), opis: 'z chorobową, bez zdrowotnej', href: '/firma/skladki-zus/' },
  { id: 'zdrowotna', sekcja: 'firma', nazwa: 'Najniższa zdrowotna', kwota: TOKENY[`zdr_min${ROK % 100}`], opis: 'skala i liniowy, od lutego', href: '/firma/skladka-zdrowotna/' },
  { id: 'vat', sekcja: 'firma', nazwa: 'Limit zwolnienia z VAT', kwota: zl(LIMIT_VAT), opis: 'sprzedaż w ciągu roku', href: '/poradniki/zwolnienie-z-vat/' },
  { id: 'prog', sekcja: 'firma', nazwa: 'Drugi próg podatkowy', kwota: zl(PROG), opis: 'dochód w roku, powyżej 32%', href: '/poradniki/drugi-prog-podatkowy/' },
  { id: 'wolna', sekcja: 'firma', nazwa: 'Kwota wolna od podatku', kwota: zl(KWOTA_WOLNA), opis: 'dochód w roku bez PIT', href: '/poradniki/kwota-wolna-od-podatku/' },
  { id: 'limit30', sekcja: 'firma', nazwa: 'Limit 30-krotności ZUS', kwota: TOKENY[`l${ROK % 100}`], opis: 'powyżej bez emerytalnej i rentowej', href: '/wskazniki/limity-zus/' },

  { id: 'stopa', sekcja: 'kredyty', nazwa: 'Stopa referencyjna NBP', kwota: TOKENY.ref, opis: `od ${TOKENY.ref_od}`, href: '/wskazniki/stopy-procentowe-nbp/' },
  { id: 'maks', sekcja: 'kredyty', nazwa: 'Najwyższe odsetki kredytu', kwota: TOKENY.max_kap, opis: 'rocznie, więcej bank nie może', href: '/kredyty/kredyt-gotowkowy/' },
  { id: 'auto', sekcja: 'kredyty', nazwa: 'Limit na auto w leasingu', kwota: zl(LIMITY_AUTA.spalinowy), opis: 'spalinowe, tyle wejdzie w koszty', href: '/kredyty/leasing/' },

  { id: 'ike', sekcja: 'oszczedzanie', nazwa: 'Limit wpłat na IKE', kwota: zl(ike.ike), opis: 'na cały rok', href: '/oszczedzanie/ike/' },
  { id: 'ikze', sekcja: 'oszczedzanie', nazwa: 'Limit wpłat na IKZE', kwota: zl(ike.ikze), opis: `w firmie ${zl(ike.ikzeJdg)}`, href: '/oszczedzanie/ikze/' },
  { id: 'belka', sekcja: 'oszczedzanie', nazwa: 'Podatek Belki', kwota: '19%', opis: 'od zysku z lokat i obligacji', href: '/oszczedzanie/podatek-belki/' },
];

/** Kwoty na stronie głównej – strony, które w Google są najbliżej czołówki, i najczęściej szukane stawki. */
export const KWOTY_GLOWNA = ['placa', 'godzina', '800', 'becikowe', 'babciowe', 'kindergeld', 'urlopowe', 'socjalna', 'pielegnacyjny', 'krus', 'zus', 'prog'];
export const kwotyGlowna = KWOTY_GLOWNA.map((id) => KWOTY.find((k) => k.id === id)!);
