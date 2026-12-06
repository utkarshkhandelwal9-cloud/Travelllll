"use client";

import Link from "next/link";
import { useCustomer, tripPhase } from "@/components/account/useCustomer";
import { getDestination, getHotel, getHotelsByDestination } from "@/lib/queries";
import { formatDate, nightsBetween, plural, todayISO } from "@/lib/format";
import { liveOffersForDestination } from "@/lib/offers";
import { Photo } from "@/components/ui/Photo";
import { Icon } from "@/components/ui/Icon";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

export default function AccountOverview() {
  const { state, bookings, saved } = useCustomer();
  const live = bookings.filter((b) => ["current", "upcoming"].includes(tripPhase(b)));
  const next = live[0];
  const hotel = next && getHotel(next.hotelSlug);
  const destination = hotel && getDestination(hotel.destinationSlug);
  const offers = destination ? liveOffersForDestination(state, destination.slug).slice(0, 3) : [];
  const phase = next && tripPhase(next);
  const daysAway = next ? nightsBetween(todayISO(), next.checkIn) : 0;

  return (
    <div className="space-y-12">
      {next && hotel && destination ? (
        <section className="relative overflow-hidden rounded-2xl bg-forest text-paper">
          <Photo src={destination.heroImage} alt={destination.name} sizes="(min-width: 1280px) 1280px, 100vw" priority />
          <div className="absolute inset-0 bg-[rgba(12,20,17,0.55)]" />
          <div className="relative grid gap-8 p-6 md:grid-cols-[1.3fr_1fr] md:items-end md:p-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-paper/80">{phase === "current" ? "You’re in" : daysAway === 1 ? "Tomorrow" : `In ${daysAway} days`}</p>
              <h2 className="mt-2 font-display text-4xl leading-tight md:text-6xl">{destination.name}</h2>
              <p className="mt-2 text-paper/85">
                {hotel.name} · {formatDate(next.checkIn, { day: "numeric", month: "short" })} – {formatDate(next.checkOut, { day: "numeric", month: "short" })}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <ButtonLink href={`/passport/${next.code}`} variant="light">
                  <Icon name="passport" className="h-5 w-5" /> Open passport
                </ButtonLink>
                <ButtonLink href="/account/bookings" variant="outline" className="border-paper/40 text-paper hover:border-paper hover:bg-paper/10">
                  Booking details
                </ButtonLink>
              </div>
            </div>
            <div className="rounded-2xl bg-paper/10 p-5 backdrop-blur-[2px]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-paper/70">Digital Passport</p>
              <p className="mt-2 font-mono text-3xl font-bold tracking-[0.14em]">{next.code.slice(0, 4)} · {next.code.slice(4)}</p>
              <p className="mt-2 text-sm text-paper/80">{plural(offers.length, "perk")} waiting in {destination.name}</p>
            </div>
          </div>
        </section>
      ) : (
        <EmptyState icon="compass" title="No trips planned yet">
          <p>Book a stay and your Digital Passport will appear here.</p>
          <div className="mt-6">
            <ButtonLink href="/hotels">Find a hotel</ButtonLink>
          </div>
        </EmptyState>
      )}

      <section className="grid gap-4 sm:grid-cols-3">
        <Stat href="/account/bookings" icon="bed" value={live.length} label={live.length === 1 ? "Upcoming trip" : "Upcoming trips"} />
        <Stat href="/account/passport" icon="passport" value={bookings.filter((b) => b.status !== "cancelled").length} label="Digital Passports" />
        <Stat href="/account/saved" icon="heart" value={saved.length} label="Saved stays" />
      </section>

      {destination && offers.length > 0 && (
        <section>
          <div className="mb-5 flex items-end justify-between gap-4">
            <h2 className="font-display text-3xl">Perks in {destination.name}</h2>
            <Link href="/account/offers" className="text-sm font-semibold text-forest hover:text-clay">All offers</Link>
          </div>
          <ul className="grid gap-4 md:grid-cols-3">
            {offers.map((o) => (
              <li key={o.key}>
                <Link href={`/offers/${o.partner.slug}`} className="card flex h-full flex-col p-5 hover:border-ink/25">
                  <p className="font-display text-xl leading-snug text-clay">{o.title}</p>
                  <p className="mt-2 text-sm font-semibold">{o.partner.name}</p>
                  <p className="text-sm text-ink-muted">{o.partner.category} · {o.partner.area}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {destination && (
        <section>
          <h2 className="mb-5 font-display text-3xl">More stays in {destination.name}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {getHotelsByDestination(destination.slug).filter((h) => h.slug !== hotel?.slug).slice(0, 2).map((h) => (
              <Link key={h.slug} href={`/hotels/${h.slug}`} className="group card flex items-center gap-4 p-3 hover:border-ink/25">
                <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl">
                  <Photo src={h.images[0]} alt={h.name} sizes="112px" />
                </div>
                <div>
                  <p className="font-display text-lg group-hover:text-forest">{h.name}</p>
                  <p className="text-sm text-ink-muted">{h.type} · {h.area}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function Stat({ href, icon, value, label }: { href: string; icon: "bed" | "passport" | "heart"; value: number; label: string }) {
  return (
    <Link href={href} className="card flex items-center gap-4 p-5 hover:border-ink/25">
      <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-forest/10 text-forest">
        <Icon name={icon} className="h-5 w-5" />
      </span>
      <span>
        <span className="block font-display text-3xl leading-none">{value}</span>
        <span className="text-sm text-ink-muted">{label}</span>
      </span>
    </Link>
  );
}
