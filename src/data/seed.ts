import type { Account, BusinessVendorData, NearbyAlert, PlatformGeo, StayVendorData, StoredBooking } from "@/lib/types";
import { placeCoords, seedPlatformGeo } from "./geo";
import { addDays, toISODate } from "@/lib/format";
import { quote } from "@/lib/pricing";
import { getHotel } from "@/lib/queries";
import { photo } from "./photos";

/**
 * Demo accounts for exploring the prototype. Password for all three is "demo1234"
 * (stored as SHA-256 of "<id>:<password>"; a real backend must use a proper password hash).
 */
export const demoAccounts = {
  customer: { id: "cust_demo", email: "riya@example.com" },
  stays: { id: "vend_stays_demo", email: "stays@example.com" },
  business: { id: "vend_biz_demo", email: "rafting@example.com" },
  cafe: { id: "vend_biz_cafe", email: "cafe@example.com" },
  admin: { id: "adm_demo", email: "admin@example.com" },
  vjs: { id: "vend_biz_vjs", email: "vjs@example.com" },
} as const;
export const DEMO_PASSWORD = "demo1234";

export interface AppState {
  version: 4;
  accounts: Account[];
  sessionId: string | null;
  bookings: StoredBooking[];
  /** customerId → saved hotel slugs */
  saved: Record<string, string[]>;
  /** vendorId → Hotels & Stays data */
  stays: Record<string, StayVendorData>;
  /** vendorId → Activities & Businesses data */
  businesses: Record<string, BusinessVendorData>;
  /** V2: geofencing controlled by the platform admin. */
  platform: PlatformGeo;
  /** V2: customerId → traveller preferences. */
  prefs: Record<string, { nearbyAlerts: boolean }>;
  /** V2: customerId → location-based alerts delivered (simulated). */
  alerts: Record<string, NearbyAlert[]>;
}

