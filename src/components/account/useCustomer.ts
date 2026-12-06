"use client";

import { useSession } from "@/lib/auth";
import { isCustomersBooking } from "@/lib/bookings";
import { todayISO } from "@/lib/format";
import type { StoredBooking } from "@/lib/types";

export type TripPhase = "current" | "upcoming" | "past" | "cancelled";

export function tripPhase(b: StoredBooking, today = todayISO()): TripPhase {
  if (b.status === "cancelled") return "cancelled";
  if (b.status === "checked-out" || b.checkOut < today) return "past";
  if (b.checkIn <= today) return "current";
  return "upcoming";
}

/** The signed-in customer and their bookings (by account, or by matching email). */
export function useCustomer() {
  const { account, state } = useSession();
  const bookings = state && account ? state.bookings.filter((b) => isCustomersBooking(b, account.id, account.email)) : [];
  const sorted = [...bookings].sort((a, b) => a.checkIn.localeCompare(b.checkIn));
  const saved = (state && account && state.saved[account.id]) || [];
  return { account: account!, state: state!, bookings: sorted, saved };
}
