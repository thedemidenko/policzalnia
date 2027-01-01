// Opóźniony lub odwołany lot: odszkodowanie, powód i ostatni dzień na pozew.
// Rozporządzenie (WE) nr 261/2004 art. 7 (250/400/600 euro, odległość po ortodromie do miejsca docelowego); próg 3 godzin – TSUE C-402/07;
//   lot poza UE dłuższy niż 3500 km i opóźnienie poniżej 4 godzin – 300 euro (art. 7 ust. 2 lit. c, C-402/07 pkt 63, Your Europe).
// Od 23 października 2027 r. rozporządzenie (UE) 2026/2202: te same kwoty, wniosek do linii w 9 miesięcy.
// Prawo lotnicze (t.j. Dz.U. 2026 poz. 1407) art. 205c ust. 7 – roczne przedawnienie.
// Współrzędne lotnisk: OurAirports (domena publiczna), pobrane 1 stycznia 2027 r.
import { dodajMiesiace } from './daty';

/** średni kurs euro NBP z 31 grudnia 2026 r., tabela 253/A/NBP/2026 */
export const KURS_EUR = 4.4405;
export const NOWE_ZASADY = '2027-10-23';
export const MIESIACE_WNIOSKU = 9;

export interface Lotnisko { kod: string; nazwa: string; lat: number; lon: number; /** UE, Islandia, Norwegia, Szwajcaria */ ue: boolean }
const l = (kod: string, nazwa: string, lat: number, lon: number, ue = 1): Lotnisko => ({ kod, nazwa, lat, lon, ue: !!ue });

export const POLSKIE: Lotnisko[] = [
  l('WAW', 'Warszawa Chopin', 52.166, 20.967),
  l('WMI', 'Warszawa Modlin', 52.451, 20.652),
  l('KRK', 'Kraków', 50.078, 19.785),
  l('KTW', 'Katowice', 50.476, 19.081),
  l('GDN', 'Gdańsk', 54.378, 18.466),
  l('WRO', 'Wrocław', 51.104, 16.882),
  l('POZ', 'Poznań', 52.422, 16.823),
  l('RZE', 'Rzeszów', 50.11, 22.024),
  l('LUZ', 'Lublin', 51.24, 22.713),
  l('SZZ', 'Szczecin', 53.585, 14.902),
  l('BZG', 'Bydgoszcz', 53.097, 17.978),
  l('LCJ', 'Łódź', 51.722, 19.398),
  l('RDO', 'Radom', 51.389, 21.215),
  l('SZY', 'Olsztyn-Mazury', 53.482, 20.938),
  l('IEG', 'Zielona Góra', 52.139, 15.799),
];