/** Builds the demo dataset with dates relative to today, so the demo always has live, upcoming and past stays. */
export function seedState(today = new Date()): AppState {
  const rel = (n: number) => toISODate(addDays(today, n));
  const createdAt = addDays(today, -120).toISOString();

  const booking = (
    code: string,
    hotelSlug: string,
    roomId: string,
    from: number,
    to: number,
    guests: number,
    guest: { fullName: string; email: string; phone: string; requests?: string },
    status: StoredBooking["status"],
    customerId?: string,
  ): StoredBooking => {
    const hotel = getHotel(hotelSlug)!;
    const room = hotel.rooms.find((r) => r.id === roomId)!;
    const nights = to - from;
    const q = quote(room.price, nights);
    return {
      code,
      hotelSlug,
      roomId,
      checkIn: rel(from),
      checkOut: rel(to),
      guests,
      nights,
      roomTotal: q.roomTotal,
      taxes: q.taxes,
      total: q.total,
      guest,
      createdAt: addDays(today, from - 21).toISOString(),
      status,
      customerId,
    };
  };

  const riya = { fullName: "Riya Sharma", email: demoAccounts.customer.email, phone: "9820012345" };

  const bookings: StoredBooking[] = [
    // Demo customer: one stay happening now, one upcoming, one in the past.
    booking("M4PX7QRT", "ganga-terrace-retreat", "river", -1, 2, 2, { ...riya, requests: "Late check-out if possible" }, "checked-in", demoAccounts.customer.id),
    booking("G7HD2KNA", "casa-saudade", "pool", 40, 44, 2, riya, "confirmed", demoAccounts.customer.id),
    booking("J3RW8TBC", "haveli-chandni", "courtyard", -90, -87, 2, riya, "checked-out", demoAccounts.customer.id),
    // Other guests at the demo hotel (Ganga Terrace Retreat).
    booking("P9KZ4VDM", "ganga-terrace-retreat", "family", 0, 3, 4, { fullName: "Arjun Mehta", email: "arjun.mehta@example.com", phone: "9811122233", requests: "Travelling with two children" }, "confirmed"),
    booking("T2QX6HJR", "ganga-terrace-retreat", "valley", 1, 4, 2, { fullName: "Neha Kapoor", email: "neha.k@example.com", phone: "9876501234" }, "confirmed"),
    booking("W5NC8PEA", "ganga-terrace-retreat", "river", 3, 5, 2, { fullName: "Daniel Brooks", email: "daniel.b@example.com", phone: "9900011122", requests: "Airport pickup from Dehradun" }, "confirmed"),
    booking("Y8BG3MSK", "ganga-terrace-retreat", "valley", 7, 10, 1, { fullName: "Kavya Iyer", email: "kavya.iyer@example.com", phone: "9845098450" }, "confirmed"),
    booking("U3FA9RZD", "ganga-terrace-retreat", "river", -2, 1, 2, { fullName: "Imran Sheikh", email: "imran.s@example.com", phone: "9930012345" }, "checked-in"),
    booking("H6VT9QAE", "ganga-terrace-retreat", "river", -6, -3, 2, { fullName: "Rohan Das", email: "rohan.das@example.com", phone: "9831098310" }, "checked-out"),
    booking("C4MJ7XWN", "ganga-terrace-retreat", "family", 12, 14, 3, { fullName: "Sana Qureshi", email: "sana.q@example.com", phone: "9123456780" }, "cancelled"),
  ];

  const ganga = getHotel("ganga-terrace-retreat")!;
  const unitsByRoom: Record<string, number> = { valley: 6, river: 8, family: 3 };

  const stays: StayVendorData = {
    property: {
      name: ganga.name,
      type: "Hotel",
      destinationSlug: ganga.destinationSlug,
      area: ganga.area,
      address: "Tapovan, Laxman Jhula Road, Rishikesh, Uttarakhand 249192",
      description: ganga.description.join("\n\n"),
      checkIn: ganga.checkIn,
      checkOut: ganga.checkOut,
      contactEmail: demoAccounts.stays.email,
      contactPhone: "9758012345",
      amenities: ganga.amenities,
      photos: ganga.images,
      hotelSlug: ganga.slug,
      status: "live",
    },
    rooms: ganga.rooms.map((r) => ({
      id: r.id,
      name: r.name,
      sleeps: r.sleeps,
      bed: r.bed,
      size: r.size,
      basePrice: r.price,
      units: unitsByRoom[r.id] ?? 4,
      features: r.features,
    })),
    inventory: { family: { [rel(5)]: 2, [rel(6)]: 2 } },
    rates: {
      // Weekend uplift and a festival peak, so date-wise pricing has something to show.
      river: { [rel(4)]: 6900, [rel(5)]: 6900, [rel(11)]: 6900, [rel(12)]: 6900 },
      valley: { [rel(4)]: 5400, [rel(5)]: 5400 },
    },
  };

  const business: BusinessVendorData = {
    profile: {
      name: "Ganga Rapids Adventures",
      type: "Rafting operator",
      destinationSlug: "rishikesh",
      area: "Shivpuri",
      address: "Badrinath Road, Shivpuri, Rishikesh 249192",
      description: "Certified river guides running Grade III–IV rafting on the Ganga since 2009, with full safety kit and a riverside briefing.",
      hours: "Daily, 8:00 AM – 3:00 PM",
      contactEmail: demoAccounts.business.email,
      contactPhone: "9412012345",
      partnerSlug: "ganga-rapids-adventures",
      status: "live",
    },
    offers: [
      {
        id: "off_rafting",
        kind: "special-price",
        title: "16 km rafting at the 12 km price",
        description: "Book the Brahmpuri 12 km run and ride the full 16 km stretch from Shivpuri.",
        terms: "Subject to river conditions. Minimum age 14.",
        validFrom: rel(-60),
        validUntil: rel(150),
        active: true,
        perPassportLimit: 1,
        totalLimit: null,
        createdAt,
        zoneIds: ["z_shivpuri"],
      },
      {
        id: "off_gopro",
        kind: "complimentary",
        title: "Free GoPro video of your run",
        description: "Our guide films your run and shares the edit the same evening.",
        terms: "One video per raft.",
        validFrom: rel(-30),
        validUntil: rel(60),
        active: true,
        perPassportLimit: 1,
        totalLimit: 40,
        createdAt,
      },
      {
        id: "off_cliff",
        kind: "percent",
        title: "10% off cliff jumping",
        description: "Ten percent off the cliff jumping add-on at Shivpuri.",
        terms: "Add-on to any rafting booking.",
        validFrom: rel(-10),
        validUntil: rel(90),
        active: false,
        perPassportLimit: null,
        totalLimit: null,
        createdAt,
      },
    ],
    redemptions: [
      { id: "red_1", offerId: "off_rafting", offerTitle: "16 km rafting at the 12 km price", code: "H6VT9QAE", guestName: "Rohan Das", hotelName: "Ganga Terrace Retreat", redeemedAt: addDays(today, -4).toISOString(), zoneId: "z_tapovan" },
      { id: "red_2", offerId: "off_gopro", offerTitle: "Free GoPro video of your run", code: "H6VT9QAE", guestName: "Rohan Das", hotelName: "Ganga Terrace Retreat", redeemedAt: addDays(today, -4).toISOString(), zoneId: "z_tapovan" },
      { id: "red_3", offerId: "off_rafting", offerTitle: "16 km rafting at the 12 km price", code: "U3FA9RZD", guestName: "Imran Sheikh", hotelName: "Ganga Terrace Retreat", redeemedAt: addDays(today, -1).toISOString(), zoneId: "z_tapovan" },
      { id: "red_4", offerId: "off_gopro", offerTitle: "Free GoPro video of your run", code: "R2KD8WXA", guestName: "Meera Joshi", hotelName: "Shivpuri Riverside Camp", redeemedAt: addDays(today, -9).toISOString(), zoneId: "z_shivpuri" },
      { id: "red_5", offerId: "off_rafting", offerTitle: "16 km rafting at the 12 km price", code: "R2KD8WXA", guestName: "Meera Joshi", hotelName: "Shivpuri Riverside Camp", redeemedAt: addDays(today, -9).toISOString(), zoneId: "z_shivpuri" },
    ],
    geo: {
      location: placeCoords["ganga-rapids-adventures"],
      approved: placeCoords["ganga-rapids-adventures"],
      status: "approved",
      submittedAt: addDays(today, -40).toISOString(),
      zoneIds: ["z_shivpuri", "z_tapovan"],
      radiusM: 800,
      notifyNearby: true,
    },
    geoStats: {
      off_rafting: { z_shivpuri: { views: 214, notifications: 61 } },
      off_gopro: { z_shivpuri: { views: 188, notifications: 0 }, z_tapovan: { views: 96, notifications: 0 } },
    },
  };

  return {
    version: 4,
    accounts: [
      {
        id: demoAccounts.customer.id,
        role: "customer",
        email: demoAccounts.customer.email,
        passwordHash: "cdf99dfd89b7e97c773cc5747058e81b568fe0a71af8fb33c1c18da8ad0e3a40",
        name: "Riya Sharma",
        phone: "9820012345",
        createdAt,
      },
      {
        id: demoAccounts.stays.id,
        role: "vendor",
        track: "stays",
        email: demoAccounts.stays.email,
        passwordHash: "f6d57af3bdb17bb6bb4df4025049fb97911159bbf0f0c49fd59882d590e5cfa9",
        name: "Vikram Negi",
        phone: "9758012345",
        createdAt,
      },
      {
        id: demoAccounts.business.id,
        role: "vendor",
        track: "business",
        email: demoAccounts.business.email,
        passwordHash: "93cac1716f99c313bcf2fe481209d318b4aa275b2d0c18e5384a79c62cb31689",
        name: "Deepak Rawat",
        phone: "9412012345",
        createdAt,
      },
      cafeAccount(createdAt),
      vjsAccount(createdAt),
      adminAccount(createdAt),
    ],
    sessionId: null,
    bookings,
    saved: { [demoAccounts.customer.id]: ["vembanad-lake-house", "old-manali-cedar-lodge", "mall-road-manor"] },
    stays: { [demoAccounts.stays.id]: stays },
    businesses: { [demoAccounts.business.id]: business, [demoAccounts.cafe.id]: cafeBusiness(today), [demoAccounts.vjs.id]: vjsBusiness(today) },
    ...geoSeed(today),
  };
}

