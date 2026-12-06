"use client";

import { useCustomer } from "@/components/account/useCustomer";
import { toggleSaved } from "@/components/account/SaveButton";
import { getHotel } from "@/lib/queries";
import { HotelCard } from "@/components/hotels/HotelCard";
import { Icon } from "@/components/ui/Icon";
import { EmptyState } from "@/components/ui/EmptyState";
import { ButtonLink } from "@/components/ui/Button";

export default function SavedStays() {
  const { account, saved } = useCustomer();
  const hotels = saved.map((s) => getHotel(s)).filter((h) => !!h);
  return (
    <div>
      <h1 className="mb-6 font-display text-3xl">Saved properties</h1>
      {hotels.length ? (
        <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {hotels.map((h) => (
            <div key={h.slug} className="relative">
              <HotelCard hotel={h} />
              <button
                type="button"
                onClick={() => toggleSaved(account.id, h.slug)}
                className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-paper/95 text-clay shadow-sm hover:bg-white"
                aria-label={`Remove ${h.name} from saved`}
              >
                <Icon name="heart" className="h-5 w-5 fill-clay stroke-clay" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState icon="heart" title="No saved stays yet">
          <p>Tap Save on any hotel to keep it here for later.</p>
          <div className="mt-6">
            <ButtonLink href="/hotels">Browse hotels</ButtonLink>
          </div>
        </EmptyState>
      )}
    </div>
  );
}
