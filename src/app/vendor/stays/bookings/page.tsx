"use client";

import { useState } from "react";
import { useStays } from "@/components/vendor/stays/useStays";
import { BookingStatusBadge, setBookingStatus } from "@/components/vendor/stays/StatusBadge";
import { PageHeader } from "@/components/vendor/VendorShell";
import { ChipButton } from "@/components/ui/ChipButton";
import { Icon } from "@/components/ui/Icon";
import { formatDate, formatPrice, plural, todayISO } from "@/lib/format";
import { update } from "@/lib/store";
import type { StoredBooking } from "@/lib/types";

const filters = ["Upcoming", "In house", "Past", "Cancelled", "All"] as const;
type Filter = (typeof filters)[number];

function matches(b: StoredBooking, f: Filter, today: string) {
  switch (f) {
    case "Upcoming":
      return b.status === "confirmed" && b.checkOut > today;
    case "In house":
      return b.status === "checked-in";
    case "Past":
      return b.status === "checked-out" || (b.status === "confirmed" && b.checkOut <= today);
    case "Cancelled":
      return b.status === "cancelled";
    default:
      return true;
  }
}

export default function StaysBookings() {
  const { data, bookings } = useStays();
  const today = todayISO();
  const [filter, setFilter] = useState<Filter>("Upcoming");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const roomName = (id: string) => data.rooms.find((r) => r.id === id)?.name ?? id;

  const term = q.trim().toLowerCase();
  const list = bookings
    .filter((b) => matches(b, filter, today))
    .filter((b) => !term || b.code.toLowerCase().includes(term) || b.guest.fullName.toLowerCase().includes(term) || b.guest.email.toLowerCase().includes(term))
    .sort((a, b) => (filter === "Past" || filter === "All" ? b.checkIn.localeCompare(a.checkIn) : a.checkIn.localeCompare(b.checkIn)));

  return (
    <div className="space-y-6">
      <PageHeader title="Bookings" description="Every reservation for your property. Guests pay you directly at zero commission." />

      {!data.property.hotelSlug && (
        <div className="rounded-2xl border border-dashed border-ink/20 bg-white p-6 text-sm text-ink-muted">
          Bookings appear here once your listing is live. Your property is currently in review.
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2 overflow-x-auto scrollbar-none">
          {filters.map((f) => (
            <ChipButton key={f} active={filter === f} onClick={() => setFilter(f)}>
              {f} <span className="opacity-60">{bookings.filter((b) => matches(b, f, today)).length}</span>
            </ChipButton>
          ))}
        </div>
        <label className="relative sm:w-72">
          <span className="sr-only">Search bookings</span>
          <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Guest name, email or code" className="field pl-9" />
        </label>
      </div>

      <div className="overflow-hidden rounded-2xl border border-ink/10 bg-white">
        {list.length === 0 ? (
          <p className="p-8 text-center text-sm text-ink-muted">No bookings match.</p>
        ) : (
          <ul className="divide-y divide-ink/10">
            {list.map((b) => {
              const expanded = open === b.code;
              return (
                <li key={b.code}>
                  <button type="button" onClick={() => setOpen(expanded ? null : b.code)} aria-expanded={expanded} className="grid w-full grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-5 py-4 text-left hover:bg-paper/60 md:grid-cols-[1.4fr_1fr_1fr_auto_auto]">
                    <span>
                      <span className="block font-medium">{b.guest.fullName}</span>
                      <span className="font-mono text-xs text-ink-muted">{b.code}</span>
                    </span>
                    <span className="text-sm md:order-none">
                      {formatDate(b.checkIn, { day: "numeric", month: "short" })} → {formatDate(b.checkOut, { day: "numeric", month: "short" })}
                      <span className="block text-xs text-ink-muted">{plural(b.nights, "night")} · {plural(b.guests, "guest")}</span>
                    </span>
                    <span className="hidden text-sm md:block">{roomName(b.roomId)}</span>
                    <span className="hidden text-sm font-semibold tabular-nums md:block">{formatPrice(b.total)}</span>
                    <BookingStatusBadge status={b.status} />
                  </button>
                  {expanded && <BookingDetail booking={b} roomName={roomName(b.roomId)} today={today} />}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

function BookingDetail({ booking: b, roomName, today }: { booking: StoredBooking; roomName: string; today: string }) {
  const act = (status: StoredBooking["status"], question?: string) => {
    if (question && !window.confirm(question)) return;
    setBookingStatus(update, b.code, status);
  };
  return (
    <div className="grid gap-5 border-t border-ink/10 bg-paper/50 px-5 py-5 text-sm md:grid-cols-3">
      <dl className="space-y-2">
        <div><dt className="text-xs uppercase tracking-wider text-ink-muted">Room</dt><dd>{roomName}</dd></div>
        <div><dt className="text-xs uppercase tracking-wider text-ink-muted">Booked on</dt><dd>{formatDate(b.createdAt.slice(0, 10))}</dd></div>
        <div><dt className="text-xs uppercase tracking-wider text-ink-muted">Digital Passport</dt><dd className="font-mono">{b.status === "cancelled" ? "Deactivated" : b.code}</dd></div>
      </dl>
      <dl className="space-y-2">
        <div><dt className="text-xs uppercase tracking-wider text-ink-muted">Guest</dt><dd>{b.guest.fullName}</dd></div>
        <div><dt className="text-xs uppercase tracking-wider text-ink-muted">Contact</dt><dd><a className="text-forest underline-offset-2 hover:underline" href={`mailto:${b.guest.email}`}>{b.guest.email}</a><br />{b.guest.phone}</dd></div>
        <div><dt className="text-xs uppercase tracking-wider text-ink-muted">Requests</dt><dd>{b.guest.requests || "None"}</dd></div>
      </dl>
      <div className="space-y-3">
        <dl className="space-y-1 tabular-nums">
          <div className="flex justify-between"><dt>Room total</dt><dd>{formatPrice(b.roomTotal)}</dd></div>
          <div className="flex justify-between"><dt>Taxes</dt><dd>{formatPrice(b.taxes)}</dd></div>
          <div className="flex justify-between"><dt>Commission</dt><dd>{formatPrice(0)}</dd></div>
          <div className="flex justify-between border-t border-ink/10 pt-1 font-semibold"><dt>You receive</dt><dd>{formatPrice(b.total)}</dd></div>
        </dl>
        <div className="flex flex-wrap gap-2">
          {b.status === "confirmed" && b.checkIn <= today && b.checkOut >= today && (
            <button type="button" onClick={() => act("checked-in")} className="rounded-full bg-forest px-4 py-2 font-semibold text-paper">Check in</button>
          )}
          {b.status === "checked-in" && (
            <button type="button" onClick={() => act("checked-out")} className="rounded-full bg-forest px-4 py-2 font-semibold text-paper">Check out</button>
          )}
          {b.status === "confirmed" && b.checkIn >= today && (
            <button type="button" onClick={() => act("cancelled", `Cancel booking ${b.code} for ${b.guest.fullName}? Their Digital Passport will stop working.`)} className="rounded-full border border-clay/40 px-4 py-2 font-semibold text-clay hover:bg-clay-soft">
              Cancel booking
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
