import type { AppState } from "@/data/seed";
import type { Hotel, RoomCategory, StayVendorData, StoredBooking } from "./types";
import { addDays, parseDate, toISODate } from "./format";

/** Nights covered by a stay, as yyyy-mm-dd strings. */
export function stayNights(checkIn: string, checkOut: string) {
  const start = parseDate(checkIn);
  const end = parseDate(checkOut);
  const out: string[] = [];
  if (!start || !end) return out;
  for (let d = start; d < end; d = addDays(d, 1)) out.push(toISODate(d));
  return out;
}

export function dateRange(from: Date, days: number) {
  return Array.from({ length: days }, (_, i) => toISODate(addDays(from, i)));
}

export const isActiveBooking = (b: StoredBooking) => b.status !== "cancelled";

export function bookedCount(bookings: StoredBooking[], hotelSlug: string | undefined, roomId: string, date: string) {
  if (!hotelSlug) return 0;
  return bookings.filter((b) => b.hotelSlug === hotelSlug && b.roomId === roomId && isActiveBooking(b) && b.checkIn <= date && b.checkOut > date).length;
}

export function openUnits(data: StayVendorData, roomId: string, date: string) {
  const room = data.rooms.find((r) => r.id === roomId);
  return data.inventory[roomId]?.[date] ?? room?.units ?? 0;
}

export function rateFor(data: StayVendorData, roomId: string, date: string) {
  const room = data.rooms.find((r) => r.id === roomId);
  return data.rates[roomId]?.[date] ?? room?.basePrice ?? 0;
}

export function availableUnits(s: AppState, data: StayVendorData, roomId: string, date: string) {
  return Math.max(0, openUnits(data, roomId, date) - bookedCount(s.bookings, data.property.hotelSlug, roomId, date));
}

/** The vendor's managed data for a public hotel listing, if the hotel has a vendor account. */
export function vendorDataForHotel(s: AppState | null, hotelSlug: string): StayVendorData | undefined {
  if (!s) return undefined;
  return Object.values(s.stays).find((d) => d.property.hotelSlug === hotelSlug);
}

export interface LiveRoom {
  id: string;
  name: string;
  sleeps: number;
  bed: string;
  size: string;
  price: number;
  features: string[];
}

/** Rooms shown to customers: vendor-managed categories when available, otherwise the listing's static rooms. */
export function liveRooms(hotel: Hotel, data?: StayVendorData): LiveRoom[] {
  if (!data) return hotel.rooms;
  return data.rooms.map((r: RoomCategory) => ({ id: r.id, name: r.name, sleeps: r.sleeps, bed: r.bed, size: r.size, price: r.basePrice, features: r.features }));
}

/** Price and availability of a stay, honouring the vendor's date-wise rates and inventory. */
export function stayQuote(s: AppState | null, hotel: Hotel, roomId: string, checkIn: string, checkOut: string) {
  const data = vendorDataForHotel(s, hotel.slug);
  const nights = stayNights(checkIn, checkOut);
  const room = liveRooms(hotel, data).find((r) => r.id === roomId);
  if (!room) return null;
  const perNight = nights.map((d) => (data ? rateFor(data, roomId, d) : room.price));
  const roomTotal = perNight.reduce((a, b) => a + b, 0);
  const avgRate = nights.length ? roomTotal / nights.length : room.price;
  const taxRate = avgRate > 7500 ? 0.18 : 0.12;
  const taxes = Math.round(roomTotal * taxRate);
  const soldOutDates = data && s ? nights.filter((d) => availableUnits(s, data, roomId, d) <= 0) : [];
  return { room, nights: nights.length, perNight, roomTotal, taxRate, taxes, total: roomTotal + taxes, soldOutDates, variesByDate: new Set(perNight).size > 1 };
}
