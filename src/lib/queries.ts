import { destinations } from "@/data/destinations";
import { hotels } from "@/data/hotels";
import { partners } from "@/data/partners";
import type { HotelType, PartnerCategory, Vibe } from "./types";

export function getDestination(slug: string) {
  return destinations.find((d) => d.slug === slug);
}

export function getDestinations(vibe?: Vibe) {
  return vibe ? destinations.filter((d) => d.vibes.includes(vibe)) : destinations;
}

export function getHotel(slug: string) {
  return hotels.find((h) => h.slug === slug);
}

export function getHotelsByDestination(slug: string) {
  return hotels.filter((h) => h.destinationSlug === slug);
}

export function lowestPrice(hotelSlug: string) {
  const hotel = getHotel(hotelSlug);
  return hotel ? Math.min(...hotel.rooms.map((r) => r.price)) : 0;
}

export function destinationStartingPrice(slug: string) {
  const prices = getHotelsByDestination(slug).map((h) => lowestPrice(h.slug));
  return prices.length ? Math.min(...prices) : 0;
}

export const hotelTypes: HotelType[] = ["Boutique hotel", "Resort", "Heritage stay", "Homestay", "Lodge", "Riverside camp"];

export type HotelSort = "recommended" | "price-asc" | "price-desc" | "rating";

export interface HotelSearch {
  destination?: string;
  guests?: number;
  type?: string;
  maxPrice?: number;
  minRating?: number;
  sort?: HotelSort;
}

export function searchHotels(q: HotelSearch) {
  let list = hotels.slice();
  if (q.destination) list = list.filter((h) => h.destinationSlug === q.destination);
  if (q.guests) list = list.filter((h) => h.rooms.some((r) => r.sleeps >= q.guests!));
  if (q.type) list = list.filter((h) => h.type === q.type);
  if (q.maxPrice) list = list.filter((h) => lowestPrice(h.slug) <= q.maxPrice!);
  if (q.minRating) list = list.filter((h) => h.rating >= q.minRating!);
  switch (q.sort) {
    case "price-asc":
      list.sort((a, b) => lowestPrice(a.slug) - lowestPrice(b.slug));
      break;
    case "price-desc":
      list.sort((a, b) => lowestPrice(b.slug) - lowestPrice(a.slug));
      break;
    case "rating":
      list.sort((a, b) => b.rating - a.rating);
      break;
    default:
      list.sort((a, b) => b.rating * Math.log(b.reviewCount) - a.rating * Math.log(a.reviewCount));
  }
  return list;
}

export function getPartner(slug: string) {
  return partners.find((p) => p.slug === slug);
}

export function getPartners(filter: { destination?: string; category?: PartnerCategory } = {}) {
  return partners.filter(
    (p) => (!filter.destination || p.destinationSlug === filter.destination) && (!filter.category || p.category === filter.category),
  );
}
