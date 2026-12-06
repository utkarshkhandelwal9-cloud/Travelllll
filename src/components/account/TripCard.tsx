"use client";

import Link from "next/link";
import type { StoredBooking } from "@/lib/types";
import { getDestination, getHotel } from "@/lib/queries";
import { formatDate, formatPrice, plural } from "@/lib/format";
import { Photo } from "@/components/ui/Photo";
import { Icon } from "@/components/ui/Icon";
import { tripPhase, type TripPhase } from "./useCustomer";

const phaseLabel: Record<TripPhase, { text: string; cls: string }> = {
  current: { text: "Staying now", cls: "bg-clay text-white" },
  upcoming: { text: "Upcoming", cls: "bg-forest text-paper" },
  past: { text: "Completed", cls: "bg-sand text-ink-soft" },
  cancelled: { text: "Cancelled", cls: "bg-ink/10 text-ink-muted" },
};

export function TripCard({ booking }: { booking: StoredBooking }) {
  const hotel = getHotel(booking.hotelSlug);
  const destination = hotel && getDestination(hotel.destinationSlug);
  if (!hotel || !destination) return null;
  const phase = tripPhase(booking);
  const room = hotel.rooms.find((r) => r.id === booking.roomId);
  return (
    <article className="card grid overflow-hidden sm:grid-cols-[220px_1fr]">
      <div className="relative aspect-[16/9] sm:aspect-auto sm:min-h-[190px]">
        <Photo src={hotel.images[0]} alt={hotel.name} sizes="(min-width: 640px) 220px, 100vw" className={phase === "cancelled" ? "grayscale" : ""} />
        <span className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold ${phaseLabel[phase].cls}`}>{phaseLabel[phase].text}</span>
      </div>
      <div className="flex flex-col p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">{destination.name}, {destination.region}</p>
        <h3 className="mt-1 font-display text-2xl leading-snug">{hotel.name}</h3>
        <p className="mt-1 text-[15px] text-ink-soft">
          {formatDate(booking.checkIn, { day: "numeric", month: "short" })} – {formatDate(booking.checkOut, { day: "numeric", month: "short", year: "numeric" })} · {plural(booking.nights, "night")} · {room?.name ?? "Room"} · {plural(booking.guests, "guest")}
        </p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
          <p className="text-sm">
            <span className="text-ink-muted">Passport </span>
            <span className={`font-mono font-bold tracking-wider ${phase === "cancelled" ? "text-ink-muted line-through" : ""}`}>{booking.code}</span>
            <span className="text-ink-muted"> · {formatPrice(booking.total)}</span>
          </p>
          <div className="flex gap-2">
            <Link href={`/hotels/${hotel.slug}`} className="inline-flex h-9 items-center rounded-full border border-ink/20 px-4 text-sm font-medium hover:border-ink/50">
              Hotel
            </Link>
            {phase !== "cancelled" && (
              <Link href={`/passport/${booking.code}`} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-forest px-4 text-sm font-medium text-paper hover:bg-forest-light">
                <Icon name="passport" className="h-4 w-4" /> Passport
              </Link>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
