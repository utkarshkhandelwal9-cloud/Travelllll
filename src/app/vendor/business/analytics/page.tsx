"use client";

import Link from "next/link";
import { useBusiness } from "@/components/vendor/business/useBusiness";
import { Kpi, PageHeader, Panel } from "@/components/vendor/VendorShell";
import { GeoMap } from "@/components/geo/GeoMap";

export default function LocationAnalytics() {
  const { state, data } = useBusiness();
  const stats = data.geoStats ?? {};
  const zoneName = (id: string) => state.platform.zones.find((z) => z.id === id)?.name ?? "Other / outside zones";

  const byZone = new Map<string, { views: number; notifications: number; redemptions: number }>();
  const row = (id: string) => byZone.get(id) ?? byZone.set(id, { views: 0, notifications: 0, redemptions: 0 }).get(id)!;
  Object.values(stats).forEach((zones) => Object.entries(zones).forEach(([z, s]) => ((row(z).views += s.views), (row(z).notifications += s.notifications))));
  data.redemptions.forEach((r) => (row(r.zoneId ?? "none").redemptions += 1));

  const offers = data.offers.map((o) => {
    const zs = Object.values(stats[o.id] ?? {});
    const views = zs.reduce((n, s) => n + s.views, 0);
    const notifications = zs.reduce((n, s) => n + s.notifications, 0);
    const redemptions = data.redemptions.filter((r) => r.offerId === o.id).length;
    return { o, views, notifications, redemptions };
  });
  const total = offers.reduce((t, x) => ({ views: t.views + x.views, notifications: t.notifications + x.notifications, redemptions: t.redemptions + x.redemptions }), { views: 0, notifications: 0, redemptions: 0 });
  const rate = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : "—");
  const zones = [...byZone.entries()].sort((a, b) => b[1].views - a[1].views);
  const maxViews = Math.max(1, ...zones.map(([, z]) => z.views));
  const mapZones = state.platform.zones.filter((z) => byZone.has(z.id));

  return (
    <div className="space-y-6">
      <PageHeader title="Location analytics" description="How travellers near you discover and use your offers." />
      {!data.geo?.approved && (
        <p className="rounded-2xl border border-dashed border-ink/20 bg-white p-5 text-sm text-ink-muted">
          Nearby discovery starts once your location is approved. <Link href="/vendor/business/location" className="font-semibold text-forest">Set your location</Link>
        </p>
      )}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Seen nearby" value={total.views} sub="travellers in your zones" />
        <Kpi label="Alerts sent" value={total.notifications} />
        <Kpi label="Redeemed" value={total.redemptions} />
        <Kpi label="Seen → redeemed" value={rate(total.redemptions, total.views)} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="By zone">
          {zones.length === 0 ? (
            <p className="p-5 text-sm text-ink-muted">No location activity yet.</p>
          ) : (
            <ul className="space-y-4 p-5">
              {zones.map(([id, z]) => (
                <li key={id}>
                  <div className="flex justify-between text-sm"><span className="font-medium">{zoneName(id)}</span><span className="text-ink-muted">{z.views} seen · {z.notifications} {z.notifications === 1 ? "alert" : "alerts"} · {z.redemptions} redeemed</span></div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-sand"><div className="h-full rounded-full bg-forest" style={{ width: `${(z.views / maxViews) * 100}%` }} /></div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        {mapZones.length > 0 && data.geo?.approved && (
          <Panel title="Where it happens">
            <div className="p-5">
              <GeoMap label="Zones with activity" zones={mapZones.map((z) => ({ ...z, tone: "selected" }))} fences={[{ center: data.geo.approved, radiusM: data.geo.radiusM }]} pins={[{ id: "me", at: data.geo.approved, label: data.profile.name, tone: "business" }]} />
            </div>
          </Panel>
        )}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white">
        <table className="w-full min-w-[620px] text-left text-sm">
          <thead className="text-xs uppercase tracking-wider text-ink-muted"><tr className="border-b border-ink/10"><th className="px-5 py-3">Offer</th><th className="px-3 py-3 text-right">Seen nearby</th><th className="px-3 py-3 text-right">Alerts</th><th className="px-3 py-3 text-right">Redeemed</th><th className="px-5 py-3 text-right">Conversion</th></tr></thead>
          <tbody className="divide-y divide-ink/10">
            {offers.map(({ o, views, notifications, redemptions }) => (
              <tr key={o.id}><td className="px-5 py-3 font-medium">{o.title}</td><td className="px-3 py-3 text-right tabular-nums">{views}</td><td className="px-3 py-3 text-right tabular-nums">{notifications}</td><td className="px-3 py-3 text-right tabular-nums">{redemptions}</td><td className="px-5 py-3 text-right tabular-nums">{rate(redemptions, views)}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-ink-muted">“Seen nearby” counts travellers inside one of the offer’s zones who viewed it on the Nearby page. Redemptions are grouped by the zone of the guest’s hotel.</p>
    </div>
  );
}
