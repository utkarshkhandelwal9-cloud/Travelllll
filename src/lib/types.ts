export type Vibe = "Mountains" | "Beaches" | "Heritage" | "Backwaters" | "Adventure" | "Spiritual";

export interface Destination {
  slug: string;
  name: string;
  region: string;
  tagline: string;
  description: string;
  vibes: Vibe[];
  heroImage: string;
  gallery: string[];
  bestTime: string;
  highlights: string[];
}

export type HotelType = "Boutique hotel" | "Resort" | "Heritage stay" | "Homestay" | "Riverside camp" | "Lodge";

export interface Room {
  id: string;
  name: string;
  sleeps: number;
  bed: string;
  size: string;
  price: number;
  features: string[];
}

export interface Hotel {
  slug: string;
  name: string;
  destinationSlug: string;
  area: string;
  type: HotelType;
  rating: number;
  reviewCount: number;
  images: string[];
  summary: string;
  description: string[];
  amenities: string[];
  highlights: string[];
  rooms: Room[];
  checkIn: string;
  checkOut: string;
  policies: string[];
  reviews: { name: string; from: string; rating: number; text: string }[];
}

export type PartnerCategory = "Café" | "Restaurant" | "Souvenirs" | "Activities";

export interface Partner {
  slug: string;
  name: string;
  category: PartnerCategory;
  destinationSlug: string;
  area: string;
  image: string;
  description: string;
  hours: string;
  benefit: {
    headline: string;
    detail: string;
    terms: string[];
  };
}

export interface GuestDetails {
  fullName: string;
  email: string;
  phone: string;
  requests?: string;
}

export interface Booking {
  /** 8-character alphanumeric Digital Passport code. */
  code: string;
  hotelSlug: string;
  roomId: string;
  checkIn: string; // yyyy-mm-dd
  checkOut: string; // yyyy-mm-dd
  guests: number;
  nights: number;
  roomTotal: number;
  taxes: number;
  total: number;
  guest: GuestDetails;
  createdAt: string; // ISO
}

// ── Accounts & vendors ────────────────────────────────────────────

export type BookingStatus = "confirmed" | "checked-in" | "checked-out" | "cancelled";

/** Booking as stored by the platform (customer + hotel vendor views). */
export interface StoredBooking extends Booking {
  status: BookingStatus;
  customerId?: string;
}

export type VendorTrack = "stays" | "business";

export const stayTypes = ["Hotel", "Hostel", "Resort", "Homestay", "Guesthouse"] as const;
export type StayType = (typeof stayTypes)[number];

export const businessTypes = ["Café", "Restaurant", "Rafting operator", "Adventure activity", "Souvenir shop", "Other local business"] as const;
export type BusinessType = (typeof businessTypes)[number];

interface AccountBase {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  phone: string;
  createdAt: string;
}

export interface CustomerAccount extends AccountBase {
  role: "customer";
}

export interface VendorAccount extends AccountBase {
  role: "vendor";
  track: VendorTrack;
}

/** Platform admin (V2): manages geofence zones, radius rules, location approvals, offer eligibility and campaigns. */
export interface AdminAccount extends AccountBase {
  role: "admin";
}

export type Account = CustomerAccount | VendorAccount | AdminAccount;

// Hotels & Stays vendor data ─────────────────────────────────────

export interface StayProperty {
  name: string;
  type: StayType;
  destinationSlug: string;
  area: string;
  address: string;
  description: string;
  checkIn: string;
  checkOut: string;
  contactEmail: string;
  contactPhone: string;
  amenities: string[];
  photos: string[];
  /** Linked public listing, when the property is live on the customer site. */
  hotelSlug?: string;
  status: "live" | "in-review";
}

export interface RoomCategory {
  id: string;
  name: string;
  sleeps: number;
  bed: string;
  size: string;
  basePrice: number;
  /** Physical rooms of this category. */
  units: number;
  features: string[];
}

