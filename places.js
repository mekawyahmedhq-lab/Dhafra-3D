// Great-circle distance and 8-point direction from central Abu Dhabi city, for trip planning.
export function fromAbuDhabi(lat, lon) {
  const r = Math.PI / 180, lat0 = 24.4539 * r, lat1 = lat * r, dLon = (lon - 54.3773) * r;
  const a = Math.sin((lat1 - lat0) / 2) ** 2 + Math.cos(lat0) * Math.cos(lat1) * Math.sin(dLon / 2) ** 2;
  const bearing = Math.atan2(Math.sin(dLon) * Math.cos(lat1), Math.cos(lat0) * Math.sin(lat1) - Math.sin(lat0) * Math.cos(lat1) * Math.cos(dLon)) / r;
  const directions = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];
  return { km: Math.round(12742 * Math.asin(Math.sqrt(a)) / 5) * 5, direction: directions[Math.round((bearing + 360) / 45) % 8] };
}

// English and Arabic guides checked on 19 December 2026. Festival programmes
// and shop stock change, so the cards link to organisers and operators.
const bilingual = (source, sourceAr = source.replace('/en/', '/ar/')) => ({ source, sourceAr });
const oasis = bilingual("https://abudhabiculture.ae/en/Cultural-Heritage/Tangible/Cultural-Landscapes-And-Oases/Liwa-Oasis");
const desert = bilingual("https://visitabudhabi.ae/en/things-to-do/itineraries/desert-traditions");
const harvestMarket = bilingual("https://www.mediaoffice.abudhabi/en/arts-culture/22nd-liwa-dates-festival-attracts-record-breaking-participation-and-visitor-numbers/");
const moreeb = bilingual("https://visitabudhabi.ae/en/things-to-do/nature-and-wildlife/natural-wonders/tel-moreeb/");
const festival = bilingual("https://visitabudhabi.ae/en/events/liwa-international-festival");
const forts = bilingual("https://liwainternationalfestival.ae/en/experience-liwa");
const island = bilingual("https://visitabudhabi.ae/en/where-to-go/islands/sir-bani-yas-island");
const resort = bilingual("https://visitabudhabi.ae/en/things-to-do/adventure/desert/qasr-al-sarab");
const museum = bilingual("https://visitabudhabi.ae/en/things-to-do/culture/museums-and-art/delma-museum");
const boardwalk = bilingual(
  "https://visitabudhabi.ae/en/where-to-go/marinas-waterfronts/mamsha-al-mugheirah",
  "https://www.mediaoffice.abudhabi/ar/tourism/hamdan-bin-zayed-inaugurates-new-waterfront-destinations-in-aldhafra0-mugheirah-bay-and-mamsha-almugheirah/"
);
const mezairaBox = bilingual("https://liwadates.com/product/mezaira-box/", "https://liwadates.com/ar/product/صندوق-مزيرعة/");
const pickup = bilingual("https://liwadates.com/our-shops/", "https://liwadates.com/ar/محلاتنا/");
const restaurant = bilingual("https://aldhafraresort.com/eat-drink/jamr-restaurant/", "https://aldhafraresort.com/ae/eat-drink/jamr-restaurant/");
const restoration = bilingual("https://www.mediaoffice.abudhabi/en/tourism/sultan-bin-hamdan-bin-zayed-visits-project-02-at-mzeerah-fort-in-al-dhafra-region/");

