"use client";

import { useState } from "react";
import { useCustomer, tripPhase, type TripPhase } from "@/components/account/useCustomer";
import { TripCard } from "@/components/account/TripCard";
import { ChipButton } from "@/components/ui/ChipButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ButtonLink } from "@/components/ui/Button";

const filters: { id: "active" | TripPhase; label: string }[] = [
  { id: "active", label: "Upcoming & current" },
  { id: "past", label: "Completed" },
  { id: "cancelled", label: "Cancelled" },
];

export default function MyBookings() {
  const { bookings } = useCustomer();
  const [filter, setFilter] = useState<(typeof filters)[number]["id"]>("active");
  const list = bookings.filter((b) => {
    const p = tripPhase(b);
    return filter === "active" ? p === "current" || p === "upcoming" : p === filter;
  });
  if (filter === "past") list.reverse();

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl">My bookings</h1>
        <ButtonLink href="/hotels" size="sm">Book another stay</ButtonLink>
      </div>
      <div className="mb-6 flex gap-2 overflow-x-auto scrollbar-none">
        {filters.map((f) => (
          <ChipButton key={f.id} active={filter === f.id} onClick={() => setFilter(f.id)}>
            {f.label}
          </ChipButton>
        ))}
      </div>
      {list.length ? (
        <div className="grid gap-4">
          {list.map((b) => (
            <TripCard key={b.code} booking={b} />
          ))}
        </div>
      ) : (
        <EmptyState icon="bed" title="Nothing here">
          {filter === "active" ? "You have no upcoming stays." : "No bookings in this list."}
        </EmptyState>
      )}
    </div>
  );
}