/** A second partner (café) whose new location is waiting for admin approval. */
function cafeBusiness(today: Date): BusinessVendorData {
  const rel = (n: number) => toISODate(addDays(today, n));
  return {
    profile: {
      name: "Tapovan Bean House",
      type: "Café",
      destinationSlug: "rishikesh",
      area: "Tapovan",
      address: "Laxman Jhula Road, Tapovan, Rishikesh 249192",
      description: "A sunlit café above the Laxman Jhula road with single-origin coffee from Coorg and bakes from their own oven.",
      hours: "Daily, 7:30 AM – 9:00 PM",
      contactEmail: demoAccounts.cafe.email,
      contactPhone: "9412098765",
      partnerSlug: "tapovan-bean-house",
      status: "live",
    },
    offers: [
      { id: "off_cafe10", kind: "percent", title: "10% off your bill", description: "Ten percent off everything on the menu, including coffee beans to take home.", terms: "Dine-in and takeaway.", validFrom: rel(-30), validUntil: rel(120), active: true, perPassportLimit: null, totalLimit: null, createdAt: addDays(today, -30).toISOString(), zoneIds: ["z_tapovan"] },
      { id: "off_cookie", kind: "complimentary", title: "Free cookie with any coffee", description: "A freshly baked cookie with any hot or cold coffee.", terms: "One per passport per day.", validFrom: rel(-30), validUntil: rel(120), active: true, perPassportLimit: 3, totalLimit: 200, createdAt: addDays(today, -30).toISOString(), zoneIds: ["z_tapovan"] },
    ],
    redemptions: [],
    geo: {
      location: { lat: 30.1291, lng: 78.3224 },
      approved: null,
      status: "pending",
      submittedAt: addDays(today, -1).toISOString(),
      zoneIds: ["z_tapovan"],
      radiusM: 300,
      notifyNearby: true,
    },
    geoStats: {},
  };
}

