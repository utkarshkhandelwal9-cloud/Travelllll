import Link from "next/link";
import type { Partner, PartnerCategory } from "@/lib/types";
import { getDestination } from "@/lib/queries";
import { Photo } from "@/components/ui/Photo";
import { Icon, type IconName } from "@/components/ui/Icon";

export const categoryIcon: Record<PartnerCategory, IconName> = {
  "Café": "coffee",
  Restaurant: "utensils",
  Souvenirs: "gift",
  Activities: "compass",
};

export function OfferCard({ partner, showDestination = true }: { partner: Partner; showDestination?: boolean }) {
  const destination = getDestination(partner.destinationSlug);
  return (
    <Link href={`/offers/${partner.slug}`} className="group card flex flex-col overflow-hidden transition-shadow hover:shadow-[0_12px_40px_-18px_rgba(0,0,0,0.35)]">
      <div className="relative aspect-[16/10] bg-sand">
        <Photo src={partner.image} alt={partner.name} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-paper/95 px-2.5 py-1 text-xs font-medium">
          <Icon name={categoryIcon[partner.category]} className="h-3.5 w-3.5" />
          {partner.category}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="font-display text-xl leading-snug text-clay">{partner.benefit.headline}</p>
        <p className="mt-2 text-[15px] font-semibold text-ink">{partner.name}</p>
        <p className="text-sm text-ink-muted">
          {partner.area}
          {showDestination && destination ? `, ${destination.name}` : ""}
        </p>
        <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-forest group-hover:text-clay">
          View perk <Icon name="arrowRight" className="h-4 w-4" />
        </span>
      </div>
    </Link>
  );
}
