import { places } from './places.js?v=9';

const ids = new Set(places.map(place => place.id));
export const harvest = {
  art: 'liwa', en: 'Dunes to dates', ar: 'من الرمال إلى التمور',
  stops: ['moreeb-dune', 'liwa-oasis', 'liwa-dates'],
  intro: {
    en: 'After the hill climb, follow the palms of Liwa Oasis to a local date shop in Madinat Zayed.',
    ar: 'بعد سباق صعود التل، اتبع نخيل واحة ليوا وصولاً إلى متجر تمور محلي في مدينة زايد.'
  }
};

export const routes = [
  harvest,
  { art: 'liwa', en: 'Oasis to dunes', ar: 'من الواحة إلى الكثبان', stops: ['al-meel-fort', 'liwa-oasis', 'moreeb-dune'] },
  { art: 'liwa', en: 'Liwa forts', ar: 'حصون ليوا', stops: ['al-meel-fort', 'mezairaa-fort', 'dhafeer-fort'] },
  { art: 'coast', en: 'Coast & islands', ar: 'الساحل والجزر', stops: ['mamsha-al-mugheirah', 'sir-bani-yas', 'delma-museum'] },
  { art: 'flavours', en: 'A taste of Liwa', ar: 'نكهات ليوا', stops: ['liwa-dates', 'jamr', 'qasr-al-sarab'] },
];

export function validIds(list) {
  return Array.isArray(list) ? [...new Set(list.filter(id => ids.has(id)))] : [];
}

export function parseTrip(hash) {
  if (!hash.startsWith('#trip=') || hash.length > 250) return [];
  const list = hash.slice(6).split(',');
  return validIds(list).length === list.length ? list : [];
}

export function matches(text, query) {
  const fold = value => value.normalize('NFD').replace(/[\p{M}ـ]/gu, '').replace(/ى/g, 'ي').toLowerCase();
  const haystack = fold(text);
  return fold(query.trim()).split(/\s+/).every(word => haystack.includes(word));
}

export function distance(stops) {
  const rad = Math.PI / 180;
  let km = 0;
  for (let i = 1; i < stops.length; i++) {
    const a = stops[i - 1], b = stops[i];
    const h = Math.sin((a.lat - b.lat) * rad / 2) ** 2 +
      Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin((a.lon - b.lon) * rad / 2) ** 2;
    km += 12742 * Math.asin(Math.sqrt(h));
  }
  return Math.round(km);
}
