"use client";

import Link from "next/link";
import { useCustomer, tripPhase } from "@/components/account/useCustomer";
import { getDestination, getHotel } from "@/lib/queries";
import { liveOffersForDestination } from "@/lib/offers";
import { formatDate } from "@/lib/format";
import { categoryIcon } from "@/components/offers/OfferCard";
import { Icon } from "@/components/ui/Icon";
import { Photo } from "@/components/ui/Photo";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

export default function AccountOffers() {
  const { state, bookings } = useCustomer();
  const trips = bookings.filter((b) => ["current", "upcoming"].includes(tripPhase(b)));

  if (!trips.length) {
    return (
      <EmptyState icon="gift" title="Offers unlock with a booking">
        <p>Book a stay and the partner offers at your destination will show up here.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/hotels">Find a hotel</ButtonLink>
          <ButtonLink href="/offers" variant="outline">Browse all perks</ButtonLink>
        </div>
      </EmptyState>
    );
  }

  return (
    <div className="space-y-14">
      <div>
        <h1 className="font-display text-3xl">Partner offers for your trips</h1>
        <p className="mt-1 text-ink-muted">Show your passport code before you order or pay.</p>
      </div>
      {trips.map((trip) => {
        const hotel = getHotel(trip.hotelSlug)!;
        const destination = getDestination(hotel.destinationSlug)!;
        const offers = liveOffersForDestination(state, destination.slug);
        return (
          <section key={trip.code}>
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl">{destination.name}</h2>
                <p className="text-sm text-ink-muted">
                  Valid {formatDate(trip.checkIn, { day: "numeric", month: "short" })} – {formatDate(trip.checkOut, { day: "numeric", month: "short" })} with passport{" "}
                  <Link href={`/passport/${trip.code}`} className="font-mono font-semibold text-ink underline underline-offset-4">{trip.code}</Link>
                </p>
              </div>
            </div>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {offers.map((o) => (
                <li key={o.key}>
                  <Link href={`/offers/${o.partner.slug}`} className="group card flex h-full flex-col overflow-hidden hover:border-ink/25">
                    <div className="relative aspect-[16/9] bg-sand">
                      <Photo src={o.partner.image} alt={o.partner.name} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
                      <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-paper/95 px-2.5 py-1 text-xs font-medium">
                        <Icon name={categoryIcon[o.partner.category]} className="h-3.5 w-3.5" /> {o.partner.category}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <p className="font-display text-xl leading-snug text-clay">{o.title}</p>
                      <p className="mt-1 text-sm text-ink-soft">{o.detail}</p>
                      <p className="mt-auto pt-3 text-sm font-semibold">{o.partner.name} <span className="font-normal text-ink-muted">· {o.partner.area}</span></p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
