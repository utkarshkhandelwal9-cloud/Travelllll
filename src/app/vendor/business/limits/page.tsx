"use client";

import Link from "next/link";
import { updateBusiness, useBusiness } from "@/components/vendor/business/useBusiness";
import { LimitField } from "@/components/vendor/business/OfferForm";
import { PageHeader } from "@/components/vendor/VendorShell";
import { offerAvailability, redemptionCount } from "@/lib/verify";
import type { Offer } from "@/lib/types";

export default function Limits() {
  const { account, data } = useBusiness();
  const set = <K extends keyof Offer>(id: string, k: K, v: Offer[K]) =>
    updateBusiness(account.id, (d) => {
      const o = d.offers.find((x) => x.id === id);
      if (!o) return;
      o[k] = v;
      if (o.validUntil < o.validFrom) o.validUntil = o.validFrom;
    });

  return (
    <div className="space-y-6">
      <PageHeader title="Validity & limits" description="When each offer runs and how many times it can be used. Changes save as you edit." />
      {data.offers.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-ink/20 bg-white p-8 text-center text-sm text-ink-muted">
          No offers yet. <Link href="/vendor/business/offers/new" className="font-semibold text-forest">Create one</Link>
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="text-xs uppercase tracking-wider text-ink-muted">
              <tr className="border-b border-ink/10">
                <th className="px-5 py-3">Offer</th>
                <th className="px-2 py-3">Starts</th>
                <th className="px-2 py-3">Ends</th>
                <th className="px-2 py-3">Per passport</th>
                <th className="px-2 py-3">Total uses</th>
                <th className="px-5 py-3 text-right">Used / left</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {data.offers.map((o) => {
                const used = redemptionCount(data, o.id);
                const a = offerAvailability(data, o);
                return (
                  <tr key={o.id}>
                    <td className="px-5 py-3">
                      <Link href={`/vendor/business/offers/${o.id}`} className="font-medium hover:underline">{o.title}</Link>
                      <span className={`mt-1 block w-fit rounded-full px-2 py-0.5 text-[11px] font-semibold ${a.ok ? "bg-forest/10 text-forest" : "bg-ink/10 text-ink-muted"}`}>{a.ok ? "Live" : a.reason}</span>
                    </td>
                    <td className="px-2 py-3"><input type="date" value={o.validFrom} onChange={(e) => e.target.value && set(o.id, "validFrom", e.target.value)} className="field h-9 w-40" aria-label={`${o.title} start date`} /></td>
                    <td className="px-2 py-3"><input type="date" min={o.validFrom} value={o.validUntil} onChange={(e) => e.target.value && set(o.id, "validUntil", e.target.value)} className="field h-9 w-40" aria-label={`${o.title} end date`} /></td>
                    <td className="px-2 py-3"><LimitField compact label={`${o.title} uses per passport`} value={o.perPassportLimit} onChange={(v) => set(o.id, "perPassportLimit", v)} /></td>
                    <td className="px-2 py-3"><LimitField compact label={`${o.title} total uses`} value={o.totalLimit} onChange={(v) => set(o.id, "totalLimit", v)} /></td>
                    <td className="px-5 py-3 text-right tabular-nums">{used} / {o.totalLimit === null ? "∞" : Math.max(0, o.totalLimit - used)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-xs text-ink-muted">Per-passport limits stop the same guest using an offer more often than you allow. Total limits cap the offer across all guests.</p>
    </div>
  );
}
