"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { businessOnboarding, useBusiness } from "@/components/vendor/business/useBusiness";
import { Kpi, PageHeader, Panel } from "@/components/vendor/VendorShell";
import { Onboarding } from "@/components/vendor/Onboarding";
import { Icon } from "@/components/ui/Icon";
import { offerAvailability } from "@/lib/verify";
import { addDays, formatDate, todayISO } from "@/lib/format";

export default function BusinessOverviewPage() {
  return (
    <Suspense>
      <BusinessOverview />
    </Suspense>
  );
}

function BusinessOverview() {
  const { data } = useBusiness();
  const welcome = useSearchParams().get("welcome");
  const today = todayISO();
  const weekAgo = addDays(new Date(), -7).toISOString();
  const live = data.offers.filter((o) => offerAvailability(data, o).ok);
  const todayCount = data.redemptions.filter((r) => r.redeemedAt.slice(0, 10) === today).length;
  const weekCount = data.redemptions.filter((r) => r.redeemedAt >= weekAgo).length;
  const guests = new Set(data.redemptions.map((r) => r.code)).size;
  const recent = [...data.redemptions].sort((a, b) => b.redeemedAt.localeCompare(a.redeemedAt)).slice(0, 5);
  const steps = businessOnboarding(data);
  const showSetup = welcome || data.profile.status === "in-review" || steps.some((s) => !s.done);

  return (
    <div className="space-y-6">
      <PageHeader title={welcome ? `Welcome, ${data.profile.name}` : `Hello, ${data.profile.name}`} description={formatDate(today, { weekday: "long", day: "numeric", month: "long" })} />

      <Link href="/vendor/business/verify" className="group flex items-center justify-between gap-4 rounded-2xl bg-forest p-6 text-paper md:p-8">
        <span>
          <span className="block font-display text-3xl">Verify a passport</span>
          <span className="mt-1 block text-paper/80">A guest showed you their code? Check it and redeem an offer in seconds.</span>
        </span>
        <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-paper text-forest transition-transform group-hover:translate-x-1">
          <Icon name="scan" className="h-7 w-7" />
        </span>
      </Link>

      {showSetup && (
        <Onboarding
          title={data.profile.status === "in-review" ? "Get ready to welcome passport holders" : "Finish setting up"}
          intro={data.profile.status === "in-review" ? "Your business appears to travellers once our team reviews it. These steps make sure guests know what you offer." : "A few things are still missing."}
          steps={steps}
        />
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Redeemed today" value={todayCount} />
        <Kpi label="Last 7 days" value={weekCount} />
        <Kpi label="Live offers" value={live.length} sub={`of ${data.offers.length}`} />
        <Kpi label="Passport guests served" value={guests} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Your offers" action={<Link href="/vendor/business/offers" className="text-sm font-semibold text-forest">Manage</Link>}>
          {data.offers.length === 0 ? (
            <div className="p-5 text-sm text-ink-muted">
              No offers yet. <Link href="/vendor/business/offers/new" className="font-semibold text-forest">Create your first offer</Link>
            </div>
          ) : (
            <ul className="divide-y divide-ink/10">
              {data.offers.map((o) => {
                const a = offerAvailability(data, o);
                return (
                  <li key={o.id} className="flex items-center justify-between gap-3 px-5 py-3">
                    <Link href={`/vendor/business/offers/${o.id}`} className="font-medium hover:underline">{o.title}</Link>
                    <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${a.ok ? "bg-forest/10 text-forest" : "bg-ink/10 text-ink-muted"}`}>{a.ok ? "Live" : a.reason}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
        <Panel title="Recent redemptions" action={<Link href="/vendor/business/redemptions" className="text-sm font-semibold text-forest">See all</Link>}>
          {recent.length === 0 ? (
            <p className="p-5 text-sm text-ink-muted">No redemptions yet.</p>
          ) : (
            <ul className="divide-y divide-ink/10">
              {recent.map((r) => (
                <li key={r.id} className="px-5 py-3 text-sm">
                  <p className="font-medium">{r.guestName} <span className="font-mono text-xs text-ink-muted">{r.code}</span></p>
                  <p className="text-ink-muted">{r.offerTitle} · {formatDate(r.redeemedAt.slice(0, 10), { day: "numeric", month: "short" })}</p>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