export const places = [
  {
    id: "liwa-oasis",
    name: "Liwa Oasis",
    category: "nature",
    area: "Liwa",
    lat: 23.13231, lon: 53.79662,
    summary: "Date palms trace a green crescent along the edge of the Empty Quarter.",
    detail: "Groundwater feeds date gardens along more than 100 kilometres of oasis. Start in Mezaira’a, marked here. In summer, growers bring fresh, partly ripe dates called rutab to the Liwa Dates Festival.",
    photo: "assets/liwa-oasis.webp",
    photoCredit: "Josephyousry · CC BY-SA 4.0",
    photoSource: "https://commons.wikimedia.org/wiki/File:Liwa_Oasis_palm_trees_with_the_desert_view.jpg",
    photoAlt: "Dark rows of date palms growing between sand dunes in Liwa Oasis",
    ...oasis,
    sourceName: "Abu Dhabi Culture",
    activities: [
      { text: "Return for the summer rutab market at the Liwa Dates Festival", ...harvestMarket },
      { text: "See a falconry demonstration on a morning safari", ...desert },
    ],
  },
  {
    id: "moreeb-dune",
    name: "Moreeb Dune",
    category: "landmarks",
    area: "Liwa",
    lat: 22.9805, lon: 53.78659,
    summary: "A steep wall of sand rises above the home of Liwa’s famous hill climb.",
    detail: "Also called Tel Moreeb, the dune hosts the hill climb at Liwa International Festival. A paved road reaches its base year-round. During the festival, the nearby souk brings together Emirati craftspeople.",
    photo: "assets/moreeb-dune.webp",
    photoCredit: "Nepenthes · CC BY-SA 3.0",
    photoSource: "https://commons.wikimedia.org/wiki/File:Moreeb001.jpg",
    photoAlt: "Tracks climb the broad orange face of Moreeb Dune",
    ...moreeb,
    sourceName: "Experience Abu Dhabi",
    directions: "https://www.google.com/maps/dir/?api=1&destination=Moreeb+Dune%2C+Liwa%2C+Abu+Dhabi",
    activities: [
      { text: "Find a weaving workshop in Liwa Village’s festival souk", ...festival },
      { text: "Photograph the dune at sunrise or sunset", ...moreeb },
      { text: "Watch the hill climb during Liwa International Festival", ...moreeb },
    ],
  },
  {
    id: "sir-bani-yas",
    name: "Sir Bani Yas Island",
    category: "nature",
    area: "Offshore islands",
    lat: 24.333, lon: 52.600,
    summary: "Arabian oryx roam inland from the shores of this island wildlife reserve.",
    detail: "Guided drives explore the Arabian Wildlife Park, while the island’s shoreline offers kayaking. Directions lead to the mainland jetty at Jebel Dhanna. Arrange the boat crossing with your operator before travelling.",
    photo: "assets/sir-bani-yas.webp",
    photoCredit: "Losttraveller · CC BY-SA 3.0",
    photoSource: "https://commons.wikimedia.org/wiki/File:Sir_Bani_Yas_-Arabisk_oryx.JPG",
    photoAlt: "An Arabian oryx with long straight horns on Sir Bani Yas Island",
    ...island,
    sourceName: "Experience Abu Dhabi",
    directions: "https://www.google.com/maps/dir/?api=1&destination=Sir+Bani+Yas+Ferry+Terminal%2C+Jebel+Dhanna%2C+Abu+Dhabi",
    activities: [
      { text: "Explore the island’s coast by kayak", ...island },
      { text: "Look for giraffes and cheetahs on a guided safari", ...island },
      { text: "Visit the remains of an early Christian monastery", ...island },
    ],
  },
  {
    id: "qasr-al-sarab",
    name: "Qasr Al Sarab",
    category: "stays",
    area: "Hameem",
    lat: 22.90031, lon: 54.33641,
    summary: "Sand-coloured courtyards and shaded terraces look out over the Liwa dunes.",
    detail: "Anantara’s desert resort sits beyond Hameem at the end of a winding approach through the sand. Rooms and villas open onto the dunes, with guided desert walks and camel treks available through the resort.",
    photo: "assets/qasr-al-sarab.webp",
    photoCredit: "Darthjipsu · CC BY-SA 4.0",
    photoSource: "https://commons.wikimedia.org/wiki/File:Qasr_al_sarab.jpg",
    photoAlt: "Palm trees and sand-coloured balconies at Qasr Al Sarab",
    ...resort,
    sourceName: "Experience Abu Dhabi",
    activities: [
      { text: "Sandboard down the dunes", ...resort },
      { text: "Explore the desert by camel or fat-tyre bike", ...resort },
      { text: "Watch the falcon and Saluki show", ...resort },
    ],
  },
  {
    id: "delma-museum",
    name: "Delma Museum",
    category: "landmarks",
    area: "Dalma Island",
    lat: 24.48225, lon: 52.30455,
    summary: "A pearl merchant’s island home preserves the story of the Gulf’s pearling trade.",
    detail: "Pearl merchant Mohammed bin Jassim Al Muraikhi lived and worked here. Look for the wind tower that cooled his home. Check the ferry times from Jebel Dhanna and the return sailing before you set out.",
    photo: "assets/delma-museum.webp",
    photoCredit: "GratiusDante · CC BY-SA 4.0",
    photoSource: "https://commons.wikimedia.org/wiki/File:Delma_museum_building.jpg",
    photoAlt: "The pale walls and exterior staircase of Delma Museum at dusk",
    ...museum,
    sourceName: "Experience Abu Dhabi",
    activities: [
      { text: "Find the date presses once used to make syrup", ...museum },
      { text: "Walk the historic town around the museum", ...museum },
    ],
  },
  {
    id: "mamsha-al-mugheirah",
    name: "Mamsha Al Mugheirah",
    category: "nature",
    area: "Al Mirfa",
    lat: 24.08882, lon: 53.52599,
    summary: "A wooden boardwalk winds above tidal channels and coastal mangroves.",
    detail: "Walk from Mugheirah Bay through the mangroves. The observation towers give you a view over the treetops. Along the way, signs introduce the wildlife that lives between the shore and the open sea.",
    photo: "assets/mamsha-al-mugheirah.webp",
    photoCredit: "Josephyousry · CC BY-SA 4.0",
    photoSource: "https://commons.wikimedia.org/wiki/File:Al_Marfa_Mangrove_at_Al_Mugheirah_Bay_-_Abu_Dhabi.jpg",
    photoAlt: "Elevated wooden walkways and a lookout above the mangroves at Al Mugheirah Bay",
    ...boardwalk,
    sourceName: "Experience Abu Dhabi",
    directions: "https://www.google.com/maps/dir/?api=1&destination=Mamsha+Al+Mugheirah%2C+Al+Mirfa%2C+Abu+Dhabi",
    activities: [
      { text: "Watch for shorebirds from an observation tower", ...boardwalk },
      { text: "Learn about dugongs at a boardwalk learning station", ...boardwalk },
    ],
  },
  {
    id: "liwa-dates",
    name: "Liwa Dates",
    category: "businesses",
    area: "Madinat Zayed",
    lat: 23.63181, lon: 53.71194,
    summary: "Local date varieties and gift boxes from a producer rooted in the Liwa oasis.",
    detail: "Liwa Dates turns the harvest from UAE farms into spreads and sweets. This pin marks the Madinat Zayed branch. Check pickup with the shop before travelling, or save its online store for later.",
    photo: "assets/liwa-dates.webp",
    photoCaption: "Dates being shared",
    photoCredit: "دانية دروبي · CC BY-SA 4.0",
    photoSource: "https://commons.wikimedia.org/wiki/File:Breaking_fast_with_dates.jpg",
    photoAlt: "Hands sharing dates, an illustration of the fruit sold by Liwa Dates",
    source: "https://linktr.ee/liwadates.official",
    shop: {en: "https://liwadates.com/shop/", ar: "https://liwadates.com/ar/shop/"},
    sourceName: "Liwa Dates · official branches",
    activities: [
      { text: "See the Mezaira gift box made from palm fronds", ...mezairaBox },
      { text: "Check gift options and pre-order for store pickup", ...pickup },
    ],
  },
  {
    id: "al-meel-fort",
    name: "Al Meel Fort",
    category: "landmarks",
    area: "Liwa",
    lat: 23.14126, lon: 53.89672,
    summary: "Two round towers stand over a settlement once guarded by the Bani Yas.",
    detail: "The original fort protected the settlement of Shah in the early 19th century. The building seen today was reconstructed in 1984, recalling the forts that guarded Liwa’s communities.",
    photo: "assets/al-meel-fort.webp",
    photoCredit: "Mohammed AlHameli · CC BY-SA 4.0",
    photoSource: "https://commons.wikimedia.org/wiki/File:Al_Attab_Fort.jpg",
    photoAlt: "Two towers flank the entrance of Al Meel Fort beneath a blue sky",
    ...forts,
    sourceName: "Liwa International Festival",
    activities: [
      { text: "Look for the round watchtowers that guarded the water supply", ...oasis },
      { text: "Check for cultural events at the fort during Liwa Festival", ...forts },
    ],
  },
  {
    id: "jamr",
    name: "Jamr",
    category: "food",
    area: "Madinat Zayed",
    lat: 23.53414, lon: 53.80074,
    summary: "Dinner cooked over wood and charcoal at the edge of the Liwa desert.",
    detail: "At Aldhafra Resort south of Madinat Zayed, Jamr serves dishes for sharing. The kitchen cooks local produce over wood and charcoal. Check the restaurant’s menus and evening hours before you travel.",
    photo: "assets/jamr.webp",
    photoCaption: "The surrounding Liwa desert",
    photoCredit: "Clémence Jacqueri · CC BY-SA 4.0",
    photoSource: "https://commons.wikimedia.org/wiki/File:Tilal_Liwa_Desert_Reclamation.jpg",
    photoAlt: "A road between Liwa’s dunes, illustrating Jamr’s desert setting",
    ...restaurant,
    sourceName: "Aldhafra Resort · Jamr",
    activities: [
      { text: "Browse the menu for dishes made with local produce", ...restaurant },
    ],
  },
  {
    id: "dhafeer-fort",
    name: "Dhafeer Fort",
    category: "landmarks",
    area: "Liwa",
    lat: 23.12676, lon: 53.75447,
    summary: "A crenellated mudbrick tower stands among the palm gardens of Dhafeer.",
    detail: "Dhafeer Fort was built beside a water source among the date palms. The original tower was stone. The reconstruction uses mudbrick so visitors can tell the two apart. Check access locally.",
    photo: "assets/dhafeer-fort.webp",
    photoCredit: "Nasser Ali Alkhlaifi · CC BY-SA 4.0",
    photoSource: "https://commons.wikimedia.org/wiki/File:Dhafeer_Fort,_Liwa_03.jpg",
    photoAlt: "A square crenellated tower behind a low wall at Dhafeer Fort, with palm trees and the UAE flag",
    ...oasis,
    sourceName: "Abu Dhabi Culture",
    activities: [
      { text: "Compare the shape of Dhafeer’s tower with Al Meel’s round towers", ...forts },
    ],
  },
  {
    id: "mezairaa-fort",
    name: "Mezaira’a Fort",
    category: "landmarks",
    area: "Liwa",
    lat: 23.13891, lon: 53.78048,
    summary: "Round towers guard a historic fort in Mezaira’a, the town at the heart of the oasis.",
    detail: "Mezaira’a Fort once served as a seat of the Al Nahyan rulers in Liwa. A restoration project aims to make it a cultural and tourist landmark and a venue for community events. Check access before visiting.",
    photo: "assets/mezairaa-fort.webp",
    photoCredit: "Marko (castles.nl) · CC BY-SA 4.0",
    photoSource: "https://commons.wikimedia.org/wiki/File:Mezairaa_Fort.jpg",
    photoAlt: "Round crenellated towers and the UAE flag at Mezaira’a Fort",
    ...restoration,
    sourceName: "Abu Dhabi Media Office",
    activities: [
      { text: "See photographs of the restoration work", ...restoration },
      { text: "Look for local artisans’ pop-ups at the Liwa forts during the festival", ...festival },
    ],
  },
];