export const ZAGRANICZNE: Lotnisko[] = [
  l('AGA', 'Agadir', 30.322, -9.412, 0),
  l('ALC', 'Alicante', 38.282, -0.558),
  l('AMS', 'Amsterdam', 52.309, 4.764),
  l('AYT', 'Antalya', 36.899, 30.801, 0),
  l('ATH', 'Ateny', 37.936, 23.945),
  l('BKK', 'Bangkok', 13.681, 100.747, 0),
  l('BCN', 'Barcelona', 41.297, 2.078),
  l('BRI', 'Bari', 41.139, 16.761),
  l('BSL', 'Bazylea', 47.601, 7.521),
  l('BGO', 'Bergen', 60.293, 5.218),
  l('BER', 'Berlin', 52.362, 13.502),
  l('BLQ', 'Bolonia', 44.535, 11.289),
  l('BJV', 'Bodrum', 37.249, 27.664, 0),
  l('CRL', 'Bruksela Charleroi', 50.462, 4.46),
  l('BRU', 'Bruksela Zaventem', 50.901, 4.484),
  l('BUD', 'Budapeszt', 47.43, 19.262),
  l('BOJ', 'Burgas', 42.57, 27.515),
  l('CUN', 'Cancún', 21.041, -86.873, 0),
  l('CTA', 'Katania', 37.467, 15.066),
  l('ORD', 'Chicago O’Hare', 41.979, -87.905, 0),
  l('CMB', 'Kolombo', 7.181, 79.884, 0),
  l('DLM', 'Dalaman', 36.713, 28.793, 0),
  l('DJE', 'Dżerba', 33.875, 10.777, 0),
  l('DTM', 'Dortmund', 51.518, 7.612),
  l('DOH', 'Doha', 25.273, 51.608, 0),
  l('DXB', 'Dubaj', 25.25, 55.371, 0),
  l('DUB', 'Dublin', 53.429, -6.262),
  l('DBV', 'Dubrownik', 42.562, 18.266),
  l('EDI', 'Edynburg', 55.95, -3.372, 0),
  l('NBE', 'Enfidha (Hammamet)', 36.076, 10.439, 0),
  l('EVN', 'Erywań', 40.149, 44.398, 0),
  l('FAO', 'Faro', 37.016, -7.971),
  l('FRA', 'Frankfurt', 50.027, 8.558),
  l('FUE', 'Fuerteventura', 28.453, -13.864),
  l('GVA', 'Genewa', 46.238, 6.109),
  l('LPA', 'Gran Canaria', 27.932, -15.387),
  l('HAM', 'Hamburg', 53.63, 9.988),
  l('HEL', 'Helsinki', 60.318, 24.963),
  l('HRG', 'Hurghada', 27.177, 33.797, 0),
  l('IST', 'Stambuł', 41.275, 28.732, 0),
  l('CFU', 'Korfu', 39.601, 19.912),
  l('CPH', 'Kopenhaga', 55.618, 12.656),
  l('KGS', 'Kos', 36.795, 27.091),
  l('HER', 'Kreta Heraklion', 35.34, 25.18),
  l('CHQ', 'Kreta Chania', 35.531, 24.151),
  l('KUT', 'Kutaisi', 42.177, 42.485, 0),
  l('LCA', 'Larnaka', 34.875, 33.625),
  l('ACE', 'Lanzarote', 28.945, -13.605),
  l('LIS', 'Lizbona', 38.781, -9.136),
  l('LTN', 'Londyn Luton', 51.875, -0.368, 0),
  l('STN', 'Londyn Stansted', 51.885, 0.235, 0),
  l('LHR', 'Londyn Heathrow', 51.471, -0.46, 0),
  l('FNC', 'Madera Funchal', 32.698, -16.775),
  l('MAD', 'Madryt', 40.493, -3.572),
  l('PMI', 'Majorka', 39.552, 2.739),
  l('AGP', 'Malaga', 36.678, -4.5),
  l('MLE', 'Malediwy Male', 4.192, 73.529, 0),
  l('MLA', 'Malta', 35.846, 14.492),
  l('MAN', 'Manchester', 53.349, -2.28, 0),
  l('RAK', 'Marrakesz', 31.605, -8.036, 0),
  l('RMF', 'Marsa Alam', 25.556, 34.592, 0),
  l('BGY', 'Mediolan Bergamo', 45.669, 9.709),
  l('MXP', 'Mediolan Malpensa', 45.631, 8.728),
  l('MIR', 'Monastyr', 35.758, 10.755, 0),
  l('MUC', 'Monachium', 48.354, 11.786),
  l('NAP', 'Neapol', 40.886, 14.291),
  l('NCE', 'Nicea', 43.658, 7.216),
  l('JFK', 'Nowy Jork JFK', 40.639, -73.779, 0),
  l('EWR', 'Nowy Jork Newark', 40.689, -74.171, 0),
  l('OSL', 'Oslo Gardermoen', 60.194, 11.1),
  l('TRF', 'Oslo Torp', 59.187, 10.259),
  l('PMO', 'Palermo', 38.176, 13.091),
  l('PFO', 'Pafos', 34.718, 32.486),
  l('BVA', 'Paryż Beauvais', 49.454, 2.113),
  l('CDG', 'Paryż CDG', 49.009, 2.554),
  l('HKT', 'Phuket', 8.113, 98.317, 0),
  l('TGD', 'Podgorica', 42.359, 19.252, 0),
  l('OPO', 'Porto', 41.248, -8.681),
  l('PRG', 'Praga', 50.101, 14.26),
  l('PUJ', 'Punta Cana', 18.567, -68.365, 0),
  l('KEF', 'Reykjavik Keflavik', 63.985, -22.606),
  l('RHO', 'Rodos', 36.405, 28.086),
  l('CIA', 'Rzym Ciampino', 41.799, 12.595),
  l('FCO', 'Rzym Fiumicino', 41.805, 12.252),
  l('SKG', 'Saloniki', 40.519, 22.97),
  l('ICN', 'Seul', 37.469, 126.451, 0),
  l('SVQ', 'Sewilla', 37.418, -5.893),
  l('SSH', 'Szarm el-Szejk', 27.977, 34.395, 0),
  l('SPU', 'Split', 43.539, 16.298),
  l('ARN', 'Sztokholm Arlanda', 59.648, 17.929),
  l('TFS', 'Teneryfa Południe', 28.044, -16.573),
  l('TLV', 'Tel Awiw', 32.011, 34.887, 0),
  l('TBS', 'Tbilisi', 41.669, 44.955, 0),
  l('TIA', 'Tirana', 41.415, 19.721, 0),
  l('NRT', 'Tokio Narita', 35.769, 140.389, 0),
  l('YYZ', 'Toronto', 43.676, -79.629, 0),
  l('VLC', 'Walencja', 39.489, -0.481),
  l('VAR', 'Warna', 43.232, 27.825),
  l('VCE', 'Wenecja', 45.505, 12.352),
  l('VIE', 'Wiedeń', 48.11, 16.57),
  l('SID', 'Wyspa Sal', 16.741, -22.949, 0),
  l('ZTH', 'Zakintos', 37.751, 20.884),
  l('ZNZ', 'Zanzibar', -6.222, 39.225, 0),
  l('ZAD', 'Zadar', 44.097, 15.354),
  l('ZRH', 'Zurych', 47.458, 8.548),
].sort((a, b) => a.nazwa.localeCompare(b.nazwa, 'pl'));

