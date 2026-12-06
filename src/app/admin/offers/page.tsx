"use client";

import { useState } from "react";
import { useAdmin, useBusinessVendors } from "@/components/admin/useAdmin";
import { PageHeader } from "@/components/vendor/VendorShell";
import { adminUpdate, eligibilityKey, isOfferEligible } from "@/lib/geo";
import { offerAvailability } from "@/lib/verify";
import { formatDate } from "@/lib/format";

export default function OfferEligibility() {
  const { state } = useAdmin();
  const vendors = useBusinessVendors();
  const [q, setQ] = useState("");
  const zoneName = (id: string) => state.platform.zones.find((z) => z.id === id)?.name ?? "Removed zone";
  const term = q.trim().toLowerCase();
  const rows = vendors.flatMap((v) => v.data.offers.map((o) => ({ v, o }))).filter(({ v, o }) => !term || o.title.toLowerCase().includes(term) || v.data.profile.name.toLowerCase().includes(term));

  return (
    <div className="space-y-6">
      <PageHeader title="Offer eligibility" description="Decide which partner offers may be shown to travellers and redeemed with a Digital Passport. Ineligible offers disappear for travellers and can’t be redeemed." />
      <input className="field sm:w-80" placeholder="Search offers or businesses" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search offers" />
      <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="text-xs uppercase tracking-wider text-ink-muted">
            <tr className="border-b border-ink/10"><th className="px-5 py-3">Offer</th><th className="px-3 py-3">Business</th><th className="px-3 py-3">Zones</th><th className="px-3 py-3">Vendor status</th><th className="px-5 py-3 text-right">Eligible</th></tr>
          </thead>
          <tbody className="divide-y divide-ink/10">
            {rows.map(({ v, o }) => {
              const eligible = isOfferEligible(state, v.id, o.id);
              const a = offerAvailability(v.data, o);
              const zones = o.zoneIds?.length ? o.zoneIds : v.data.geo?.zoneIds ?? [];
              return (
                <tr key={`${v.id}-${o.id}`}>
                  <td className="px-5 py-3"><p className="font-medium">{o.title}</p><p className="text-xs text-ink-muted">{formatDate(o.validFrom, { day: "numeric", month: "short" })} – {formatDate(o.validUntil, { day: "numeric", month: "short", year: "numeric" })}</p></td>
                  <td className="px-3 py-3">{v.data.profile.name}</td>
                  <td className="px-3 py-3 text-ink-soft">{zones.length ? zones.map(zoneName).join(", ") : "None selected"}</td>
                  <td className="px-3 py-3">{a.ok ? "Live" : a.reason}</td>
                  <td className="px-5 py-3 text-right">
                    <button type="button" role="switch" aria-checked={eligible} aria-label={`${o.title} eligible`} onClick={() => adminUpdate((s) => { s.platform.offerEligibility[eligibilityKey(v.id, o.id)] = !eligible; })} className={`relative inline-block h-6 w-11 rounded-full ${eligible ? "bg-forest" : "bg-ink/20"}`}>
                      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${eligible ? "left-[1.375rem]" : "left-0.5"}`} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {rows.length === 0 && <p className="p-8 text-center text-sm text-ink-muted">No offers match.</p>}
      </div>
    </div>
  );
}
