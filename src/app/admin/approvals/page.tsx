"use client";

import { useState } from "react";
import { useAdmin, useBusinessVendors } from "@/components/admin/useAdmin";
import { PageHeader, Panel } from "@/components/vendor/VendorShell";
import { GeoMap, MapLegend } from "@/components/geo/GeoMap";
import { ChipButton } from "@/components/ui/ChipButton";
import { activeZones, adminUpdate, distanceM, formatDistance, inZone } from "@/lib/geo";
import { getDestination } from "@/lib/queries";
import type { LocationStatus } from "@/lib/types";

const label: Record<LocationStatus, { text: string; cls: string }> = {
  unset: { text: "No location", cls: "bg-ink/10 text-ink-muted" },
  pending: { text: "Pending", cls: "bg-[#F6E7C8] text-[#8A5A00]" },
  approved: { text: "Approved", cls: "bg-forest/10 text-forest" },
  rejected: { text: "Rejected", cls: "bg-clay-soft text-clay" },
};

export default function Approvals() {
  const { state } = useAdmin();
  const vendors = useBusinessVendors();
  const [filter, setFilter] = useState<"pending" | "all">("pending");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const list = vendors.filter((v) => filter === "all" || v.data.geo?.status === "pending");

  const decide = (id: string, approve: boolean) =>
    adminUpdate((s) => {
      const geo = s.businesses[id].geo;
      if (!geo?.location) return;
      geo.status = approve ? "approved" : "rejected";
      geo.reviewNote = approve ? undefined : notes[id]?.trim() || "Location doesn’t match the business address.";
      if (approve) geo.approved = geo.location;
    });

  return (
    <div className="space-y-6">
      <PageHeader title="Location approvals" description="Business locations only reach travellers after you approve them. If a change is rejected, the last approved location stays live." />
      <div className="flex gap-2">
        <ChipButton active={filter === "pending"} onClick={() => setFilter("pending")}>Pending <span className="opacity-60">{vendors.filter((v) => v.data.geo?.status === "pending").length}</span></ChipButton>
        <ChipButton active={filter === "all"} onClick={() => setFilter("all")}>All businesses</ChipButton>
      </div>
      {list.length === 0 && <p className="rounded-2xl border border-dashed border-ink/20 bg-white p-8 text-center text-sm text-ink-muted">Nothing waiting for review.</p>}
      {list.map(({ id, data, account }) => {
        const geo = data.geo;
        const status = geo?.status ?? "unset";
        const zones = activeZones(state, data.profile.destinationSlug);
        const loc = geo?.location;
        const inside = loc ? zones.filter((z) => inZone(z, loc)) : [];
        const moved = loc && geo?.approved ? distanceM(loc, geo.approved) : null;
        return (
          <Panel key={id} title={data.profile.name} action={<span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${label[status].cls}`}>{label[status].text}</span>}>
            <div className="grid gap-5 p-5 lg:grid-cols-[1.2fr_1fr]">
              {loc ? (
                <div className="space-y-2">
                  <GeoMap
                    label={`${data.profile.name} location`}
                    zones={zones.map((z) => ({ ...z, tone: geo!.zoneIds.includes(z.id) ? "selected" : "default" }))}
                    fences={[{ center: loc, radiusM: geo!.radiusM }]}
                    pins={[
                      ...(geo!.approved && moved ? [{ id: "old", at: geo!.approved, label: "Current approved", tone: "business" as const }] : []),
                      { id: "new", at: loc, label: status === "approved" ? "Approved" : "Submitted", tone: status === "approved" ? ("business" as const) : ("pending" as const) },
                    ]}
                  />
                  <MapLegend items={[{ tone: "zone", label: "Zone (selected ones darker)" }, { tone: "fence", label: "Business radius" }, { tone: "pending", label: "Submitted" }, { tone: "business", label: "Approved" }]} />
                </div>
              ) : (
                <p className="text-sm text-ink-muted">This business hasn’t set a location yet.</p>
              )}
              <div className="space-y-3 text-sm">
                <dl className="space-y-2">
                  <div><dt className="text-xs uppercase tracking-wider text-ink-muted">Business</dt><dd>{data.profile.type} · {account?.name} · {account?.email}</dd></div>
                  <div><dt className="text-xs uppercase tracking-wider text-ink-muted">Address</dt><dd>{data.profile.address || "—"}, {data.profile.area}, {getDestination(data.profile.destinationSlug)?.name}</dd></div>
                  {loc && <div><dt className="text-xs uppercase tracking-wider text-ink-muted">GPS</dt><dd className="font-mono">{loc.lat.toFixed(5)}, {loc.lng.toFixed(5)}</dd></div>}
                  {geo && <div><dt className="text-xs uppercase tracking-wider text-ink-muted">Geofence</dt><dd>{formatDistance(geo.radiusM)} radius · alerts {geo.notifyNearby ? "on" : "off"}</dd></div>}
                  {loc && <div><dt className="text-xs uppercase tracking-wider text-ink-muted">Inside zones</dt><dd>{inside.length ? inside.map((z) => z.name).join(", ") : <span className="font-semibold text-clay">Outside every zone in this town</span>}</dd></div>}
                  {moved !== null && moved > 0 && <div><dt className="text-xs uppercase tracking-wider text-ink-muted">Change</dt><dd>Moved {formatDistance(moved)} from the approved location</dd></div>}
                  {geo?.reviewNote && status === "rejected" && <div><dt className="text-xs uppercase tracking-wider text-ink-muted">Rejection note</dt><dd>{geo.reviewNote}</dd></div>}
                </dl>
                {status === "pending" && (
                  <div className="space-y-2 border-t border-ink/10 pt-3">
                    <label className="block">
                      <span className="field-label">Note if rejecting (shown to the business)</span>
                      <input className="field" value={notes[id] ?? ""} onChange={(e) => setNotes({ ...notes, [id]: e.target.value })} placeholder="e.g. Pin is across the river from your shop" />
                    </label>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => decide(id, true)} className="rounded-full bg-forest px-4 py-2 font-semibold text-paper">Approve location</button>
                      <button type="button" onClick={() => decide(id, false)} className="rounded-full border border-clay/40 px-4 py-2 font-semibold text-clay hover:bg-clay-soft">Reject</button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Panel>
        );
      })}
    </div>
  );
}