/** Sample partner: VJs Cafe in Tapovan, Rishikesh. */
function vjsBusiness(today: Date): BusinessVendorData {
  const rel = (n: number) => toISODate(addDays(today, n));
  const createdAt = addDays(today, -7).toISOString();
  return {
    profile: {
      name: "VJs Cafe",
      type: "Café",
      destinationSlug: "rishikesh",
      area: "Tapovan",
      address: "Near Laxman Jhula Road, Tapovan, Rishikesh 249192",
      description: "A relaxed Tapovan café with river-facing seating, fresh bakes and all-day comfort food.",
      hours: "Daily, 8:00 AM – 10:00 PM",
      contactEmail: demoAccounts.vjs.email,
      contactPhone: "9412055501",
      partnerSlug: "vjs-cafe",
      status: "live",
    },
    offers: [
      {
        id: "off_vjs_10",
        kind: "percent",
        title: "10% off bills above ₹1,500",
        description: "Ten percent off your total bill when it comes to more than ₹1,500.",
        terms: "Bill must be above ₹1,500 before taxes. Show your Digital Passport before you pay.",
        validFrom: rel(0),
        validUntil: rel(180),
        active: true,
        perPassportLimit: null,
        totalLimit: null,
        createdAt,
        zoneIds: ["z_tapovan"],
      },
      {
        id: "off_vjs_tea",
        kind: "complimentary",
        title: "1 free lemon tea",
        description: "One complimentary lemon tea for passport holders.",
        terms: "One per passport. Show your Digital Passport when you order.",
        validFrom: rel(0),
        validUntil: rel(180),
        active: true,
        perPassportLimit: 1,
        totalLimit: null,
        createdAt,
        zoneIds: ["z_tapovan"],
      },
    ],
    redemptions: [],
    geo: {
      location: { lat: 30.1276, lng: 78.3238 },
      approved: { lat: 30.1276, lng: 78.3238 },
      status: "approved",
      submittedAt: createdAt,
      zoneIds: ["z_tapovan"],
      radiusM: 300,
      notifyNearby: true,
    },
    geoStats: {},
  };
}

