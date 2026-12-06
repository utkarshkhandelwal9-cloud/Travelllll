"use client";

import { useRouter } from "next/navigation";
import { formatDate, formatPrice, plural } from "@/lib/format";
import { stayQuote } from "@/lib/stays";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { StayFields } from "@/components/search/StayFields";
import { useHotelBooking } from "./BookingContext";

export function BookingPanel({ perkCount }: { perkCount: number }) {
  const router = useRouter();
  const { hotel, rooms, room, state, setRoomId, stay, setStay } = useHotelBooking();
  const q = stayQuote(state, hotel, room.id, stay.checkIn, stay.checkOut)!;
  const nights = q.nights;
  const maxGuests = Math.max(...rooms.map((r) => r.sleeps));
  const fits = room.sleeps >= stay.guests;
  const soldOut = q.soldOutDates.length > 0;
  const canBook = nights > 0 && fits && !soldOut;

  const reserve = () => {
    const params = new URLSearchParams({ room: room.id, checkIn: stay.checkIn, checkOut: stay.checkOut, guests: String(stay.guests) });
    router.push(`/book/${hotel.slug}?${params.toString()}`);
  };

  return (
    <div id="book" className="card scroll-mt-24 p-5 md:p-6">
      <p>
        <span className="text-2xl font-semibold">{formatPrice(nights > 0 ? Math.round(q.roomTotal / nights) : room.price)}</span>
        <span className="text-ink-muted"> / night{q.variesByDate && " (average)"}</span>
      </p>
      <p className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-forest/10 px-2.5 py-1 text-xs font-semibold text-forest">
        <Icon name="shield" className="h-3.5 w-3.5" /> 0% commission. Hotel’s own rate.
      </p>

      <div className="mt-5 space-y-3">
        <label className="block">
          <span className="field-label">Room</span>
          <select className="field" value={room.id} onChange={(e) => setRoomId(e.target.value)}>
            {rooms.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} · {formatPrice(r.price)}
              </option>
            ))}
          </select>
        </label>
        <StayFields value={stay} onChange={setStay} maxGuests={maxGuests} layout="stack" />
      </div>

      {!fits && (
        <p className="mt-3 text-sm text-clay">
          The {room.name} sleeps up to {room.sleeps}. Choose a larger room or fewer guests.
        </p>
      )}

      {soldOut && (
        <p className="mt-3 rounded-xl bg-clay-soft p-3 text-sm text-clay" role="alert">
          The {room.name} is sold out on {q.soldOutDates.map((d) => formatDate(d, { day: "numeric", month: "short" })).join(", ")}. Try another room or different dates.
        </p>
      )}

      {nights > 0 && (
        <dl className="mt-5 space-y-2 border-t border-ink/10 pt-4 text-[15px]">
          <Row label={q.variesByDate ? `${plural(nights, "night")} (rates vary by date)` : `${formatPrice(q.perNight[0])} × ${plural(nights, "night")}`} value={formatPrice(q.roomTotal)} />
          <Row label={`Taxes (GST ${Math.round(q.taxRate * 100)}%)`} value={formatPrice(q.taxes)} />
          <Row label="Platform commission" value={formatPrice(0)} highlight />
          <div className="flex justify-between border-t border-ink/10 pt-3 text-base font-semibold">
            <dt>Total</dt>
            <dd>{formatPrice(q.total)}</dd>
          </div>
        </dl>
      )}

      <Button variant="accent" size="lg" className="mt-5 w-full" disabled={!canBook} onClick={reserve}>
        Reserve
      </Button>
      <p className="mt-3 text-center text-xs text-ink-muted">You won’t be charged yet.</p>

      <div className="mt-5 flex gap-3 rounded-xl bg-clay-soft p-4 text-sm">
        <Icon name="passport" className="mt-0.5 h-5 w-5 shrink-0 text-clay" />
        <p className="text-ink-soft">
          <span className="font-semibold text-ink">Includes a Digital Passport</span> with {plural(perkCount, "local perk")} nearby.
        </p>
      </div>
    </div>
  );
}

function Row({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={`flex justify-between ${highlight ? "text-forest" : "text-ink-soft"}`}>
      <dt>{label}</dt>
      <dd className={highlight ? "font-semibold" : ""}>{value}</dd>
    </div>
  );
}

export function MobileBookingBar() {
  const { room } = useHotelBooking();
  return (
    <div className="mobile-booking-bar fixed inset-x-0 bottom-0 z-30 border-t border-ink/10 bg-paper/95 backdrop-blur-sm lg:hidden">
      <div className="container flex items-center justify-between gap-4 py-3">
        <p className="text-sm">
          <span className="text-lg font-semibold">{formatPrice(room.price)}</span>
          <span className="text-ink-muted"> / night</span>
          <span className="block text-xs text-ink-muted">{room.name}</span>
        </p>
        <a href="#book" className="inline-flex h-11 items-center rounded-full bg-clay px-6 text-[15px] font-semibold text-white">
          Choose dates
        </a>
      </div>
    </div>
  );
}
