import { describe, it, expect } from 'vitest';
import { kosztyRozwodu, mediatorNiemajatkowa, mediatorMajatkowa, stawkaOdWartosci, type DaneRozwodu } from '../src/lib/koszty-rozwodu';

const baza: DaneRozwodu = {
  sprawa: 'rozwod', tryb: 'bez-winy', podzial: 'brak', podzialZgodny: false, majatek: 0,
  alimentyMalzonek: 0, eksmisja: false, mediacjaPosiedzen: 0, uzasadnienie: false, apelacja: false, pelnomocnik: 0,
};

describe('koszty rozwodu', () => {
  it('rozwód bez orzekania o winie: 600 na start, 300 zwrotu, 150 od drugiej strony', () => {
    const w = kosztyRozwodu(baza);
    expect(w.naStart).toBe(600);
    expect(w.zwrot).toBe(300);
    expect(w.odDrugiejStrony).toBe(150);
    expect(w.twojKoszt).toBe(150);
  });

  it('rozwód z orzekaniem o winie: bez zwrotu, scenariusze wygranej i przegranej', () => {
    const w = kosztyRozwodu({ ...baza, tryb: 'wina', pelnomocnik: 5000 });
    expect(w.zwrot).toBe(0);
    expect(w.twojKoszt).toBe(5600);
    expect(w.stawkaMin).toBe(720);
    expect(w.wygrana).toBe(1320);
    expect(w.przegrana).toBe(720);
  });

  it('podział majątku w wyroku – opłata pobierana w wyroku, nie z pozwem', () => {
    const w = kosztyRozwodu({ ...baza, podzial: 'w-wyroku', majatek: 600000 });
    expect(w.naStart).toBe(600);
    expect(w.podzialWWyroku).toBe(1000);
    expect(w.stawkaPodzial).toBe(10800); // udział 300 000 zł
    const z = kosztyRozwodu({ ...baza, podzial: 'osobno', podzialZgodny: true, majatek: 600000 });
    expect(z.naStart).toBe(900);
    expect(z.stawkaPodzial).toBe(5400);
  });

  it('alimenty na małżonka – opłata stosunkowa od 12 rat, eksmisja 200 zł', () => {
    const w = kosztyRozwodu({ ...baza, tryb: 'wina', alimentyMalzonek: 1000, eksmisja: true });
    expect(w.alimentyWps).toBe(12000);
    expect(w.oplataAlimenty).toBe(750);
    expect(w.oplataEksmisja).toBe(200);
  });

  it('separacja na zgodny wniosek – 100 zł, bez zwrotu i bez dodatkowych opłat', () => {
    const w = kosztyRozwodu({ ...baza, sprawa: 'separacja-zgodna', tryb: 'wina', alimentyMalzonek: 500 });
    expect(w.naStart).toBe(100);
    expect(w.tryb).toBe('bez-winy');
    expect(w.zwrot).toBe(0);
    expect(w.oplataAlimenty).toBe(0);
    expect(w.twojKoszt).toBe(100);
  });

  it('mediator, uzasadnienie i apelacja', () => {
    expect(mediatorNiemajatkowa(0)).toBe(0);
    expect(mediatorNiemajatkowa(1)).toBe(300);
    expect(mediatorNiemajatkowa(3)).toBe(700);
    expect(mediatorNiemajatkowa(6)).toBe(900);
    expect(mediatorMajatkowa(10000)).toBe(300);
    expect(mediatorMajatkowa(150000)).toBe(3000);
    expect(mediatorMajatkowa(500000)).toBe(7000);
    expect(mediatorMajatkowa(2000000)).toBe(8000);
    const w = kosztyRozwodu({ ...baza, mediacjaPosiedzen: 2, uzasadnienie: true, apelacja: true });
    expect(w.mediacja).toBe(500);
    expect(w.apelacja).toBe(500);
    expect(w.twojKoszt).toBe(150 + 250 + 100 + 500);
  });

  it('stawki minimalne od wartości', () => {
    expect(stawkaOdWartosci(400)).toBe(90);
    expect(stawkaOdWartosci(50000)).toBe(3600);
    expect(stawkaOdWartosci(50001)).toBe(5400);
    expect(stawkaOdWartosci(6000000)).toBe(25000);
  });
});
