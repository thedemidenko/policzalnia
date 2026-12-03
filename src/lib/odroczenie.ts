// Zawieszenie rat: cała rata (odsetki doliczane do kapitału) albo sama część kapitałowa. Po przerwie: dłuższy okres (te same raty) albo ten sam okres (wyższa rata).
import { r2 } from './format';
import { rataRowna } from './nadplata';

export interface DaneOdroczenia { saldo: number; stopa: number; miesiace: number; przerwa: number; co: 'cala' | 'kapital'; potem: 'okres' | 'rata' }
export function odrocz(d: DaneOdroczenia) {
  const r = d.stopa / 1200, rata = r2(rataRowna(d.saldo, r, d.miesiace));
  const wTrakcie = d.co === 'kapital' ? r2(d.saldo * r) : 0;
  const saldoPo = d.co === 'kapital' ? d.saldo : r2(d.saldo * Math.pow(1 + r, d.przerwa));
  // „okres” – koniec spłaty przesuwa się o długość przerwy; „rata” – koniec bez zmian
  const n = Math.max(1, d.potem === 'okres' ? d.miesiace : d.miesiace - d.przerwa);
  const rataPo = r2(rataRowna(saldoPo, r, n));
  const koszt = r2(wTrakcie * d.przerwa + rataPo * n - rata * d.miesiace);
  return { rata, wTrakcie, saldoPo, rataPo, n, ulga: r2((rata - wTrakcie) * d.przerwa), koszt };
}
