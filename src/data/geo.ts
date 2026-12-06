import type { GeoZone, LatLng, PlatformGeo } from "@/lib/types";

/** Approximate coordinates for listed hotels and partners (prototype data). */
export const placeCoords: Record<string, LatLng> = {
  // Hotels
  "ganga-terrace-retreat": { lat: 30.1302, lng: 78.3205 },
  "shivpuri-riverside-camp": { lat: 30.144, lng: 78.392 },
  "casa-saudade": { lat: 15.5975, lng: 73.765 },
  "palolem-palms-resort": { lat: 15.0095, lng: 74.0235 },
  "haveli-chandni": { lat: 26.9235, lng: 75.8245 },
  "the-pink-courtyard": { lat: 26.9065, lng: 75.803 },
  "vembanad-lake-house": { lat: 9.52, lng: 76.39 },
  "kuttanad-paddy-homestay": { lat: 9.485, lng: 76.384 },
  "old-manali-cedar-lodge": { lat: 32.2515, lng: 77.182 },
  "solang-ridge-resort": { lat: 32.3165, lng: 77.156 },
  "taj-view-residency": { lat: 27.1695, lng: 78.044 },
  "mehtab-bagh-guesthouse": { lat: 27.18, lng: 78.042 },
  "heritage-street-inn": { lat: 31.6215, lng: 74.877 },
  "ranjit-avenue-grand": { lat: 31.65, lng: 74.865 },
  "mall-road-manor": { lat: 31.104, lng: 77.172 },
  "kufri-pines-cottage": { lat: 31.0975, lng: 77.266 },
  // Partners
  "ganga-rapids-adventures": { lat: 30.1462, lng: 78.3948 },
  "tapovan-bean-house": { lat: 30.1288, lng: 78.3218 },
  "laxman-jhula-crafts": { lat: 30.1262, lng: 78.3292 },
  "vjs-cafe": { lat: 30.1276, lng: 78.3238 },
  "assagao-bakehouse": { lat: 15.5952, lng: 73.7672 },
  "fishermans-table": { lat: 15.0108, lng: 74.0228 },
  "assagao-ceramics": { lat: 15.599, lng: 73.7628 },
  "pink-city-chai-co": { lat: 26.915, lng: 75.805 },
  "nahargarh-view-rooftop": { lat: 26.925, lng: 75.822 },
  "johari-block-prints": { lat: 26.922, lng: 75.827 },
  "backwater-kayak-collective": { lat: 9.4862, lng: 76.383 },
  "kuttanad-kitchen": { lat: 9.4975, lng: 76.338 },
  "manalsu-bakery-cafe": { lat: 32.2505, lng: 77.1835 },
  "solang-sky-flyers": { lat: 32.318, lng: 77.158 },
  "himachali-weaves": { lat: 32.2435, lng: 77.1885 },
  "kinari-marble-inlay": { lat: 27.169, lng: 78.0455 },
  "mughlai-courtyard": { lat: 27.161, lng: 78.052 },
  "lawrence-road-kulcha-house": { lat: 31.6385, lng: 74.8745 },
  "hall-bazaar-phulkari": { lat: 31.63, lng: 74.877 },
  "ridge-cafe-books": { lat: 31.105, lng: 77.174 },
  "kufri-pine-trails": { lat: 31.0985, lng: 77.264 },
};

const zone = (id: string, name: string, destinationSlug: string, lat: number, lng: number, radiusM: number, maxVendorRadiusM: number): GeoZone => ({
  id,
  name,
  destinationSlug,
  center: { lat, lng },
  radiusM,
  maxVendorRadiusM,
  active: true,
});

export const seedZones: GeoZone[] = [
  zone("z_tapovan", "Tapovan & Laxman Jhula", "rishikesh", 30.128, 78.325, 1200, 600),
  zone("z_shivpuri", "Shivpuri riverside", "rishikesh", 30.145, 78.3935, 2000, 1500),
  zone("z_assagao", "Assagao village", "goa", 15.597, 73.766, 1500, 800),
  zone("z_palolem", "Palolem beach", "goa", 15.01, 74.023, 1200, 600),
  zone("z_jaipur_old", "Walled City", "jaipur", 26.9235, 75.825, 1200, 600),
  zone("z_cscheme", "C-Scheme & MI Road", "jaipur", 26.911, 75.804, 1200, 600),
  zone("z_kainakary", "Kainakary backwaters", "alleppey", 9.4855, 76.3835, 1500, 1000),
  zone("z_alleppey_town", "Alleppey town", "alleppey", 9.4975, 76.339, 1500, 800),
  zone("z_old_manali", "Old Manali", "manali", 32.251, 77.1828, 1000, 500),
  zone("z_solang", "Solang Valley", "manali", 32.317, 77.157, 1500, 1000),
  zone("z_manali_mall", "Manali Mall Road", "manali", 32.2435, 77.1885, 800, 400),
  zone("z_tajganj", "Taj Ganj & Fatehabad Road", "agra", 27.167, 78.047, 1500, 800),
  zone("z_golden_temple", "Golden Temple & Heritage Street", "amritsar", 31.6205, 74.8765, 1000, 500),
  zone("z_lawrence", "Lawrence Road & Hall Bazaar", "amritsar", 31.6342, 74.8757, 1000, 600),
  zone("z_shimla_mall", "The Mall & Ridge", "shimla", 31.1045, 77.173, 800, 400),
  zone("z_kufri", "Kufri", "shimla", 31.098, 77.265, 1500, 1000),
];

export function seedPlatformGeo(today: string, plus: (n: number) => string): PlatformGeo {
  return {
    zones: seedZones,
    settings: { minRadiusM: 100, maxRadiusM: 2000, defaultRadiusM: 500 },
    rules: { enabled: true, maxPerDay: 3, quietStart: 22, quietEnd: 7, cooldownHours: 12 },
    campaigns: [
      {
        id: "cmp_winter",
        name: "Winter on the Ganga",
        message: "Passport holders get extra perks along the river this season.",
        zoneIds: ["z_tapovan", "z_shivpuri"],
        startDate: today,
        endDate: plus(60),
        active: true,
      },
    ],
    offerEligibility: {},
  };
}
