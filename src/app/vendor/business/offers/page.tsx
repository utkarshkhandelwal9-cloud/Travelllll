"use client";

import Link from "next/link";
import { offerKindLabel, updateBusiness, useBusiness } from "@/components/vendor/business/useBusiness";
import { PageHeader } from "@/components/vendor/VendorShell";
import { buttonClass } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { offerAvailability, redemptionCount } from "@/lib/verify";
import { formatDate } from "@/lib/format";

export default function Offers() {
  const { account, data } = useBusiness();
  const toggle = (id: string) => updateBusiness(account.id, (d) => {
    const o = d.offers.find((x) => x.id === id);
    if (o) o.active = !o.active;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Offers"
        description="What Digital Passport holders get at your business. Paused offers are hidden from travellers."
        actions={<Link href="/vendor/business/offers/new" className={buttonClass("primary", "md")}><Icon name="plus" className="h-4 w-4" /> New offer</Link>}
      />
      {data.offers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-ink/20 bg-white p-10 text-center">
          <p className="font-display text-2xl">No offers yet</p>
          <p className="mt-1 text-sm text-ink-muted">Start with a template: 10% off, a complimentary dessert, a free cookie or special activity pricing.</p>
          <Link href="/vendor/business/offers/new" className={buttonClass("primary", "md", "mt-5")}>Create an offer</Link>
        </div>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {data.offers.map((o) => {
            const a = offerAvailability(data, o);
            const used = redemptionCount(data, o.id);
            return (
              <li key={o.id} className="card flex flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-clay">{offerKindLabel[o.kind]}</span>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${a.ok ? "bg-forest/10 text-forest" : "bg-ink/10 text-ink-muted"}`}>{a.ok ? "Live" : a.reason}</span>
                </div>
                <h2 className="mt-2 font-display text-2xl leading-tight">{o.title}</h2>
                <p className="mt-1 text-sm text-ink-soft">{o.description}</p>
                <dl className="mt-4 grid grid-cols-3 gap-2 text-sm">
                  <div><dt className="text-xs text-ink-muted">Valid</dt><dd>{formatDate(o.validFrom, { day: "numeric", month: "short" })} – {formatDate(o.validUntil, { day: "numeric", month: "short" })}</dd></div>
                  <div><dt className="text-xs text-ink-muted">Per passport</dt><dd>{o.perPassportLimit ?? "No limit"}</dd></div>
                  <div><dt className="text-xs text-ink-muted">Used</dt><dd>{used}{o.totalLimit !== null && ` / ${o.totalLimit}`}</dd></div>
                </dl>
                <div className="mt-5 flex items-center justify-between border-t border-ink/10 pt-4">
                  <label className="flex cursor-pointer items-center gap-2 text-sm">
                    <button type="button" role="switch" aria-checked={o.active} onClick={() => toggle(o.id)} className={`relative h-6 w-11 rounded-full transition-colors ${o.active ? "bg-forest" : "bg-ink/20"}`}>
                      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${o.active ? "left-[1.375rem]" : "left-0.5"}`} />
                    </button>
                    {o.active ? "Active" : "Paused"}
                  </label>
                  <Link href={`/vendor/business/offers/${o.id}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest"><Icon name="edit" className="h-4 w-4" /> Edit</Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
