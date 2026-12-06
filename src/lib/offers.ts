import type { AppState } from "@/data/seed";
import type { Partner } from "./types";
import { getPartners } from "./queries";
import { offerAvailability } from "./verify";
import { isOfferEligible } from "./geo";

export interface LiveOffer {
  key: string;
  partner: Partner;
  title: string;
  detail: string;
}

/** Offers a passport holder can use in a destination: partners' live offers where they manage them, otherwise the listed perk. */
export function liveOffersForDestination(s: AppState | null, destinationSlug: string): LiveOffer[] {
  return getPartners({ destination: destinationSlug }).flatMap((partner) => {
    const entry = s && Object.entries(s.businesses).find(([, b]) => b.profile.partnerSlug === partner.slug);
    if (!entry) return [{ key: partner.slug, partner, title: partner.benefit.headline, detail: partner.benefit.detail }];
    const [vendorId, managed] = entry;
    return managed.offers
      .filter((o) => offerAvailability(managed, o).ok && isOfferEligible(s, vendorId, o.id))
      .map((o) => ({ key: `${partner.slug}-${o.id}`, partner, title: o.title, detail: o.description }));
  });
}
