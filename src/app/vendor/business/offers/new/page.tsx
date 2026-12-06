"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { updateBusiness, useBusiness } from "@/components/vendor/business/useBusiness";
import { OfferForm, emptyDraft } from "@/components/vendor/business/OfferForm";
import { PageHeader } from "@/components/vendor/VendorShell";
import { newId } from "@/lib/store";

export default function NewOffer() {
  const { account, state, data } = useBusiness();
  const router = useRouter();
  return (
    <div className="space-y-6">
      <Link href="/vendor/business/offers" className="text-sm text-ink-muted hover:text-ink">← Offers</Link>
      <PageHeader title="New offer" description="Passport holders staying in your town will see this on your partner page." />
      <OfferForm
        zoneOptions={state.platform.zones.filter((z) => z.active && data.geo?.zoneIds.includes(z.id))}
        showTemplates
        initial={emptyDraft()}
        submitLabel="Create offer"
        onSubmit={(d) => {
          updateBusiness(account.id, (b) => void b.offers.unshift({ ...d, id: newId("off"), createdAt: new Date().toISOString() }));
          router.push("/vendor/business/offers");
        }}
      />
    </div>
  );
}