/** odległość po ortodromie w kilometrach */
export function odleglosc(a: Lotnisko, b: Lotnisko): number {
  const r = Math.PI / 180;
  const h = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lon - a.lon) * r) / 2) ** 2;
  return Math.round(2 * 6371 * Math.asin(Math.sqrt(h)));
}

/** odszkodowanie w euro na osobę; `opoznienie` – godziny przy przylocie do miejsca docelowego */
export function odszkodowanie(km: number, wewnatrzUe: boolean, opoznienie: number): number {
  if (opoznienie < 3) return 0;
  if (km <= 1500) return 250;
  if (wewnatrzUe || km <= 3500) return 400;
  return opoznienie < 4 ? 300 : 600;
}

export type Powod = 'awaria' | 'zaloga' | 'strajk-linii' | 'pogoda' | 'kontrola' | 'strajk-lotniska' | 'nieznany';
/** czy odszkodowanie zwykle się należy; null = linia musi dopiero podać i udowodnić powód */
export const NALEZY: Record<Powod, boolean | null> = {
  awaria: true, zaloga: true, 'strajk-linii': true, pogoda: false, kontrola: false, 'strajk-lotniska': false, nieznany: null,
};

export const wZlotych = (eur: number) => Math.round(eur * KURS_EUR);
/** roszczenie przedawnia się po roku od lotu (bez doliczania czasu reklamacji) */
export const ostatniDzien = (lot: string) => dodajMiesiace(lot, 12);
/** ostatni dzień na wniosek do linii według nowych zasad; null dla lotów przed 23 października 2027 r. */
export const ostatniDzienWniosku = (lot: string) => (lot >= NOWE_ZASADY ? dodajMiesiace(lot, MIESIACE_WNIOSKU) : null);