export interface StayVendorData {
  property: StayProperty;
  rooms: RoomCategory[];
  /** roomId → date → rooms open for sale (defaults to units). */
  inventory: Record<string, Record<string, number>>;
  /** roomId → date → nightly price (defaults to basePrice). */
  rates: Record<string, Record<string, number>>;
}

// Activities & Businesses vendor data ────────────────────────────

export interface BusinessProfile {
  name: string;
  type: BusinessType;
  destinationSlug: string;
  area: string;
  address: string;
  description: string;
  hours: string;
  contactEmail: string;
  contactPhone: string;
  /** Linked public partner page, when live. */
  partnerSlug?: string;
  status: "live" | "in-review";
}

export type OfferKind = "percent" | "complimentary" | "special-price" | "custom";

export interface Offer {
  id: string;
  kind: OfferKind;
  title: string;
  description: string;
  terms: string;
  validFrom: string; // yyyy-mm-dd
  validUntil: string; // yyyy-mm-dd
  active: boolean;
  /** Max redemptions per passport; null = unlimited. */
  perPassportLimit: number | null;
  /** Max redemptions overall; null = unlimited. */
  totalLimit: number | null;
  createdAt: string;
  /** V2: geofence zones this offer is shown in. Empty or missing = all of the business's zones. */
  zoneIds?: string[];
}

export interface Redemption {
  id: string;
  offerId: string;
  offerTitle: string;
  code: string;
  guestName: string;
  hotelName: string;
  redeemedAt: string; // ISO
  /** V2: zone the guest's stay is in, for location analytics. */
  zoneId?: string;
}

export interface BusinessVendorData {
  profile: BusinessProfile;
  offers: Offer[];
  redemptions: Redemption[];
  /** V2: location & geofencing, managed by the business (approval by the platform admin). */
  geo?: BusinessGeo;
  /** V2: offerId → zoneId → nearby impressions and notifications. */
  geoStats?: Record<string, Record<string, GeoStat>>;
}

// V2 Location & geofencing ──────────────────────────────────────

export interface LatLng {
  lat: number;
  lng: number;
}

/** A geographical zone defined by the platform admin. */
export interface GeoZone {
  id: string;
  name: string;
  destinationSlug: string;
  center: LatLng;
  radiusM: number;
  /** Largest geofence radius a business in this zone may set. */
  maxVendorRadiusM: number;
  active: boolean;
}

export type LocationStatus = "unset" | "pending" | "approved" | "rejected";

export interface BusinessGeo {
  /** Location the business submitted most recently. */
  location: LatLng | null;
  /** Location approved by the admin; this is what travellers see. */
  approved: LatLng | null;
  status: LocationStatus;
  reviewNote?: string;
  submittedAt?: string;
  zoneIds: string[];
  radiusM: number;
  notifyNearby: boolean;
}

export interface GeoStat {
  views: number;
  notifications: number;
}

export interface GeoSettings {
  minRadiusM: number;
  maxRadiusM: number;
  defaultRadiusM: number;
}

export interface NotificationRules {
  enabled: boolean;
  maxPerDay: number;
  /** Hours (0–23) during which no alerts are sent. */
  quietStart: number;
  quietEnd: number;
  /** Minimum hours between two alerts for the same business. */
  cooldownHours: number;
}

export interface Campaign {
  id: string;
  name: string;
  message: string;
  zoneIds: string[];
  startDate: string;
  endDate: string;
  active: boolean;
}

export interface PlatformGeo {
  zones: GeoZone[];
  settings: GeoSettings;
  rules: NotificationRules;
  campaigns: Campaign[];
  /** "vendorId:offerId" → false when the admin has made an offer ineligible. */
  offerEligibility: Record<string, boolean>;
}

export interface NearbyAlert {
  id: string;
  at: string;
  key: string; // business key the cooldown applies to
  title: string;
  body: string;
  href: string;
}
