import Link from "next/link";
import type { Hotel } from "@/lib/types";
import { getDestination, getPartners, lowestPrice } from "@/lib/queries";
import { formatPrice } from "@/lib/format";
import { Photo } from "@/components/ui/Photo";
import { Rating } from "@/components/ui/Rating";
import { Tag } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";

export function HotelCard({ hotel, query = "", layout = "grid" }: { hotel: Hotel; query?: string; layout?: "grid" | "row" }) {
  const destination = getDestination(hotel.destinationSlug);
  const perks = getPartners({ destination: hotel.destinationSlug }).length;
  const href = `/hotels/${hotel.slug}${query ? `?${query}` : ""}`;

  if (layout === "row") {
    return (
      <Link href={href} className="group card grid overflow-hidden transition-shadow hover:shadow-[0_12px_40px_-18px_rgba(0,0,0,0.35)] sm:grid-cols-[minmax(0,260px)_1fr]">
        <div className="relative aspect-[16/10] sm:aspect-auto sm:min-h-[220px]">
          <Photo src={hotel.images[0]} alt={hotel.name} sizes="(min-width: 640px) 260px, 100vw" />
        </div>
        <div className="flex flex-col p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
                {hotel.type} · {hotel.area}, {destination?.name}
              </p>
              <h3 className="mt-1 font-display text-2xl leading-snug group-hover:text-forest">{hotel.name}</h3>
            </div>
            <Rating value={hotel.rating} className="shrink-0" />
          </div>
          <p className="mt-2 text-[15px] text-ink-soft">{hotel.summary}</p>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {hotel.highlights.slice(0, 3).map((h) => (
              <li key={h}>
                <Tag>{h}</Tag>
              </li>
            ))}
          </ul>
          <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-5">
            <p className="inline-flex items-center gap-1.5 text-sm font-medium text-clay">
              <Icon name="passport" className="h-4 w-4" />
              Passport unlocks {perks} local perks
            </p>
            <p className="text-right">
              <span className="text-xs text-ink-muted">from </span>
              <span className="text-xl font-semibold">{formatPrice(lowestPrice(hotel.slug))}</span>
              <span className="text-xs text-ink-muted"> / night</span>
            </p>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link href={href} className="group block">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-sand">
        <Photo src={hotel.images[0]} alt={hotel.name} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="transition-transform duration-700 group-hover:scale-[1.03]" />
        <span className="absolute left-3 top-3">
          <Tag tone="light">{hotel.type}</Tag>
        </span>
      </div>
      <div className="mt-3 flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-xl leading-snug group-hover:text-forest">{hotel.name}</h3>
          <p className="text-sm text-ink-muted">
            {hotel.area}, {destination?.name}
          </p>
        </div>
        <Rating value={hotel.rating} className="shrink-0 pt-1" />
      </div>
      <p className="mt-2 text-sm">
        <span className="font-semibold">{formatPrice(lowestPrice(hotel.slug))}</span>
        <span className="text-ink-muted"> / night · {perks} local perks</span>
      </p>
    </Link>
  );
}