const vjsAccount = (createdAt: string): Account => ({
  id: demoAccounts.vjs.id,
  role: "vendor",
  track: "business",
  email: demoAccounts.vjs.email,
  passwordHash: "38c2eaba0224441c1ba2d4ea926c393ae8c9644827badc83d9a66b4a989d6fc6",
  name: "Vijay Joshi",
  phone: "9412055501",
  createdAt,
});

const cafeAccount = (createdAt: string): Account => ({
  id: demoAccounts.cafe.id,
  role: "vendor",
  track: "business",
  email: demoAccounts.cafe.email,
  passwordHash: "7599f65efb95619daee0cfed209dd5b591bdfefb83bcad7f70deaaeeab8e9c22",
  name: "Anita Bisht",
  phone: "9412098765",
  createdAt,
});

const adminAccount = (createdAt: string): Account => ({
  id: demoAccounts.admin.id,
  role: "admin",
  email: demoAccounts.admin.email,
  passwordHash: "25963780f8afd4545a7d733e72e2d2de1cf9b4c79e76a357079cf37f3d4ce909",
  name: "Platform Admin",
  phone: "9000000000",
  createdAt,
});

function geoSeed(today: Date) {
  return {
    platform: seedPlatformGeo(toISODate(today), (n) => toISODate(addDays(today, n))),
    prefs: { [demoAccounts.customer.id]: { nearbyAlerts: true } } as AppState["prefs"],
    alerts: {} as AppState["alerts"],
  };
}

/** Upgrade older saved data (V1 = version 2, V2 = version 3) without losing anything the user created. */
export function upgradeState(old: Omit<AppState, "version" | "platform" | "prefs" | "alerts"> & { version: number } & Partial<AppState>, today = new Date()): AppState {
  const fresh = seedState(today);
  const createdAt = addDays(today, -120).toISOString();
  const s = (old.platform ? { ...old, version: 4 } : { ...old, version: 4, ...geoSeed(today) }) as AppState;
  if (!s.accounts.some((a) => a.id === demoAccounts.vjs.id) && !s.accounts.some((a) => a.email === demoAccounts.vjs.email)) {
    s.accounts.push(vjsAccount(addDays(today, -7).toISOString()));
    s.businesses[demoAccounts.vjs.id] = fresh.businesses[demoAccounts.vjs.id];
  }
  if (!s.accounts.some((a) => a.id === demoAccounts.admin.id)) s.accounts.push(adminAccount(createdAt));
  if (!s.accounts.some((a) => a.id === demoAccounts.cafe.id)) {
    s.accounts.push(cafeAccount(createdAt));
    s.businesses[demoAccounts.cafe.id] = fresh.businesses[demoAccounts.cafe.id];
  }
  for (const [id, b] of Object.entries(s.businesses)) {
    if (b.geo) continue;
    const seeded = fresh.businesses[id];
    b.geo = seeded?.geo ?? { location: null, approved: null, status: "unset", zoneIds: [], radiusM: s.platform.settings.defaultRadiusM, notifyNearby: true };
    b.geoStats = seeded?.geoStats ?? {};
    if (seeded) b.offers.forEach((o) => (o.zoneIds ??= seeded.offers.find((x) => x.id === o.id)?.zoneIds));
  }
  return s;
}

/** Photo library vendors can pick from in the prototype (stands in for uploads). */
export const vendorPhotoLibrary = [
  photo("terraceMountain"),
  photo("roomLight"),
  photo("room"),
  photo("roomWood"),
  photo("roomSpa"),
  photo("hotelPool"),
  photo("hotelPool2"),
  photo("poolPalms"),
  photo("resortChalet"),
  photo("tropicalResort"),
  photo("bridgeWalk"),
  photo("mistyPeaks"),
];
