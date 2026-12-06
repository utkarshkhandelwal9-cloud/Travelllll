"use client";

import type { Destination, Hotel } from "@/lib/types";
import { useAppState } from "@/lib/store";
import { liveRooms, stayQuote, vendorDataForHotel } from "@/lib/stays";
import { parseDate } from "@/lib/format";
import { BookingFlow } from "./BookingFlow";
import { BookingSummary } from "./BookingSummary";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

/** Client side of /book: prices come from the hotel's live, date-wise rates. */
export function Checkout({ hotel, destination, perkCount, roomId, checkIn, checkOut, guests }: { hotel: Hotel; destination: Destination; perkCount: number; roomId?: string; checkIn?: string; checkOut?: string; guests: number }) {
  const state = useAppState();
  const hotelHref = `/hotels/${hotel.slug}`;
  const room = liveRooms(hotel, vendorDataForHotel(state, hotel.slug)).find((r) => r.id === roomId);
  const q = room && checkIn && checkOut && parseDate(checkIn) && parseDate(checkOut) ? stayQuote(state, hotel, room.id, checkIn, checkOut) : null;

  if (!room || !q || q.nights <= 0 || guests <= 0 || guests > room.sleeps) {
    return (
      <div className="container max-w-2xl py-20">
        <EmptyState icon="calendar" title="Let’s pick your room and dates">
          <p>Some booking details are missing or don’t fit the selected room.</p>
          <div className="mt-6">
            <ButtonLink href={`${hotelHref}#book`}>Back to {hotel.name}</ButtonLink>
          </div>
        </EmptyState>
      </div>
    );
  }

  const editHref = `${hotelHref}?${new URLSearchParams({ room: room.id, checkIn: checkIn!, checkOut: checkOut!, guests: String(guests) })}#book`;
  return (
    <div className="container py-10 md:py-14">
      <div className="grid gap-10 lg:grid-cols-[1fr_420px] lg:gap-16">
        <BookingFlow hotel={hotel} room={room} q={q} checkIn={checkIn!} checkOut={checkOut!} guests={guests} nights={q.nights} editHref={editHref} />
        <aside className="order-first lg:order-none lg:sticky lg:top-24 lg:h-fit">
          <BookingSummary hotel={hotel} destination={destination} room={room} q={q} checkIn={checkIn!} checkOut={checkOut!} guests={guests} nights={q.nights} perkCount={perkCount} />
        </aside>
      </div>
    </div>
  );
}
