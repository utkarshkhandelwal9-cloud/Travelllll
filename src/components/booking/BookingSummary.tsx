import type { Destination, Hotel } from "@/lib/types";
import type { LiveRoom, stayQuote } from "@/lib/stays";
import { formatDate, formatPrice, plural } from "@/lib/format";
import { Photo } from "@/components/ui/Photo";
import { Icon } from "@/components/ui/Icon";

export function BookingSummary({
  hotel,
  destination,
  room,
  checkIn,
  checkOut,
  guests,
  nights,
  perkCount,
  q,
}: {
  q: NonNullable<ReturnType<typeof stayQuote>>;
  hotel: Hotel;
  destination: Destination;
  room: LiveRoom;
  checkIn: string;
  checkOut: string;
  guests: number;
  nights: number;
  perkCount: number;
}) {
  return (
    <div className="card overflow-hidden">
      <div className="flex gap-4 p-5">
        <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-sand">
          <Photo src={hotel.images[0]} alt={hotel.name} sizes="96px" />
        </div>
        <div className="min-w-0">
          <p className="font-display text-xl leading-snug">{hotel.name}</p>
          <p className="text-sm text-ink-muted">
            {hotel.area}, {destination.name}
          </p>
          <p className="mt-1 text-sm font-medium">{room.name}</p>
        </div>
      </div>
      <dl className="grid grid-cols-3 border-y border-ink/10 text-sm">
        <div className="p-4">
          <dt className="field-label">Check-in</dt>
          <dd className="font-semibold">{formatDate(checkIn, { day: "numeric", month: "short" })}</dd>
          <dd className="text-xs text-ink-muted">from {hotel.checkIn}</dd>
        </div>
        <div className="border-x border-ink/10 p-4">
          <dt className="field-label">Check-out</dt>
          <dd className="font-semibold">{formatDate(checkOut, { day: "numeric", month: "short" })}</dd>
          <dd className="text-xs text-ink-muted">by {hotel.checkOut}</dd>
        </div>
        <div className="p-4">
          <dt className="field-label">Guests</dt>
          <dd className="font-semibold">{guests}</dd>
          <dd className="text-xs text-ink-muted">{plural(nights, "night")}</dd>
        </div>
      </dl>
      <dl className="space-y-2 p-5 text-[15px]">
        <div className="flex justify-between text-ink-soft">
          <dt>
            {q.variesByDate ? `${plural(nights, "night")} (rates vary by date)` : `${formatPrice(q.perNight[0])} × ${plural(nights, "night")}`}
          </dt>
          <dd>{formatPrice(q.roomTotal)}</dd>
        </div>
        <div className="flex justify-between text-ink-soft">
          <dt>Taxes (GST {Math.round(q.taxRate * 100)}%)</dt>
          <dd>{formatPrice(q.taxes)}</dd>
        </div>
        <div className="flex justify-between text-forest">
          <dt>Platform commission</dt>
          <dd className="font-semibold">{formatPrice(0)}</dd>
        </div>
        <div className="flex justify-between border-t border-ink/10 pt-3 text-lg font-semibold">
          <dt>Total</dt>
          <dd>{formatPrice(q.total)}</dd>
        </div>
      </dl>
      <div className="flex gap-3 bg-clay-soft p-5 text-sm">
        <Icon name="passport" className="mt-0.5 h-5 w-5 shrink-0 text-clay" />
        <p className="text-ink-soft">
          <span className="font-semibold text-ink">Digital Passport included.</span> Issued as soon as your booking is confirmed, with {plural(perkCount, "perk")} in{" "}
          {destination.name}.
        </p>
      </div>
    </div>
  );
}
