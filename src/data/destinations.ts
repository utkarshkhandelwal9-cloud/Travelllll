import type { Destination } from "@/lib/types";
import { photo } from "./photos";

export const destinations: Destination[] = [
  {
    slug: "rishikesh",
    name: "Rishikesh",
    region: "Uttarakhand",
    tagline: "White water mornings, aarti evenings",
    description:
      "Where the Ganga leaves the Himalaya, Rishikesh mixes rapids and riverside cafés with the calm of its ghats. Spend the day rafting from Shivpuri, then join the evening aarti at Triveni Ghat.",
    vibes: ["Adventure", "Spiritual", "Mountains"],
    heroImage: photo("bridgeWalk"),
    gallery: [photo("rafting", 1200), photo("friendsHike", 1200), photo("tentView", 1200)],
    bestTime: "Sep – Nov, Feb – May",
    highlights: ["Rafting from Shivpuri", "Evening aarti at Triveni Ghat", "Café hopping in Tapovan", "Neer Garh waterfall trail"],
  },
  {
    slug: "goa",
    name: "Goa",
    region: "Goa",
    tagline: "Slow mornings, long beaches",
    description:
      "Beyond the party strips, Goa is Portuguese-era lanes in Fontainhas, bakeries in Assagao and quiet coves in the south. Rent a scooter and let the coastline set the pace.",
    vibes: ["Beaches"],
    heroImage: photo("goaBeach"),
    gallery: [photo("beachSwing", 1200), photo("beach", 1200), photo("coast", 1200)],
    bestTime: "Nov – Feb",
    highlights: ["Sunset at Palolem", "Fontainhas heritage walk", "Assagao bakeries", "Saturday night market"],
  },
  {
    slug: "jaipur",
    name: "Jaipur",
    region: "Rajasthan",
    tagline: "The pink city, up close",
    description:
      "Forts on the ridgeline, bazaars below. Jaipur rewards early starts at Amer, block-print shopping in Johari Bazaar and rooftop dinners facing Nahargarh.",
    vibes: ["Heritage"],
    heroImage: photo("hawaMahal"),
    gallery: [photo("jaipurFort", 1200), photo("alley", 1200), photo("dinner", 1200)],
    bestTime: "Oct – Mar",
    highlights: ["Sunrise at Amer Fort", "Hawa Mahal façade", "Block printing in Bagru", "Johari Bazaar"],
  },
  {
    slug: "alleppey",
    name: "Alleppey",
    region: "Kerala",
    tagline: "Life on the backwaters",
    description:
      "Canals, coconut palms and paddy fields below sea level. Drift on a houseboat, paddle a kayak at sunrise and eat karimeen straight from the lake.",
    vibes: ["Backwaters"],
    heroImage: photo("keralaHouseboat"),
    gallery: [photo("keralaCanoe", 1200), photo("keralaHouseboat2", 1200), photo("tropicalResort", 1200)],
    bestTime: "Aug – Mar",
    highlights: ["Sunrise kayak trail", "Vembanad Lake houseboats", "Kuttanad paddy fields", "Marari beach"],
  },
  {
    slug: "manali",
    name: "Manali",
    region: "Himachal Pradesh",
    tagline: "Cedar forests and high passes",
    description:
      "Old Manali’s cafés, the apple orchards of the Kullu valley and the slopes of Solang. A base for paragliding, treks and long, cold-air walks.",
    vibes: ["Mountains", "Adventure"],
    heroImage: photo("valleyHorse"),
    gallery: [photo("mistyPeaks", 1200), photo("snowTrek", 1200), photo("hiker", 1200)],
    bestTime: "Mar – Jun, Oct – Feb",
    highlights: ["Paragliding at Solang", "Hadimba Temple", "Jogini Falls trek", "Old Manali cafés"],
  },
  {
    slug: "agra",
    name: "Agra",
    region: "Uttar Pradesh",
    tagline: "More than one morning at the Taj",
    description:
      "See the Taj at sunrise, then stay for Agra Fort, Mehtab Bagh at dusk and marble inlay workshops that have passed down skills for generations.",
    vibes: ["Heritage"],
    heroImage: photo("taj"),
    gallery: [photo("tajArch", 1200), photo("tajPool", 1200), photo("restaurantInterior", 1200)],
    bestTime: "Oct – Mar",
    highlights: ["Taj Mahal at sunrise", "Mehtab Bagh sunset", "Agra Fort", "Marble inlay studios"],
  },
  {
    slug: "amritsar",
    name: "Amritsar",
    region: "Punjab",
    tagline: "Golden light, generous kitchens",
    description:
      "The Golden Temple glows at every hour, and the city’s kitchens are as famous as its history. Walk the heritage street, then eat your way through kulchas and lassi.",
    vibes: ["Heritage", "Spiritual"],
    heroImage: photo("goldenTemple"),
    gallery: [photo("restaurant", 1200), photo("alley", 1200), photo("dinner", 1200)],
    bestTime: "Oct – Mar",
    highlights: ["Golden Temple at night", "Heritage Street walk", "Langar at the Harmandir Sahib", "Hall Bazaar"],
  },
  {
    slug: "shimla",
    name: "Shimla",
    region: "Himachal Pradesh",
    tagline: "Colonial hill-station calm",
    description:
      "A ridge-top town of pine forests, toy trains and long walks on the Mall. Shimla is cool in summer and snow-dusted in winter.",
    vibes: ["Mountains"],
    heroImage: photo("hillTown"),
    gallery: [photo("forestLake", 1200), photo("mountainsClouds", 1200), photo("meadow", 1200)],
    bestTime: "Mar – Jun, Dec – Jan",
    highlights: ["Kalka–Shimla toy train", "The Ridge at dusk", "Kufri pine trails", "Christ Church"],
  },
];

export const vibes = ["Mountains", "Beaches", "Heritage", "Backwaters", "Adventure", "Spiritual"] as const;
