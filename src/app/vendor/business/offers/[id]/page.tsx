"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { updateBusiness, useBusiness } from "@/components/vendor/business/useBusiness";
import { OfferForm } from "@/components/vendor/business/OfferForm";
import { PageHeader } from "@/components/vendor/VendorShell";
import { redemptionCount } from "@/lib/verify";

export default function EditOffer() {
  const { id } = useParams<{ id: string }>();
  const { account, state, data } = useBusiness();
  const router = useRouter();
  const offer = data.offers.find((o) => o.id === id);

  if (!offer)
    return (
      <div className="space-y-4">
        <PageHeader title="Offer not found" />
        <Link href="/vendor/business/offers" className="font-semibold text-forest">Back to offers</Link>
      </div>
    );

  const used = redemptionCount(data, offer.id);
  const remove = () => {
    if (!window.confirm(`Delete “${offer.title}”? Its redemption history stays in your records.`)) return;
    updateBusiness(account.id, (b) => void (b.offers = b.offers.filter((o) => o.id !== offer.id)));
    router.push("/vendor/business/offers");
  };

  return (
    <div className="space-y-6">
      <Link href="/vendor/business/offers" className="text-sm text-ink-muted hover:text-ink">← Offers</Link>
      <PageHeader
        title="Edit offer"
        description={`Redeemed ${used} ${used === 1 ? "time" : "times"} so far.`}
        actions={<button type="button" onClick={remove} className="rounded-full border border-clay/40 px-4 py-2 text-sm font-semibold text-clay hover:bg-clay-soft">Delete offer</button>}
      />
      <OfferForm
        zoneOptions={state.platform.zones.filter((z) => z.active && data.geo?.zoneIds.includes(z.id))}
        key={offer.id}
        initial={offer}
        submitLabel="Save changes"
        onSubmit={(d) => {
          updateBusiness(account.id, (b) => {
            const i = b.offers.findIndex((o) => o.id === offer.id);
            if (i >= 0) b.offers[i] = { ...b.offers[i], ...d };
          });
          router.push("/vendor/business/offers");
        }}
      />
    </div>
  );
}
