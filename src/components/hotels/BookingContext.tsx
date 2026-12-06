"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { Hotel } from "@/lib/types";
import type { AppState } from "@/data/seed";
import { defaultStayDates } from "@/lib/format";
import { useAppState } from "@/lib/store";
import { liveRooms, vendorDataForHotel, type LiveRoom } from "@/lib/stays";
import type { StayValue } from "@/components/search/StayFields";

interface Ctx {
  hotel: Hotel;
  /** Rooms as the hotel currently sells them (vendor-managed when the hotel uses the dashboard). */
  rooms: LiveRoom[];
  room: LiveRoom;
  state: AppState | null;
  roomId: string;
  setRoomId: (id: string) => void;
  stay: StayValue;
  setStay: (s: StayValue) => void;
}

const BookingCtx = createContext<Ctx | null>(null);

export function HotelBookingProvider({
  hotel,
  initial,
  children,
}: {
  hotel: Hotel;
  initial: Partial<StayValue & { roomId: string }>;
  children: ReactNode;
}) {
  const state = useAppState();
  const rooms = liveRooms(hotel, vendorDataForHotel(state, hotel.slug));
  const [roomId, setRoomId] = useState(() => {
    if (hotel.rooms.some((r) => r.id === initial.roomId)) return initial.roomId!;
    // Default to the first room that fits the party size.
    return (hotel.rooms.find((r) => r.sleeps >= (initial.guests || 2)) ?? hotel.rooms[0]).id;
  });
  const [stay, setStay] = useState<StayValue>(() => {
    const d = defaultStayDates();
    return { checkIn: initial.checkIn || d.checkIn, checkOut: initial.checkOut || d.checkOut, guests: initial.guests || 2 };
  });
  const room = rooms.find((r) => r.id === roomId) ?? rooms.find((r) => r.sleeps >= stay.guests) ?? rooms[0];
  return <BookingCtx.Provider value={{ hotel, rooms, room, state, roomId: room.id, setRoomId, stay, setStay }}>{children}</BookingCtx.Provider>;
}

export function useHotelBooking() {
  const ctx = useContext(BookingCtx);
  if (!ctx) throw new Error("useHotelBooking must be used inside HotelBookingProvider");
  return ctx;
}
